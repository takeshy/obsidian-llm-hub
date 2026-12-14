import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Platform, requestUrl, type RequestUrlParam } from "obsidian";
import { mobileFetch } from "./mobileFetch";
import { verifyGeminiProvider, GeminiClient } from "./gemini";
import { verifyAnthropicProvider, anthropicChatWithToolsStream } from "./anthropicProvider";
import { openaiChatWithToolsStream, verifyApiProvider } from "./openaiProvider";
import { generateGeminiNativeEmbeddings } from "./embeddingProvider";
import { rerankRagResultsWithJev } from "./jevRagRerank";
import type { StreamChunk, ModelType } from "src/types";

vi.mock("obsidian", async original => ({ ...await original<object>(), requestUrl: vi.fn() }));
// Match the plugin's esbuild alias, including the Interactions client's HTTP implementation.
vi.mock("@google/genai", () => import("@google/genai/web"));

const bridge = vi.mocked(requestUrl);
const proxy = "http://desktop-only:3128";
const messages = [{ role: "user" as const, content: "こんにちは", timestamp: 1 }];
const execute = async () => ({});
const firstRequest = () => bridge.mock.calls[0][0] as RequestUrlParam;
function reply(text: string, contentType = "application/json", status = 200) {
  bridge.mockResolvedValueOnce({
    status, headers: { "content-type": contentType }, text,
    arrayBuffer: new TextEncoder().encode(text).buffer,
    get json() { return JSON.parse(text); },
  });
}
function events(...items: Record<string, unknown>[]) {
  reply(items.map(item => `event: ${item.event_type ?? item.type}\ndata: ${JSON.stringify(item)}\n\n`).join(""), "text/event-stream");
}
async function checkAnswer(stream: AsyncIterable<StreamChunk>) {
  const chunks: StreamChunk[] = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(chunks.filter(chunk => chunk.type === "error")).toEqual([]);
  expect(chunks.filter(chunk => chunk.type === "text").map(chunk => chunk.content).join("")).toBe("応答");
  expect(chunks.at(-1)?.type).toBe("done");
  expect(firstRequest().method).toBe("POST");
  expect(bridge).toHaveBeenCalledTimes(1);
  expect(fetch).not.toHaveBeenCalled();
}

beforeEach(() => {
  Platform.isMobile = true;
  bridge.mockReset();
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Unexpected WebView fetch"); }));
});
afterEach(() => {
  Platform.isMobile = false;
  vi.unstubAllGlobals();
});

describe("mobile API transport with real SDKs and a buffered Obsidian bridge", () => {
  it.each(["https://api.openai.com", "https://openrouter.ai/api", "https://api.x.ai"])("decodes chat completions on %s", async baseUrl => {
    reply('data: {"choices":[{"delta":{"content":"応答"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', "text/event-stream");
    await checkAnswer(openaiChatWithToolsStream(baseUrl, "key", "model", messages, [], "", execute, undefined, false, proxy));
    expect(firstRequest().url).toBe(baseUrl + "/v1/chat/completions");
    expect(firstRequest().headers?.authorization).toBe("Bearer key");
    expect(firstRequest().body).toContain("こんにちは");
  });

  it("decodes the OpenAI Responses API used with Vault tools", async () => {
    events(
      { type: "response.created", response: { id: "response", output: [] } },
      { type: "response.output_item.added", output_index: 0, item: { type: "message", role: "assistant", content: [] } },
      { type: "response.content_part.added", output_index: 0, content_index: 0, part: { type: "output_text", text: "" } },
      { type: "response.output_text.delta", output_index: 0, content_index: 0, delta: "応答" },
      { type: "response.completed", response: { id: "response", output: [] } },
    );
    await checkAnswer(openaiChatWithToolsStream("https://api.openai.com", "key", "gpt-test", messages,
      [{ name: "read_note", description: "Read", parameters: { type: "object", properties: {} } }], "", execute));
    expect(firstRequest().url).toBe("https://api.openai.com/v1/responses");
  });

  it("uses Anthropic's event parser", async () => {
    events(
      { type: "message_start", message: { id: "msg", type: "message", content: [], role: "assistant", usage: { input_tokens: 1, output_tokens: 1 } } },
      { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
      { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "応答" } },
      { type: "content_block_stop", index: 0 },
      { type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 2 } },
      { type: "message_stop" },
    );
    await checkAnswer(anthropicChatWithToolsStream("https://api.anthropic.com", "key", "claude", messages, [], "", execute));
    expect(firstRequest().headers?.["x-api-key"]).toBe("key");
  });

  it("keeps the Gemini Interactions Request's credentials, model and body", async () => {
    events(
      { event_type: "step.delta", index: 0, delta: { type: "text", text: "応答" } },
      { event_type: "interaction.completed", interaction: { id: "i", status: "completed" } },
    );
    const client = new GeminiClient("key", "gemini-3.8-flash" as ModelType, proxy);
    await checkAnswer(client.chatWithToolsStream(messages, []));
    expect(firstRequest().url).toContain("/interactions");
    expect(firstRequest().headers?.["x-goog-api-key"]).toBe("key");
    expect(new TextDecoder().decode(firstRequest().body as ArrayBuffer)).toContain("こんにちは");
  });

  it("lists models and embeds text without Node or a desktop proxy", async () => {
    reply('{"models":[{"name":"models/gemini-test"}]}');
    expect(await verifyGeminiProvider("key")).toEqual({ success: true, models: ["gemini-test"] });
    reply('{"data":[{"id":"claude-test"}]}');
    expect(await verifyAnthropicProvider("https://api.anthropic.com", "key", proxy)).toEqual({ success: true, models: ["claude-test"] });
    reply('{"data":[{"id":"model"}]}');
    expect(await verifyApiProvider("https://openrouter.ai/api", "key", proxy)).toEqual({ success: true, models: ["model"] });
    reply('{"embeddings":[{"values":[0.3,0.4]}]}');
    expect(await generateGeminiNativeEmbeddings([{ text: "query" }], "key", "gemini-embedding-2")).toEqual([[0.3, 0.4]]);
    expect(bridge).toHaveBeenCalledTimes(4);
  });

  it("reranks with Jev through the same bridge", async () => {
    reply('{"answers":{"result_0":{"type":"score","score":3}}}');
    const results = await rerankRagResultsWithJev("q", [{ filePath: "a.md", text: "answer", chunkIndex: 0, score: 0.7 }], 1,
      { apiKey: "key", useOpenRouter: true, proxyUrl: proxy });
    expect(results[0].jevScore).toBe(3);
    expect(firstRequest().url).toContain("openrouter.ai/api/alpha/decisions");
  });

  it("preserves error status and handles empty responses", async () => {
    reply("denied", "text/plain", 401);
    const response = await mobileFetch("https://example.org");
    expect(response.status).toBe(401);
    expect(await response.text()).toBe("denied");
    reply("", "text/plain", 204);
    expect((await mobileFetch("https://example.org")).body).toBeNull();
  });

  it("returns on abort even while the native request is pending", async () => {
    const controller = new AbortController();
    bridge.mockReturnValueOnce(new Promise(() => {}) as ReturnType<typeof requestUrl>);
    const pending = mobileFetch("https://example.org", { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    await expect(mobileFetch("https://example.org", { signal: controller.signal })).rejects.toMatchObject({ name: "AbortError" });
    expect(bridge).toHaveBeenCalledTimes(1);
  });
});
