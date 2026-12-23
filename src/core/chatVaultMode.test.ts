import { expect, it } from "vitest";
import { DEFAULT_SETTINGS, type ModelType } from "../types";
import { chatVaultAccess } from "./chatVaultMode";

it.each(["readOnly", "none", "noSearch", "all"] as const)("keeps %s across temporary restrictions", preferred => {
  const settings = { ...DEFAULT_SETTINGS, localLlmConfigs: [{
    id: "local", framework: "lm-studio" as const, model: "chat", enabledModels: ["chat"], baseUrl: "http://localhost", verified: true,
  }] };
  const mode = (model: ModelType, rag: string | null = null) => chatVaultAccess(model, settings, rag, preferred).mode;
  expect(mode("api:test:chat")).toBe(preferred);
  expect(mode("claude-cli")).toBe("none");
  expect(mode("antigravity-cli")).toBe("none");
  expect(mode("local-llm:local:chat")).toBe(preferred);
  expect(mode("local-llm:unavailable:chat")).toBe("none");
  expect(mode("codex-cli")).toBe(preferred);
  expect(mode("api:test:gemini-3.1-flash-image")).toBe("none");
  expect(mode("api:test:gemma-4-31b-it", "Research")).toBe("none");
  expect(mode("api:test:gemma-4-31b-it")).toBe(preferred);
  expect(mode("api:test:other", "Research")).toBe(preferred);
});

it("limits a command override to its turn and respects unavailable tools", () => {
  expect(chatVaultAccess("api:test:chat", DEFAULT_SETTINGS, null, "readOnly", "all").mode).toBe("all");
  expect(chatVaultAccess("claude-cli", DEFAULT_SETTINGS, null, "readOnly", "all").mode).toBe("none");
  expect(chatVaultAccess("api:test:chat", DEFAULT_SETTINGS, null, "readOnly", null).mode).toBe("readOnly");
  expect(chatVaultAccess("api:test:chat", DEFAULT_SETTINGS, null, JSON.parse('"invalid"')).mode).toBe("none");
});
