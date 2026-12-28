import { resolveWebSearchMode } from "./webSearchMode";
import { describe, expect, it } from "vitest";
import type { ApiProviderConfig, ModelType } from "../types";
import {
  continuationMatches,
  deduplicateWebSearchSources,
  formatWebSearchCitations,
  getSearchSelectionForModel,
  modelSupportsWebSearch,
  providerSupportsWebSearch,
} from "./webSearch";

function provider(overrides: Partial<ApiProviderConfig>): ApiProviderConfig {
  return {
    id: "provider",
    name: "Provider",
    type: "openai",
    baseUrl: "https://api.openai.com",
    apiKey: "key",
    enabledModels: ["gpt-5.4"],
    availableModels: ["gpt-5.4"],
    verified: true,
    enabled: true,
    ...overrides,
  };
}

describe("web search capability", () => {
  it("allows only official OpenAI/Anthropic/xAI native endpoints", () => {
    expect(providerSupportsWebSearch(provider({ type: "gemini", baseUrl: "https://example.test" }), "gemini-3.8-flash")).toBe(false);
    expect(providerSupportsWebSearch(provider({ type: "gemini", baseUrl: "https://example.test" }), "gemini-3.1-flash-lite-image")).toBe(false);
    expect(providerSupportsWebSearch(provider({}), "gpt-5.4")).toBe(true);
    expect(providerSupportsWebSearch(provider({ baseUrl: "https://api.openai.com/" }), "gpt-5.4")).toBe(true);
    expect(providerSupportsWebSearch(provider({ baseUrl: "https://openai.proxy.test" }), "gpt-5.4")).toBe(false);
    expect(providerSupportsWebSearch(provider({ type: "anthropic", baseUrl: "https://api.anthropic.com/v1" }), "claude-sonnet-4-6")).toBe(true);
    expect(providerSupportsWebSearch(provider({ type: "anthropic", baseUrl: "https://claude.proxy.test" }), "claude-sonnet-4-6")).toBe(false);
    expect(providerSupportsWebSearch(provider({ type: "grok", baseUrl: "https://api.x.ai/v1" }), "grok-4.5")).toBe(true);
    expect(providerSupportsWebSearch(provider({ type: "grok", baseUrl: "https://xai.proxy.test" }), "grok-4.5")).toBe(false);
    expect(providerSupportsWebSearch(provider({ type: "grok", baseUrl: "https://api.x.ai" }), "grok-imagine-image")).toBe(false);
    expect(providerSupportsWebSearch(provider({}), "dall-e-3")).toBe(false);
    expect(providerSupportsWebSearch(provider({}), "gpt-image-1")).toBe(false);
  });

  it.each([
    ["openai", "gpt-5.6-sol"],
    ["anthropic", "claude-opus-5"],
    ["anthropic", "claude-opus-4-8"],
    ["anthropic", "claude-sonnet-5"],
    ["anthropic", "claude-fable-5"],
    ["anthropic", "claude-haiku-4-5"],
    ["grok", "grok-4.5"],
  ] as const)("enables search for official %s model %s", (type, model) => {
    const baseUrl = type === "openai"
      ? "https://api.openai.com"
      : type === "anthropic" ? "https://api.anthropic.com" : "https://api.x.ai";
    expect(providerSupportsWebSearch(provider({ type, baseUrl }), model)).toBe(true);
  });

  it.each([
    "gemini-4-hydrogen", "gemini-4-neon", "gemini-4-argon", "gemini-4-carbon", "gemini-4-helium",
    "gemini-helium",
    "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-pro-preview",
    "gemini-3-flash-preview", "gemini-2.5-flash-001",
  ])("enables native %s search only for chat with a suggestions renderer", model => {
    const gemini = provider({ type: "gemini" });
    expect(providerSupportsWebSearch(gemini, model, undefined, true)).toBe(true);
    expect(providerSupportsWebSearch(gemini, model)).toBe(false);
    expect(providerSupportsWebSearch(gemini, model, { mode: "external", provider: "brave", braveApiKey: "", tavilyApiKey: "" }, true)).toBe(false);
  });

  it.each(["gemma-4-31b-it", "gemini-3.8-live", "gemini-3.1-flash-image", "gemini-2.5-flash-preview-tts", "unknown"])(
    "keeps native text search disabled for %s", model => {
      expect(providerSupportsWebSearch(provider({ type: "gemini" }), model, undefined, true)).toBe(false);
    },
  );

  it("resolves model identifiers against enabled providers", () => {
    const config = provider({ id: "official" });
    expect(modelSupportsWebSearch("api:official:gpt-5.4" as ModelType, [config])).toBe(true);
    expect(modelSupportsWebSearch("api:missing:gpt-5.4" as ModelType, [config])).toBe(false);
    expect(modelSupportsWebSearch("codex-cli", [config])).toBe(false);
  });
});

