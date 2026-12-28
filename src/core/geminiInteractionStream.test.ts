import { beforeEach, describe, expect, it, vi } from "vitest";
import { GeminiClient } from "./gemini";
import { prepareGeminiChatHistory } from "../ui/components/chat/chatUtils";
import { DEFAULT_WEB_SEARCH_SETTINGS } from "obsidian-llm-hub-common/core";
import { requestUrl } from "obsidian";
vi.mock("obsidian", async importOriginal => ({ ...await importOriginal<typeof import("obsidian")>(), requestUrl: vi.fn() }));
const searchSettings = { ...DEFAULT_WEB_SEARCH_SETTINGS, provider: "tavily" as const, tavilyApiKey: "search-key" };
import type { Message, StreamChunk, ModelType, ReasoningEffort } from "src/types";
import type { App } from "obsidian";
import { getEnabledVaultTools } from "obsidian-llm-hub-common/core";
import { executeToolCall } from "../vault/toolExecutor";
import { buildSkillSystemPrompt, type SkillMetadata } from "./skillsLoader";
import { getBuiltinSkillMetadata } from "./builtinSkills";
import { loadChatSkillContext } from "../ui/components/chat/contextSkills";

const { create, generateContent, generateContentStream, sendMessageStream, createChat } = vi.hoisted(() => ({
  create: vi.fn(), generateContent: vi.fn(), generateContentStream: vi.fn(), sendMessageStream: vi.fn(), createChat: vi.fn(),
}));
vi.mock("@google/genai", async importOriginal => ({
  ...await importOriginal<typeof import("@google/genai")>(),
  GoogleGenAI: class {
    interactions = { create };
    models = { generateContent, generateContentStream };
    chats = { create: createChat };
  },
}));

async function* events(values: unknown[]) { yield* values; }
async function consume(client: GeminiClient) {
  const chunks: StreamChunk[] = [];
  for await (const chunk of client.chatWithToolsStream([
    { role: "user", content: "hello", timestamp: 0 },
  ], [])) chunks.push(chunk);
  return chunks;
}

beforeEach(() => {
  vi.clearAllMocks();
  create.mockReset();
  generateContent.mockReset();
  vi.mocked(requestUrl).mockReset();
  createChat.mockReturnValue({ sendMessageStream });
});
describe("Interactions stream integration", () => {
  it("yields thinking/text and retains usage, interaction ID and deduplicated web sources", async () => {
    create.mockResolvedValue(events([
      { event_type: "interaction.created", interaction: { id: "interaction-1" } },
      { event_type: "step.delta", delta: { type: "thought_summary", content: { text: "thinking" } } },
      { event_type: "step.delta", delta: { type: "text", text: "answer" } },
      ...[1, 2].map(() => ({ event_type: "step.delta", delta: { type: "google_search_result", result: [{ title: "Source", url: "https://example.com" }] } })),
      { event_type: "interaction.status_update", metadata: { total_usage: { total_input_tokens: 3, total_output_tokens: 2, total_tokens: 5 } } },
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ]));
    const chunks = await consume(new GeminiClient("test-key"));
    expect(chunks.slice(0, 3)).toEqual([
      { type: "thinking", content: "thinking" }, { type: "text", content: "answer" }, { type: "web_search_used" },
    ]);
    expect(chunks.at(-1)).toMatchObject({ type: "done", interactionId: "interaction-1", usage: { totalTokens: 5 }, webSearchSources: [{ title: "Source", url: "https://example.com" }] });
  });

  it("does not emit success after a failed completion", async () => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "failed" } }]));
    const chunks = await consume(new GeminiClient("test-key"));
    expect(chunks).toEqual([{ type: "error", error: "Response failed (possibly blocked by safety filters)" }]);
  });

  it("reports empty streams as errors", async () => {
    create.mockResolvedValue(events([]));
    expect(await consume(new GeminiClient("test-key"))).toEqual([{ type: "error", error: "No response received from API (possible server error)" }]);
  });
});


