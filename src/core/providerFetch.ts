import { Platform } from "obsidian";
import { mobileFetch } from "./mobileFetch";
import { createNodeFetch, createProxyFetch } from "./proxyFetch";

/** Keep SDK, decision and Live requests off the renderer's CORS-restricted fetch. */
export function buildSdkFetch(proxyUrl?: string, proxyBypass?: string): typeof fetch {
  if (Platform.isMobile) return mobileFetch;
  return proxyUrl?.trim() ? createProxyFetch(proxyUrl, proxyBypass) : createNodeFetch();
}
