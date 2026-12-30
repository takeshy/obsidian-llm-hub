import { expect, it, vi } from "vitest";
import type { DecisionCapabilities } from "obsidian-llm-hub-common/core";
import { registerDiscussionHubIntegration } from "./discussionHubCapabilities";

const send = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("src/core/providerFetch", () => ({ buildSdkFetch: () => send }));
vi.mock("src/core/modelStreaming", () => ({ streamChatForModel: vi.fn() }));
vi.mock("src/integrations/dashboardHubCapabilities", () => ({ listDashboardModels: () => [] }));

it("publishes decisions independently of chat, rechecks credentials and unregisters on unload", async () => {
  const cleanup: (() => void)[] = [];
  const trigger = vi.fn();
  const settings = {
    apiProviders: [
      { id: "first", type: "gemini", name: "Gemini", apiKey: "google-key" },
      { id: "other", type: "gemini", name: "Other", apiKey: "" },
      { id: "router", type: "openrouter", name: "Work", apiKey: "router-key" },
      { id: "chat", type: "openai", name: "OpenAI", apiKey: "openai-key" },
    ],
    jevApiKey: "typesafe-key", jevUseOpenRouter: false,
  };
  const settingsEmitter = { on: vi.fn(), off: vi.fn() };
  const plugin = {
    manifest: { id: "llm-hub", name: "Host" }, settings, settingsEmitter,
    app: { workspace: { on: vi.fn(), trigger } }, registerEvent: vi.fn(),
    register: (fn: () => void) => cleanup.push(fn),
  };
  registerDiscussionHubIntegration(plugin as unknown as Parameters<typeof registerDiscussionHubIntegration>[0]);
  const api = trigger.mock.calls[0][1] as DecisionCapabilities;
  const models = await api.listDecisionModels();
  expect(models.map(m => m.id)).toEqual(["api:first:gemini-decision-2", "api:router:~typesafe/jev-latest", "jev:typesafe"]);
  expect(JSON.stringify(models)).not.toContain("-key");
  expect(send).not.toHaveBeenCalled();
  const request = {
    modelId: models[1].id, input: "Tea",
    questions: { q: { type: "choice" as const, instructions: "Category", criteria: { food: "Food", other: "Other" } } },
  };
  send.mockResolvedValueOnce(new Response(JSON.stringify({ answers: { q: { type: "choice", choice: "food", confidence: 0.8 } } })));
  expect(await api.requestDecisions(request)).toEqual({ answers: { q: { type: "choice", choice: "food", confidence: 0.8 } } });
  expect(new Headers(send.mock.calls[0][1]?.headers).get("authorization")).toBe("Bearer router-key");
  settings.apiProviders[2].apiKey = "";
  settingsEmitter.on.mock.calls.find(([event]) => event === "settings-updated")![1]();
  expect(trigger).toHaveBeenLastCalledWith("discussion-hub:register-integration", api);
  await expect(api.requestDecisions(request)).rejects.toThrow("unavailable");
  expect(send).toHaveBeenCalledOnce();
  for (const fn of cleanup) fn();
  expect(await api.listDecisionModels()).toEqual([]);
  expect(trigger).toHaveBeenLastCalledWith("discussion-hub:unregister-integration", { id: plugin.manifest.id, integration: api });
});