describe("Gemini shared runner wiring", () => {
  const messages = [{ role: "user" as const, content: "question", timestamp: 0 }];
  async function all(stream: AsyncIterable<StreamChunk>) {
    const chunks: StreamChunk[] = [];
    for await (const chunk of stream) chunks.push(chunk);
    return chunks;
  }
  it.each([
    { limit: 0, storedId: "previous-id", expectedId: undefined },
    { limit: 1, storedId: "previous-id", expectedId: "previous-id" },
    { limit: 2, storedId: undefined, expectedId: undefined },
  ])("sends a follow-up with history limit $limit and stored ID $storedId", async ({ limit, storedId, expectedId }) => {
    const history: Message[] = [
      { role: "user", timestamp: 0, content: "Compare the files.", attachments: [
        { name: "report.pdf", type: "pdf", mimeType: "application/pdf", data: "cGRm" },
        { name: "chart.png", type: "image", mimeType: "image/png", data: "aW1n" },
      ] },
      { role: "assistant", timestamp: 1, content: "They show the same chart.", interactionId: storedId },
      { role: "user", timestamp: 2, content: "What does the chart say?" },
    ];
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const { messages, previousInteractionId } = prepareGeminiChatHistory(history.slice(0, 2), history[2], limit);
    const chunks = await all(new GeminiClient("key").chatWithToolsStream(messages, [], undefined, undefined, undefined, false, { previousInteractionId }));
    expect(chunks.at(-1)?.type).toBe("done");
    const request = create.mock.calls[0][0];
    expect(request.previous_interaction_id).toBe(expectedId);
    if (limit === 0 || expectedId) {
      expect(request.input).toBe(history[2].content);
    } else {
      expect(request.input).toEqual([
        { type: "text", text: "[Previous conversation]\n" },
        { type: "text", text: "\nUser: " },
        { type: "document", mime_type: "application/pdf", data: "cGRm" },
        { type: "image", mime_type: "image/png", data: "aW1n" },
        { type: "text", text: history[0].content },
        { type: "text", text: "\nAssistant: " },
        { type: "text", text: history[1].content },
        { type: "text", text: "\n[Current message]\n" },
        { type: "text", text: history[2].content },
      ]);
    }
  });
  it("writes the confirmed skill files and sends enabled profile instructions on a later tool-free turn", async () => {
    const files = new Map<string, string>();
    const app = { vault: {
      getAbstractFileByPath: () => null, getAllLoadedFiles: () => [], createFolder: vi.fn(),
      create: async (path: string, content: string) => { files.set(path, content); },
      adapter: { exists: async (path: string) => files.has(path), read: async (path: string) => files.get(path) },
    } } as unknown as App;
    const folder = "skills/answer-style";
    const preferences = "日本語で結論から答える。";
    const manifest = "---\nname: answer-style\nsystemPrompt: SYSTEM.md\n---\nFollow the user's answer preferences.";
    const writes = [{ name: `${folder}/SKILL.md`, content: manifest }, { name: `${folder}/SYSTEM.md`, content: preferences }];
    const completed = { event_type: "interaction.completed", interaction: { status: "completed" } };
    create.mockResolvedValueOnce(events([
      ...writes.flatMap((args, index) => [
        { event_type: "step.start", index, step: { type: "function_call", id: String(index), name: "create_note", arguments: args } },
        { event_type: "step.stop", index },
      ]), completed,
    ])).mockResolvedValueOnce(events([completed]));
    const creator = getBuiltinSkillMetadata().find(skill => skill.name === "skill-creator")!;
    const authoring = await loadChatSkillContext(app, [], [creator]);
    const client = new GeminiClient("key", "gemini-4-hydrogen" as ModelType);
    const tools = getEnabledVaultTools({ allowWrite: true, allowDelete: false, ragSyncStatus: false })
      .filter(tool => ["read_note", "create_note"].includes(tool.name));
    await all(client.chatWithToolsStream([{ role: "user", content: "この2つのファイルを作成してください", timestamp: 0 }], tools,
      buildSkillSystemPrompt(authoring.skills) + authoring.promptSuffix, (name, args) => executeToolCall(app, name, args)));
    expect(create.mock.calls[0][0]).toMatchObject({ model: "gemini-4-hydrogen", system_instruction: expect.stringContaining("Create these files?") });
    expect([...files.entries()]).toEqual(writes.map(({ name, content }) => [name, content]));

    const profile: SkillMetadata = { name: "answer-style", folderPath: folder, description: "Answer preferences",
      skillFilePath: writes[0].name, systemPromptPath: writes[1].name, workflows: [], scripts: [] };
    const later = await loadChatSkillContext(app, [profile], []);
    create.mockResolvedValueOnce(events([completed]));
    await all(client.chatWithToolsStream(messages, [], buildSkillSystemPrompt(later.skills) + later.promptSuffix));
    expect(create.mock.calls.at(-1)?.[0]).toMatchObject({ system_instruction: expect.stringContaining(preferences) });
    expect(create.mock.calls.at(-1)?.[0].tools).toBeUndefined();
    expect((await loadChatSkillContext(app, [], [])).promptSuffix).not.toContain(preferences);
  });
  it("passes model, contents and system prompt to nonstreaming chat", async () => {
    generateContent.mockResolvedValue({ text: "answer" });
    expect(await new GeminiClient("key").chat(messages, "instructions")).toBe("answer");
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({ model: "gemini-3.8-flash", contents: [{ role: "user", parts: [{ text: "question" }] }], config: expect.objectContaining({ systemInstruction: "instructions" }) }));
  });
  it("routes workflow summaries and rejects a missing user turn", async () => {
    sendMessageStream.mockResolvedValue(events([{ text: "workflow", candidates: [{ content: { parts: [{ thought: true, text: "plan" }] } }] }]));
    const client = new GeminiClient("key");
    expect((await all(client.generateWorkflowStream(messages))).map(chunk => chunk.type)).toEqual(["thinking", "text", "done"]);
    expect(await all(client.generateWorkflowStream([]))).toEqual([{ type: "error", error: "No user message to send" }]);
    expect(createChat).toHaveBeenCalledTimes(1);
  });
  it("generates images without native search tools", async () => {
    generateContent.mockResolvedValue({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: "abc" } }] } }] });
    const chunks = await all(new GeminiClient("key").generateImageStream(messages, "gemini-3.1-flash-image", "instructions", false));
    expect(chunks.map(chunk => chunk.type)).toEqual(["image_generated", "done"]);
    expect(generateContent.mock.calls[0][0].config).toMatchObject({ responseModalities: ["TEXT", "IMAGE"] });
    expect(generateContent.mock.calls[0][0].config.tools).toBeUndefined();
  });
  it("resolves image references through external function calling", async () => {
    vi.mocked(requestUrl).mockResolvedValue({ status: 200, json: { results: [{ title: "Reference", url: "https://example.com", content: "Facts" }] } } as never);
    create.mockResolvedValueOnce(events([
      { event_type: "step.start", index: 0, step: { type: "function_call", id: "search", name: "web_search", arguments: { query: "reference" } } },
      { event_type: "step.stop", index: 0 },
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ])).mockResolvedValueOnce(events([
      { event_type: "step.delta", delta: { type: "text", text: "Reference facts https://example.com" } },
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ]));
    generateContent.mockResolvedValue({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: "abc" } }] } }] });
    const chunks = await all(new GeminiClient("key", "gemini-3.1-flash-image", undefined, undefined, searchSettings)
      .generateImageStream(messages, "gemini-3.1-flash-image", "instructions", true));
    expect(vi.mocked(requestUrl)).toHaveBeenCalledOnce();
    expect(chunks.filter(chunk => chunk.type === "done")).toHaveLength(1);
    expect(chunks.at(-1)?.webSearchSources).toEqual([{ title: "Reference", url: "https://example.com" }]);
    expect(generateContent.mock.calls.at(-1)?.[0].config.tools).toBeUndefined();
    expect(generateContent.mock.calls.at(-1)?.[0].config.systemInstruction).toContain("Reference facts");
  });
});


