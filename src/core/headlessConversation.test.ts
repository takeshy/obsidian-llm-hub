import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, type LlmHubSettings } from "src/types";
import { TFile } from "obsidian";
import { WorkflowExecutor } from "../workflow/executor";
import type { ToolDefinition } from "src/types";
import type { LlmHubPlugin } from "src/plugin";

const captures = vi.hoisted(() => ({
  tools: [] as string[], context: null as unknown, ids: undefined as string[] | undefined,
  execute: undefined as undefined | ((name: string, args: Record<string, unknown>) => Promise<unknown>),
}));
vi.mock("obsidian", async importOriginal => ({
  ...await importOriginal<typeof import("obsidian")>(), parseYaml: JSON.parse,
}));
vi.mock("src/core/gemini", () => ({
  GeminiClient: class {
    async *chatWithToolsStream(_messages: unknown, tools: ToolDefinition[], _system: string, execute: typeof captures.execute) {
      captures.ids = tools.find(tool => tool.name === "run_skill_workflow")?.parameters.properties.workflowId.enum;
      captures.execute = execute;
      captures.tools = tools.map(tool => tool.name);
      yield { type: "text", content: "answered" };
      yield { type: "done" };
    }
  },
  getGeminiClient: () => null,
}));
vi.mock("src/vault/toolExecutor", () => ({
  HOST_EXECUTES_RAG_SYNC_STATUS: false,
  createToolExecutor: (_app: unknown, context: unknown) => { captures.context = context; return async () => ({}); },
}));
vi.mock("src/core/skillsLoader", async importOriginal => ({
  ...await importOriginal<typeof import("src/core/skillsLoader")>(),
  discoverSkills: async () => [{
    name: "kobun", folderPath: "skills/kobun", skillFilePath: "skills/kobun/SKILL.md",
    description: "", scripts: [], workflows: [{ path: "workflows/workflow.md", description: "Translate" }],
  }],
}));
import { HeadlessConversationRunner } from "./headlessConversation";

function fixture() {
  const settings: LlmHubSettings = {
    ...DEFAULT_SETTINGS,
    apiProviders: [{ id: "gemini", type: "gemini", name: "Gemini", enabled: true, verified: true, apiKey: "test", enabledModels: ["gemini-test"], baseUrl: "" }],
  };
  return { app: { vault: { adapter: { basePath: "/vault" } } }, settings, getRagSearchSetting: () => null } as unknown as LlmHubPlugin;
}
function conversation() {
  return { messages: [{ role: "user" as const, content: "Hello", timestamp: Date.now() }], lastActivity: Date.now(), model: "api:gemini:gemini-test" as const, ragSetting: null, webSearch: false, activeSkillPaths: [] };
}

describe("external conversation Vault scope", () => {
  it("removes all Vault tools when no folders are granted", async () => {
    const plugin = fixture();
    const answer = await new HeadlessConversationRunner(plugin.app, plugin, { model: "", systemPrompt: "", vaultFolders: [] }, new AbortController().signal).generate(conversation());
    expect(answer.content).toBe("answered");
    expect(captures.tools).toEqual([]);
  });
  it("enforces folder scope and read-only tools", async () => {
    const plugin = fixture();
    await new HeadlessConversationRunner(plugin.app, plugin, { model: "", systemPrompt: "", vaultFolders: ["Research"] }, new AbortController().signal).generate(conversation());
    expect(captures.context).toMatchObject({ limitVaultToolScope: true, vaultToolAllowedFolders: ["Research"] });
    expect(captures.tools).toContain("list_notes");
    expect(captures.tools).not.toContain("propose_edit");
    expect(captures.tools).not.toContain("run_skill_script");
  });
  it("rejects a CLI model when a scoped Vault policy is requested", async () => {
    const plugin = fixture();
    await expect(new HeadlessConversationRunner(plugin.app, plugin, { model: "", systemPrompt: "", vaultFolders: ["Research"] }, new AbortController().signal).generate({ ...conversation(), model: "codex-cli" })).rejects.toThrow("API model");
  });
});

it("offers registered workflow IDs and resolves short IDs only for unscoped Headless conversations", async () => {
  const plugin = fixture();
  const file = Object.assign(new TFile(), { path: "skills/kobun/workflows/workflow.md" });
  const read = vi.fn(async () => "```workflow\n" + JSON.stringify({
    nodes: [{ id: "copy", type: "variable", name: "result", value: "{{text}}" }],
  }) + "\n```");
  Object.assign(plugin.app.vault, { getAbstractFileByPath: (path: string) => path === file.path ? file : null, read });
  plugin.settings.cloudVaultToolAllowedFolders = ["Allowed"];
  const run = (vaultFolders?: string[]) => new HeadlessConversationRunner(plugin.app, plugin,
    { model: "", systemPrompt: "", vaultFolders }, new AbortController().signal)
    .generate({ ...conversation(), activeSkillPaths: ["skills/kobun"] });
  const args = { workflowId: "kobun/workflow", variables: '{"text":"春"}' };
  const execute = vi.spyOn(WorkflowExecutor.prototype, "execute");
  try {
    await run();
    expect(captures.ids).toEqual(["kobun/workflows_workflow"]);
    expect(await captures.execute!("run_skill_workflow", args)).toMatchObject({
      success: true, workflowId: "kobun/workflows_workflow", variables: { result: "春" },
    });
    expect(execute.mock.calls[0][3]?.vaultToolAllowedFolders).toEqual(["Allowed"]);
    await run(["Allowed"]);
    expect(captures.tools).not.toContain("run_skill_workflow");
    expect(await captures.execute!("run_skill_workflow", args)).toHaveProperty("error");
    expect(read).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledTimes(1);
  } finally {
    execute.mockRestore();
  }
});
