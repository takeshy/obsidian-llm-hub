import { requestUrl } from "obsidian";

/**
 * Obsidian's native HTTP bridge bypasses WebView CORS but buffers the whole
 * response. Return its bytes as a Response so the SDKs can still parse SSE.
 * Gemini Interactions sends a Request, other SDKs pass a URL and init.
 */
export const mobileFetch: typeof fetch = async (input, init) => {
  const request = input instanceof Request && !init ? input : new Request(input, init);
  const { url, method, signal } = request;
  signal.throwIfAborted();
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => { headers[key] = value; });
  const body = typeof init?.body === "string" ? init.body
    : request.body ? await request.arrayBuffer() : undefined;
  signal.throwIfAborted();

  // requestUrl has no cancellation API. Stop waiting and discard late responses.
  let onAbort: () => void;
  const aborted = new Promise<never>((_, reject) => {
    onAbort = () => reject(signal.reason instanceof Error ? signal.reason : new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
  });
  try {
    const response = await Promise.race([
      requestUrl({ url, method, headers, body, throw: false }),
      aborted,
    ]);
    const { status } = response;
    const empty = method === "HEAD" || status === 204 || status === 205 || status === 304;
    return new Response(empty ? null : response.arrayBuffer, { status, headers: response.headers });
  } finally {
    signal.removeEventListener("abort", onAbort!);
  }
};
