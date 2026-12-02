import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import type { LlmHubPlugin } from "src/plugin";
import { DEFAULT_SETTINGS } from "src/types";
import Chat from "./Chat";

afterEach(() => vi.unstubAllGlobals());

it("renders the regular chat composer when Claude CLI is the only configured model", () => {
  vi.stubGlobal("activeDocument", {});
  const plugin = {
    settings: {
      ...DEFAULT_SETTINGS,
      cliConfig: { claudeCliVerified: true },
      apiProviders: [],
    },
    workspaceState: {},
    app: { workspace: {}, vault: {} },
    getSelectedModel: () => "claude-cli",
    getRagSettingNames: () => [],
  } as unknown as LlmHubPlugin;
  const html = renderToStaticMarkup(createElement(Chat, {
    plugin, onToggleSidebarWidth: () => {}, onRevealChat: () => {},
  }));
  expect(html).toContain("<textarea");
  expect(html).toContain("Claude CLI");
  expect(html).not.toContain("llm-hub-cli-terminal-host");
});
