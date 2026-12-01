import { VAULT_TOOL_NAMES, type DecisionQuestions } from "obsidian-llm-hub-common/core";
import type { LlmHubSettings, McpServerConfig, Message, ToolDefinition } from "../types";
import { evaluateDecision } from "./decisionClient";
import { builtinFolderPath } from "./builtinSkills";
import { getRagDecisionConfig } from "./ragDecision";
import { RAG_SEARCH_TOOL_NAME } from "./ragSearchTool";
import type { SkillMetadata } from "./skillsLoader";

const userSelectedToolNames = new Set([...VAULT_TOOL_NAMES, RAG_SEARCH_TOOL_NAME]);
const creatorPath = builtinFolderPath("skill-creator");

interface ChatCapabilities {
  tools: ToolDefinition[];
  skills: SkillMetadata[];
  servers: McpServerConfig[];
  webSearch: boolean;
  okfBundleIds: string[];
}

interface RoutingContext {
  history: Message[];
  message: Message;
  availableSkills: SkillMetadata[];
  availableServers: McpServerConfig[];
  availableOkfBundleIds: string[];
  loadOkfIndexes: (ids: string[]) => Promise<{ id: string; name: string; description: string }[]>;
  signal: AbortSignal;
}

/** Route optional additions using visible chat context, capability descriptions and OKF indexes. */
export async function routeChatCapabilities(
  candidates: ChatCapabilities, context: RoutingContext, settings: LlmHubSettings,
): Promise<ChatCapabilities & { routed: boolean }> {
  const { signal, message } = context;
  signal.throwIfAborted();
  if (!settings.chatRoutingEnabled || !getRagDecisionConfig(settings)) return { ...candidates, routed: false };

  // Hand-picked items already belong to this turn. Only ask about possible additions.
  const canCreate = candidates.tools.some(tool => tool.name === "create_note");
  const skillCandidates = context.availableSkills.filter(skill =>
    (skill.folderPath !== creatorPath || canCreate) && !candidates.skills.some(enabled => enabled.folderPath === skill.folderPath));
  const serverCandidates = context.availableServers.filter(server => !candidates.servers.some(enabled => enabled.name === server.name)
    && (!server.agentPlugin || (Array.isArray(server.toolHints) && settings.agentPlugins.some(plugin => plugin.enabled && plugin.name === server.agentPlugin?.pluginName))));
  const optionalIds = context.availableOkfBundleIds.filter(id => !candidates.okfBundleIds.includes(id));
  const indexes = optionalIds.length ? await context.loadOkfIndexes(optionalIds).catch(() => []) : [];
  signal.throwIfAborted();
  const catalog = [
    ...indexes.map((index, i) => ({ id: `okf_${i}`, kind: "OKF knowledge bundle", name: index.name, description: index.description })),
    ...candidates.tools.flatMap((tool, i) => userSelectedToolNames.has(tool.name) ? [] : [
      { id: `tool_${i}`, kind: "tool", name: tool.name, description: tool.description },
    ]),
    ...skillCandidates.map((skill, i) => ({ id: `skill_${i}`, kind: "skill", name: skill.name, description: skill.description })),
    ...serverCandidates.map((server, i) => ({ id: `server_${i}`, kind: "MCP server", name: server.name, description: server.toolHints?.join(", ") || "" })),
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
    const skills = [...candidates.skills, ...skillCandidates.filter((_, i) => answers[`skill_${i}`] === true)];
    return {
      routed: true,
      tools: candidates.tools.filter((tool, i) => userSelectedToolNames.has(tool.name) || answers[`tool_${i}`] === true),
      skills,
      servers: [...candidates.servers, ...serverCandidates.filter((_, i) => answers[`server_${i}`] === true)
        .map(server => ({ ...server, enabled: true }))],
      webSearch: candidates.webSearch,
      okfBundleIds: [...candidates.okfBundleIds, ...indexes.filter((_, i) => answers[`okf_${i}`] === true).map(index => index.id)],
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