describe("shared thinking and final-round SDK requests", () => {
  const messages = [{ role: "user" as const, content: "question", timestamp: 0 }];
  async function all(stream: AsyncIterable<StreamChunk>) { for await (const _chunk of stream) { /* consume */ } }
  it.each([
    ["gemini-3.8-flash", undefined, undefined, undefined],
    ["gemini-3.8-flash", false, undefined, "low"],
    ["gemini-3.5-flash-lite", false, undefined, "minimal"],
    ["gemini-3-pro-preview", false, undefined, "high"],
    ["gemini-3.1-pro-preview", false, undefined, "high"],
    ["gemini-3.1-pro-preview", undefined, undefined, undefined],
    ["gemini-3.1-pro-preview", false, "default", undefined],
    ["gemini-3.8-flash", true, "default", undefined],
    ["gemini-3.8-flash", false, "high", "high"],
    ["gemma-4-31b-it", true, undefined, undefined],
  ] as const)("resolves %s thinking=%s effort=%s", async (model, enableThinking, effort, expected) => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    await all(new GeminiClient("key", model as ModelType).chatWithToolsStream(messages, [], undefined, undefined, undefined, false,
      { enableThinking, reasoningEffort: effort as ReasoningEffort | undefined }));
    expect(create).toHaveBeenCalledOnce();
    expect(create.mock.calls[0][0].generation_config?.thinking_level).toBe(expected);
  });
  it.each([0, 1, 2])("removes all function tools including external search in the final Interactions request for budget %i", async maxFunctionCalls => {
    create.mockResolvedValueOnce(events([...["1", "2"].flatMap(id => [
      { event_type: "step.start", index: Number(id), step: { type: "function_call", id, name: "read", arguments: {} } },
      { event_type: "step.stop", index: Number(id) },
    ]), { event_type: "interaction.completed", interaction: { status: "completed" } }]))
      .mockResolvedValueOnce(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const execute = vi.fn().mockResolvedValue({});
    await all(new GeminiClient("key", "gemini-3.5-flash-lite", undefined, undefined, searchSettings).chatWithToolsStream(messages,
      [{ name: "read", description: "read", parameters: { type: "object", properties: {} } }], undefined,
      execute, undefined, true, { functionCallLimits: { maxFunctionCalls } }));
    expect(execute).toHaveBeenCalledTimes(maxFunctionCalls);
    expect(create).toHaveBeenCalledTimes(2);
    expect(create.mock.calls[0][0].tools.some((tool: { type: string }) => tool.type === "function")).toBe(true);
    expect(create.mock.calls[1][0].tools).toBeUndefined();
    expect(create.mock.calls[1][0].generation_config?.tool_choice).toBeUndefined();
  });
});


