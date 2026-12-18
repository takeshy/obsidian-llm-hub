import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveEmbeddingConnection } from "./embeddingConnection";
import { fetchEmbeddingModels, generateEmbeddings } from "./embeddingProvider";

const request = vi.hoisted(() => vi.fn());
vi.mock("obsidian", async original => ({ ...await original<object>(), requestUrl: request }));

describe("embedding credentials", () => {
  beforeEach(() => {
    request.mockReset().mockResolvedValue({
      status: 200, json: { data: [{ id: "embedding-model", embedding: [1, 2] }] },
    });
  });

  it.each([
    ["", "", "gemini-key"],
    ["https://GENERATIVELANGUAGE.googleapis.com:443/v1beta/openai", "", "gemini-key"],
    ["https://generativelanguage.googleapis.com:8443", "", ""],
    ["http://generativelanguage.googleapis.com", "", ""],
    ["https://generativelanguage.googleapis.com.example.test", "", ""],
    ["http://localhost:11434", "", ""],
    ["https://other.example.test/v1/", "  ", ""],
    ["https://other.example.test/v1/", "server-key", "server-key"],
    ["", "index-key", "index-key"],
  ])("scopes discovery and generation credentials for %s with key '%s'", async (embeddingBaseUrl, embeddingApiKey, expectedKey) => {
    const setting = { embeddingBaseUrl, embeddingApiKey };
    const { baseUrl, apiKey } = resolveEmbeddingConnection(setting, "gemini-key");
    expect(apiKey).toBe(expectedKey);
    await expect(fetchEmbeddingModels(setting, "gemini-key")).resolves.toEqual(["embedding-model"]);
    await expect(generateEmbeddings(["text"], apiKey, "embedding-model", baseUrl)).resolves.toEqual([[1, 2]]);

    const auth = expectedKey ? "Bearer " + expectedKey : undefined;
    expect(request.mock.calls.map(([req]) => [req.method, req.headers?.Authorization])).toEqual([
      ...(embeddingBaseUrl ? [["GET", undefined]] : []),
      ["GET", auth],
      ["POST", auth],
    ]);
  });

  it.each(["invalid URL", "blob:https://generativelanguage.googleapis.com/id", "   "])(
    "withholds the fallback key from %s",
    embeddingBaseUrl => {
      expect(resolveEmbeddingConnection({ embeddingBaseUrl, embeddingApiKey: "" }, "gemini-key").apiKey).toBe("");
    },
  );
});
