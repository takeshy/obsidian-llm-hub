import { Platform } from "obsidian";
import { createElement } from "preact/compat";
import { renderToStaticMarkup } from "preact-render-to-string";
import { afterEach, expect, it, vi } from "vitest";
import type { LlmHubPlugin } from "src/plugin";
import { DEFAULT_SETTINGS } from "src/types";
import Chat from "./Chat";

afterEach(() => {
  Platform.isMobile = false;
  vi.unstubAllGlobals();
});

it("renders the regular chat composer when Claude CLI is the only configured model", () => {
  vi.stubGlobal("activeDocument", {});
  const plugin = {
    settings: {
      ...DEFAULT_SETTINGS,
      cliConfig: { claudeCliVerified: true },
      apiProviders: [],
    },
    workspaceState: { selectedRagSetting: "Personal index" },
    app: { workspace: {}, vault: {} },
    getSelectedModel: () => "claude-cli",
    getRagSettingNames: () => ["Personal index"],
    getSelectedRagSettingName: () => "Personal index",
    getRagSetting: () => ({ topK: 8 }),
  } as unknown as LlmHubPlugin;
  const html = renderToStaticMarkup(createElement(Chat, {
    plugin, onToggleSidebarWidth: () => {}, onRevealChat: () => {},
  }));
  expect(html).not.toContain("Personal index");
  expect(html).not.toContain("llm-hub-chat-rag-top-k");
  expect(html).toContain("<textarea");
  expect(html).toContain("Claude CLI");
  expect(html).not.toContain("llm-hub-cli-terminal-host");
});

it("offers API setup on mobile and renders the composer once a model is enabled", () => {
  vi.stubGlobal("activeDocument", {});
  Platform.isMobile = true;
  const plugin = {
    settings: { ...DEFAULT_SETTINGS, cliConfig: { claudeCliVerified: true } },
    workspaceState: {},
    app: { workspace: {}, vault: {} },
    getSelectedModel: () => "api:test:model",
    getRagSettingNames: () => [],
    getSelectedRagSettingName: () => null,
  } as unknown as LlmHubPlugin;
  const render = () => renderToStaticMarkup(createElement(Chat, {
    plugin, onToggleSidebarWidth: () => {}, onRevealChat: () => {},
  }));
  const empty = render();
  expect(empty).not.toContain("Claude CLI");
  expect(empty).toContain("API provider");
  plugin.settings.apiProviders = [{
    id: "test", type: "openrouter", name: "OpenRouter", enabled: true, verified: true, apiKey: "test",
    baseUrl: "https://openrouter.ai/api", enabledModels: ["model"], availableModels: ["model"],
  }];
  const ready = render();
  expect(ready).toContain("<textarea");
  expect(ready).toContain("OpenRouter");
  expect(ready).not.toContain("Claude CLI");
});