describe("external Web search integration", () => {
  const messages = [{ role: "user" as const, content: "news", timestamp: 0 }];
  async function all(stream: AsyncIterable<StreamChunk>) {
    const chunks: StreamChunk[] = [];
    for await (const chunk of stream) chunks.push(chunk);
    return chunks;
  }
  it("keeps Web search off when the external search key is missing", async () => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const chunks = await all(new GeminiClient("key", "gemini-3.8-flash" as ModelType, undefined, undefined, { ...searchSettings, tavilyApiKey: "" }).chatWithToolsStream(messages, [], undefined, undefined, undefined, true));
    expect(chunks.some(chunk => chunk.type === "error")).toBe(false);
    expect(create.mock.calls[0][0].tools ?? []).not.toContainEqual({ type: "google_search" });
    expect(requestUrl).not.toHaveBeenCalled();
  });
  it.each(["gemini-3.8-flash", "gemma-4-31b-it"] as const)("uses search only on a function call for %s", async model => {
    vi.mocked(requestUrl).mockResolvedValue({ status: 200, json: { results: [{ title: "Source", url: "https://example.com", content: "Facts" }] } } as never);
    create.mockResolvedValueOnce(events([
      { event_type: "step.start", index: 0, step: { type: "function_call", id: "search", name: "web_search", arguments: { query: "news" } } },
      { event_type: "step.stop", index: 0 },
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ])).mockResolvedValueOnce(events([
      { event_type: "step.delta", delta: { type: "text", text: "answer" } },
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ]));
    const chunks = await all(new GeminiClient("key", model, undefined, undefined, searchSettings).chatWithToolsStream(messages, [], undefined, undefined, undefined, true));
    expect(requestUrl).toHaveBeenCalledOnce();
    expect(create.mock.calls[0][0].tools).toEqual([expect.objectContaining({ type: "function", name: "web_search" })]);
    expect(create.mock.calls[1][0].input).toEqual(expect.arrayContaining([expect.objectContaining({ type: "function_result", name: "web_search" })]));
    expect(chunks.filter(chunk => chunk.type === "web_search_used")).toHaveLength(1);
    expect(chunks.at(-1)?.webSearchSources).toEqual([{ title: "Source", url: "https://example.com" }]);
  });
  it("makes no search request or search-used claim when the model does not call it", async () => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const chunks = await all(new GeminiClient("key", "gemini-3.8-flash", undefined, undefined, searchSettings).chatWithToolsStream(messages, [], undefined, undefined, undefined, true));
    expect(requestUrl).not.toHaveBeenCalled();
    expect(chunks.some(chunk => chunk.type === "web_search_used")).toBe(false);
  });
  it("counts external searches toward the call budget and removes search after exhaustion", async () => {
    vi.mocked(requestUrl).mockResolvedValue({ status: 200, json: { results: [] } } as never);
    create.mockResolvedValueOnce(events([
      ...[0, 1].flatMap(index => [
        { event_type: "step.start", index, step: { type: "function_call", id: String(index), name: "web_search", arguments: { query: "news" } } },
        { event_type: "step.stop", index },
      ]),
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ])).mockResolvedValueOnce(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    await all(new GeminiClient("key", "gemini-3.8-flash", undefined, undefined, searchSettings).chatWithToolsStream(messages, [], undefined, undefined, undefined, true,
      { disableTools: true, functionCallLimits: { maxFunctionCalls: 1 } }));
    expect(requestUrl).toHaveBeenCalledOnce();
    expect(create.mock.calls[1][0].tools).toBeUndefined();
  });
});


