import { VAULT_TOOL_NAMES, type DecisionQuestions } from "obsidian-llm-hub-common/core";
import type { LlmHubSettings, McpServerConfig, Message, ToolDefinition } from "../types";
import { evaluateDecision } from "./decisionClient";
import { builtinFolderPath, getBuiltinSkillMetadata } from "./builtinSkills";
import { getRagDecisionConfig } from "./ragDecision";
import { READ_OKF_DOCUMENT_TOOL_NAME } from "./okfDocumentTool";
import { RAG_SEARCH_TOOL_NAME } from "./ragSearchTool";
import type { SkillMetadata } from "./skillsLoader";

const userSelectedToolNames = new Set([...VAULT_TOOL_NAMES, RAG_SEARCH_TOOL_NAME, READ_OKF_DOCUMENT_TOOL_NAME]);
const creatorPath = builtinFolderPath("skill-creator");

interface ChatCapabilities {
  tools: ToolDefinition[];
  skills: SkillMetadata[];
  servers: McpServerConfig[];
  webSearch: boolean;
}

interface RoutingContext {
  history: Message[];
  message: Message;
  requestedSkill?: string;
  signal: AbortSignal;
}

/** Only descriptions and visible chat text go to the decision service. The
 * returned objects always come from the host's already permitted candidates. */
export async function routeChatCapabilities(
  candidates: ChatCapabilities, context: RoutingContext, settings: LlmHubSettings,
): Promise<ChatCapabilities & { routed: boolean }> {
  const { signal, requestedSkill, message } = context;
  signal.throwIfAborted();
  if (!settings.chatRoutingEnabled || !getRagDecisionConfig(settings)) return { ...candidates, routed: false };

  // The built-in authoring guide can help create the user's first skill.
  // It is a routing candidate only while the chat permits file creation.
  let skillCandidates = candidates.skills;
  if (candidates.tools.some(tool => tool.name === "create_note") && !skillCandidates.some(skill => skill.folderPath === creatorPath)) {
    const creator = getBuiltinSkillMetadata().find(skill => skill.folderPath === creatorPath);
    if (creator) skillCandidates = [...skillCandidates, creator];
  }
  const catalog = [
    ...candidates.tools.flatMap((tool, i) => userSelectedToolNames.has(tool.name) ? [] : [
      { id: `tool_${i}`, kind: "tool", name: tool.name, description: tool.description },
    ]),
    ...skillCandidates.map((skill, i) => ({ id: `skill_${i}`, kind: "skill", name: skill.name, description: skill.description, requested: skill.folderPath === requestedSkill })),
    ...candidates.servers.map((server, i) => ({ id: `server_${i}`, kind: "MCP server", name: server.name, description: server.toolHints?.join(", ") || "" })),
  ];
  if (!catalog.length) return { ...candidates, routed: true };
  const questions: DecisionQuestions = {};
  for (const { id, kind } of catalog) {
    questions[id] = {
      type: "boolean",
      instructions: `Select the ${kind} identified by ${id} if its described purpose matches the user's request or a supporting step. For a reply to a proposal, use the recent conversation to identify the task being continued. Choose false if this capability has no role in the task.`,
    };
  }
  const input = JSON.stringify({
    recentConversation: context.history.slice(-2).map(({ role, content, skillsUsed }) => ({ role, content: content.slice(-1000), skillsUsed })),
    latestMessage: message.content,
    attachments: message.attachments?.map(({ name, type }) => ({ name, type })),
    candidates: catalog,
  });
  try {
    const answers = await evaluateDecision("", input, settings, { questions, signal });
    signal.throwIfAborted();
    if (typeof answers !== "object") throw new Error("Expected named decisions");
    const skills = skillCandidates.filter((skill, i) => skill.folderPath === requestedSkill || answers[`skill_${i}`] === true);
    return {
      routed: true,
      tools: candidates.tools.filter((tool, i) => userSelectedToolNames.has(tool.name) || answers[`tool_${i}`] === true),
      skills,
      servers: candidates.servers.filter((_, i) => answers[`server_${i}`] === true),
      webSearch: candidates.webSearch,
    };
  } catch (error) {
    signal.throwIfAborted();
    console.warn("[LLM Hub] Chat routing failed. Using enabled capabilities.", error);
    return { ...candidates, routed: false };
  }
}

/** Also guard dispatch when a provider replays or invents a tool call. */
export function restrictChatToolCalls<T>(tools: ToolDefinition[], execute: (name: string, args: Record<string, unknown>) => Promise<T>) {
  const allowed = new Set(tools.map(tool => tool.name));
  return (name: string, args: Record<string, unknown>) => allowed.has(name)
    ? execute(name, args) : Promise.resolve({ error: `Tool unavailable for this message: ${name}` });
}
