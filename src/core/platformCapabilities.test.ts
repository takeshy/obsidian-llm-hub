import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Platform, type App } from "obsidian";
import type { LlmHubPlugin } from "src/plugin";
import { DEFAULT_SETTINGS, getDefaultModel, getLocalLlmConfig, type LlmHubSettings } from "src/types";
import { getAvailableModels } from "./availableModels";
import { getWorkflowModelOptions } from "./workflowModels";
import { availableMcpServers, availableSkillActions } from "./platformCapabilities";
import { McpStdioClient } from "./mcpStdioClient";
import { getPluginWorkflowSpecification, handleGetWorkflowSpec } from "src/workflow/workflowSpec";
import { handleCommandNode } from "src/workflow/handlers/command";
import type { ExecutionContext, WorkflowNode } from "src/workflow/types";
import type { LoadedSkill } from "./skillsLoader";

const settings: LlmHubSettings = {
  ...DEFAULT_SETTINGS,
  cliConfig: { ...DEFAULT_SETTINGS.cliConfig, cliVerified: true, codexCliVerified: true },
  localLlmConfigs: [{ id: "server", name: "local", framework: "ollama", baseUrl: "http://localhost", model: "local", verified: true }],
  apiProviders: [{ id: "p", name: "OpenRouter", type: "openrouter", baseUrl: "https://openrouter.ai/api",
    apiKey: "test", enabled: true, verified: true, availableModels: [], enabledModels: ["org/model:nitro"] }],
  mcpServers: [
    { name: "remote", transport: "http", enabled: true, url: "https://example.org" },
    { name: "desktop", transport: "stdio", enabled: true, command: "local" },
  ],
};
const plugin = { settings, getRagSettingNames: () => ["vault"] } as unknown as LlmHubPlugin;

beforeEach(() => { Platform.isMobile = true; });
afterEach(() => { Platform.isMobile = false; });

it("offers the same API-only selection across chat, search and workflow generation", () => {
  const model = "api:p:org/model:nitro";
  expect(getDefaultModel(settings)).toBe(model);
  expect(getAvailableModels(settings).map(option => option.name)).toEqual([model]);
  expect(getWorkflowModelOptions(settings).map(option => option.value)).toEqual([model]);
  expect(getLocalLlmConfig("local-llm:server:local", settings)).toBeNull();
  expect(getAvailableModels({ ...settings, apiProviders: [] })).toEqual([]);
  const spec = getPluginWorkflowSpecification(plugin);
  expect(spec).toContain("api:p");
  expect(spec).not.toContain("codex-cli");
});

it("offers sandboxed JavaScript on mobile while reserving shell commands for desktop", () => {
  const spec = getPluginWorkflowSpecification(plugin);
  expect(spec).toContain("#### script");
  expect(spec).not.toContain("#### shell");
  expect(handleGetWorkflowSpec({ nodeTypes: ["script"] }, plugin).result).toContain("Execute JavaScript");
  Platform.isMobile = false;
  expect(getPluginWorkflowSpecification(plugin)).toContain("#### shell");
});

it("keeps desktop-only MCP and skill actions out of runtime selections without deleting them", () => {
  const skills = [{ scripts: [{ name: "build" }], workflows: [{ path: "a.md" }] }] as LoadedSkill[];
  expect(availableMcpServers(settings.mcpServers).map(server => server.name)).toEqual(["remote"]);
  expect(availableSkillActions(skills)[0]).toMatchObject({ scripts: [], workflows: [{ path: "a.md" }] });
  Platform.isMobile = false;
  expect(availableMcpServers(settings.mcpServers).map(server => server.name)).toEqual(["remote", "desktop"]);
  expect(availableSkillActions(skills)[0].scripts).toHaveLength(1);
  expect(getPluginWorkflowSpecification(plugin)).toContain("#### script");
});

it("rejects stdio on mobile before allocating a Node buffer", () => {
  vi.stubGlobal("Buffer", undefined);
  try {
    expect(() => new McpStdioClient(settings.mcpServers[1])).toThrow("Stdio MCP transport is not available on mobile");
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["antigravity-cli", "codex-cli", "claude-cli", "local-llm:server:local"])(
  "rejects a saved %s workflow command before contacting a model", async model => {
    const node = { id: "ask", type: "command", properties: { model, prompt: "test" } } as WorkflowNode;
    await expect(handleCommandNode(node, { variables: new Map() } as ExecutionContext, {} as App, plugin)).rejects.toThrow("unavailable on mobile");
  },
);