describe("native Gemini search selection", () => {
  it.each(["gemini-4-hydrogen", "gemini-4-neon", "gemini-4-argon", "gemini-4-carbon", "gemini-4-helium", "gemini-helium"])(
    "passes Google Search alongside selected functions and returns required suggestions for %s", async model => {
      const html = "<div>Google search suggestions</div>";
      create.mockResolvedValue(events([
        { event_type: "interaction.created", interaction: { id: "search-turn" } },
        { event_type: "step.delta", delta: { type: "text", text: "Grounded answer" } },
        { event_type: "step.delta", delta: { type: "google_search_result", result: [{ search_suggestions: html }] } },
        { event_type: "interaction.completed", interaction: { status: "completed" } },
      ]));
      const chunks: StreamChunk[] = [];
      const client = new GeminiClient("key", model as ModelType);
      for await (const chunk of client.chatWithToolsStream([{ role: "user", content: "news", timestamp: 0 }],
        [{ name: "read_note", description: "Read a note", parameters: { type: "object", properties: {} } }],
        undefined, undefined, undefined, true, { googleSearchAllowed: true, previousInteractionId: "previous-turn" })) chunks.push(chunk);
      expect(create.mock.calls[0][0].previous_interaction_id).toBe("previous-turn");
      expect(chunks.at(-1)?.interactionId).toBe("search-turn");
      expect(create.mock.calls[0][0].tools).toEqual(expect.arrayContaining([
        expect.objectContaining({ type: "function", name: "read_note" }), { type: "google_search" },
      ]));
      expect(chunks.at(-1)).toMatchObject({ type: "done", googleSearchGrounding: true, searchSuggestions: [html] });
      expect(requestUrl).not.toHaveBeenCalled();
    },
  );

  it("omits Google Search when the turn did not select it, even in an approved chat", async () => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const client = new GeminiClient("key", "gemini-4-neon" as ModelType);
    for await (const chunk of client.chatWithToolsStream([{ role: "user", content: "hello", timestamp: 0 }],
      [], undefined, undefined, undefined, false, { googleSearchAllowed: true })) void chunk;
    expect(create.mock.calls[0][0].tools).toBeUndefined();
  });

  it.each([
    { event_type: "step.delta", delta: { type: "google_search_result", result: [] } },
    { event_type: "step.start", step: { type: "google_search_call" } },
    { event_type: "interaction.completed", interaction: { status: "completed", steps: [{ type: "google_search_result", result: [] }] } },
  ])("withholds a grounded answer when display data is missing", async searchEvent => {
    create.mockResolvedValue(events([
      { event_type: "step.delta", delta: { type: "text", text: "Grounded answer" } },
      searchEvent,
      { event_type: "interaction.completed", interaction: { status: "completed" } },
    ]));
    const chunks: StreamChunk[] = [];
    for await (const chunk of new GeminiClient("key").chatWithToolsStream([{ role: "user", content: "news", timestamp: 0 }],
      [], undefined, undefined, undefined, true, { googleSearchAllowed: true })) chunks.push(chunk);
    expect(chunks.at(-1)).toMatchObject({ type: "error" });
    expect(chunks.some(chunk => chunk.type === "text")).toBe(false);
  });
  it("keeps search off when native is selected despite a retained Tavily key", async () => {
    create.mockResolvedValue(events([{ event_type: "interaction.completed", interaction: { status: "completed" } }]));
    const client = new GeminiClient("key", "gemini-3.8-flash" as ModelType, undefined, undefined, { ...searchSettings, mode: "native" });
    for await (const chunk of client.chatWithToolsStream([{ role: "user", content: "news", timestamp: 0 }], [], undefined, undefined, undefined, true)) void chunk;
    expect(create.mock.calls[0][0].tools ?? []).not.toContainEqual({ type: "google_search" });
    expect(requestUrl).not.toHaveBeenCalled();
  });
});
