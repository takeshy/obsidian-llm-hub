import type { RagSetting } from "../types";

export const GEMINI_EMBEDDING_ORIGIN = "https://generativelanguage.googleapis.com";

export type EmbeddingSettings = Pick<RagSetting, "embeddingBaseUrl" | "embeddingApiKey">;

function canUseGeminiKey(baseUrl: string | undefined): boolean {
  if (!baseUrl) return true; // Built-in Gemini endpoint
  try {
    const url = new URL(baseUrl);
    return url.protocol === "https:" && url.origin === GEMINI_EMBEDDING_ORIGIN;
  } catch {
    return false;
  }
}

/** Keep the selected endpoint and its credential together across sync batches. */
export function resolveEmbeddingConnection(setting: EmbeddingSettings, geminiApiKey: string) {
  const baseUrl = setting.embeddingBaseUrl || undefined;
  const apiKey = setting.embeddingApiKey?.trim() || (canUseGeminiKey(baseUrl) ? geminiApiKey.trim() : "");
  return { baseUrl, apiKey };
}