describe("combined search selection", () => {
  // Reading and combining the preferences is covered in the shared library;
  // only the model-capability rule below belongs to this plugin.
  it("clears RAG for image models while preserving the independent Web Search setting", () => {
    expect(getSearchSelectionForModel(
      { webSearch: true, ragSetting: "Research" },
      "api:gemini:gemini-3.1-flash-image" as ModelType,
    )).toEqual({ webSearch: true, ragSetting: null });
    expect(getSearchSelectionForModel(
      { webSearch: true, ragSetting: "Research" },
      "api:gemini:gemini-3.8-flash" as ModelType,
    )).toEqual({ webSearch: true, ragSetting: "Research" });
  });
});

describe("formatWebSearchCitations", () => {
  it("inserts numbered links and deduplicates sources in citation order", () => {
    const result = formatWebSearchCitations("Alpha beta.", [
      { title: "A", url: "https://a.example", startIndex: 0, endIndex: 5 },
      { title: "B", url: "https://b.example", startIndex: 0, endIndex: 5 },
      { title: "A duplicate", url: "https://a.example", startIndex: 6, endIndex: 10 },
    ]);

    expect(result.content).toBe("Alpha[〔1〕](https://a.example)[〔2〕](https://b.example) beta[〔1〕](https://a.example).");
    expect(result.sources).toEqual([
      { title: "A", url: "https://a.example" },
      { title: "B", url: "https://b.example" },
    ]);
  });

  it("validates and deduplicates provider-linked sources", () => {
    expect(deduplicateWebSearchSources([
      { title: "First", url: "https://example.com/one" },
      { title: "Duplicate", url: "https://example.com/one" },
      { title: "Unsafe", url: "javascript:alert(1)" },
      { title: "Second", url: "http://example.com/two" },
    ])).toEqual([
      { title: "First", url: "https://example.com/one" },
      { title: "Second", url: "http://example.com/two" },
    ]);
  });

  it("rejects unsafe URLs and invalid offsets", () => {
    const result = formatWebSearchCitations("Answer", [
      { title: "Bad", url: "javascript:alert(1)", startIndex: 0, endIndex: 6 },
      { title: "Past end", url: "https://safe.example", startIndex: 0, endIndex: 99 },
    ]);
    expect(result).toEqual({ content: "Answer", sources: [] });
  });
});

describe("continuationMatches", () => {
  it("requires provider, normalized endpoint, and model equality", () => {
    const continuation = {
      provider: "openai" as const,
      baseUrl: "https://api.openai.com",
      model: "gpt-5.4",
      items: [],
    };
    expect(continuationMatches(continuation, "openai", "https://api.openai.com/", "gpt-5.4")).toBe(true);
    expect(continuationMatches(continuation, "anthropic", "https://api.openai.com", "gpt-5.4")).toBe(false);
    expect(continuationMatches(continuation, "openai", "https://api.openai.com", "gpt-5.4-mini")).toBe(false);
  });
});


describe("external search capability", () => {
  const search = { provider: "tavily" as const, tavilyApiKey: "key", braveApiKey: "" };
  it("supports compatible API gateways and Gemini image references with the selected provider", () => {
    expect(providerSupportsWebSearch(provider({ type: "custom", baseUrl: "https://example.com" }), "model", search)).toBe(true);
    expect(providerSupportsWebSearch(provider({ type: "gemini" }), "gemini-3.1-flash-lite-image", search)).toBe(true);
    expect(providerSupportsWebSearch(provider({}), "gpt-image-1", search)).toBe(false);
  });
  it("requires the active search provider's own key", () => {
    expect(providerSupportsWebSearch(provider({}), "gpt-5.4", { ...search, provider: "brave" })).toBe(false);
    expect(modelSupportsWebSearch("api:provider:model" as ModelType, [provider({})], search)).toBe(true);
  });
});


describe("search mode selection", () => {
  const empty = { provider: "none" as const, tavilyApiKey: "", braveApiKey: "" };
  it("defaults old empty settings to native and preserves external choices", () => {
    expect(resolveWebSearchMode(empty)).toBe("native");
    const gemini = provider({ type: "gemini" });
    expect(providerSupportsWebSearch(gemini, "gemini-3.8-flash", empty)).toBe(false);
    expect(providerSupportsWebSearch(gemini, "gemini-3.8-flash", { ...empty, provider: "tavily", tavilyApiKey: "key" })).toBe(true);
    expect(providerSupportsWebSearch(gemini, "gemini-3.8-flash", { ...empty, provider: "brave" })).toBe(false);
    expect(resolveWebSearchMode({ ...empty, provider: "tavily" })).toBe("external");
    expect(resolveWebSearchMode({ ...empty, provider: "brave" })).toBe("external");
  });
  it("uses the explicit mode even when an external key is retained", () => {
    const search = { ...empty, provider: "tavily" as const, tavilyApiKey: "key", mode: "native" as const };
    expect(providerSupportsWebSearch(provider({}), "gpt-5.4", search)).toBe(true);
    expect(providerSupportsWebSearch(provider({ baseUrl: "https://gateway.test" }), "gpt-5.4", search)).toBe(false);
    expect(providerSupportsWebSearch(provider({ baseUrl: "https://gateway.test" }), "gpt-5.4", { ...search, mode: "external" })).toBe(true);
    expect(providerSupportsWebSearch(provider({}), "gpt-5.4", { ...empty, mode: "external" })).toBe(false);
  });
});
