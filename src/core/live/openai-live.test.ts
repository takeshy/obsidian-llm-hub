import assert from "node:assert/strict";
import { test, vi, afterEach } from "vitest";
afterEach(() => vi.restoreAllMocks());
import { LIVE_MODELS, OpenAILiveSession, type LiveState, type LiveTranscript } from "./openai-live";
import type { LiveCallbacks } from "./live-session";

const { createAnswer } = vi.hoisted(() => ({ createAnswer: vi.fn() }));
vi.mock("./live-connection", () => ({ createOpenAILiveAnswer: createAnswer }));

function deferred<T>() { let resolve!: (value: T) => void; const promise = new Promise<T>((r) => { resolve = r; }); return { promise, resolve }; }
function fixture(t: import("vitest").TestContext, mic?: Promise<unknown>, onToolCall?: LiveCallbacks["onToolCall"]) {
  let stopped = 0;
  const track = { enabled: true, stop() { stopped++; } };
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  const audio = { pause() {}, play: async () => {}, srcObject: null, setSinkId: vi.fn().mockResolvedValue(undefined) };
  const getUserMedia = vi.fn(async (_constraints: MediaStreamConstraints) => mic ? mic : stream);
  const states: LiveState[] = [];
  const errors: string[] = [];
  let transcript: LiveTranscript[] = [];
  const sent: unknown[] = [];
  const channel = { readyState: "open", send: (raw: string) => sent.push(JSON.parse(raw)), onopen: null as (() => void) | null, onmessage: null as ((event: { data: string }) => void) | null, onclose: null as (() => void) | null, onerror: null, close() {} };
  let peerClosed = false;
  const peer = {
    iceGatheringState: "complete", localDescription: { sdp: "gathered" },
    connectionState: "new", onconnectionstatechange: null as (() => void) | null, ontrack: null,
    addTrack() {}, createDataChannel: () => channel,
    createOffer: async () => ({ sdp: "offer", type: "offer" }), setLocalDescription: async () => {},
    setRemoteDescription: async () => { channel.onopen?.(); }, close() { peerClosed = true; },
  };
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { mediaDevices: { getUserMedia } } });
  t.onTestFinished(() => { if (navigatorDescriptor) Object.defineProperty(globalThis, "navigator", navigatorDescriptor); });
  const globals = globalThis as unknown as Record<string, unknown>;
  const previousPeer = globals.RTCPeerConnection;
  globals.RTCPeerConnection = function () { return peer; };
  t.onTestFinished(() => { globals.RTCPeerConnection = previousPeer; });
  createAnswer.mockResolvedValue("answer");
  const session = new OpenAILiveSession({ audio: audio as unknown as HTMLAudioElement, onState: (state) => states.push(state), onToolCall, onError: (error) => errors.push(error), onTranscript: (items) => { transcript = items; } }, { apiKey: "test-key" });
  t.onTestFinished(() => session.stop());
  return { session, audio, getUserMedia, track, stream, states, errors, channel, peer, sent, get stopped() { return stopped; }, get peerClosed() { return peerClosed; }, get transcript() { return transcript; } };
}
const options = { model: "gpt-realtime-2.1", voice: "marin", language: "ja" as const, instructions: "Converse" };

test("OpenAI uses the selected microphone and speaker and resets output for the next default session", async t => {
  const f = fixture(t);
  await f.session.start({ ...options, inputDeviceId: "usb-mic", outputDeviceId: "headphones" });
  assert.deepEqual(f.getUserMedia.mock.calls[0][0], { audio: { echoCancellation: true, noiseSuppression: true, deviceId: { exact: "usb-mic" } }, video: false });
  assert.equal(f.audio.setSinkId.mock.calls[0][0], "headphones");
  await f.session.start(options);
  assert.equal(f.audio.setSinkId.mock.calls.at(-1)![0], "");
});

test("OpenAI output failure releases the microphone before negotiating a connection", async t => {
  const f = fixture(t);
  createAnswer.mockClear();
  f.audio.setSinkId.mockRejectedValue(new Error("Device missing"));
  await f.session.start({ ...options, outputDeviceId: "disconnected" });
  assert.equal(f.stopped, 1);
  assert.match(f.errors[0], /selected audio output/);
  assert.equal(createAnswer.mock.calls.length, 0);
});

test("OpenAI reports a missing selected microphone without retrying another input", async t => {
  const f = fixture(t);
  createAnswer.mockClear();
  f.getUserMedia.mockRejectedValue(new Error("Requested microphone is unavailable"));
  await f.session.start({ ...options, inputDeviceId: "disconnected" });
  assert.equal(f.getUserMedia.mock.calls.length, 1);
  assert.equal(createAnswer.mock.calls.length, 0);
  assert.equal(f.errors[0], "Requested microphone is unavailable");
  assert.equal(f.states.at(-1), "idle");
});

test("OpenAI explains a disconnected saved microphone even when the browser error is empty", async t => {
  const f = fixture(t);
  f.getUserMedia.mockRejectedValue(Object.assign(new Error(""), { name: "OverconstrainedError" }));
  await f.session.start({ ...options, inputDeviceId: "disconnected" });
  assert.match(f.errors[0], /selected microphone is unavailable/);
  assert.equal(f.states.at(-1), "idle");
});

test("stopping OpenAI while output selection is pending prevents a late connection", async t => {
  const f = fixture(t), sink = deferred<void>();
  f.audio.setSinkId.mockReturnValue(sink.promise);
  const starting = f.session.start({ ...options, outputDeviceId: "headphones" });
  await new Promise(resolve => setImmediate(resolve));
  f.session.stop(); sink.resolve(); await starting;
  assert.equal(f.stopped, 1);
  assert.ok(!f.states.includes("connected"));
});

test("Live establishes a voice connection, supports mute, and releases all resources on stop", async (t) => {
  const f = fixture(t);
  await f.session.start(options);
  assert.equal(f.states.at(-1), "connected");
  f.session.mute(true); assert.equal(f.track.enabled, false);
  f.session.mute(false); assert.equal(f.track.enabled, true);
  f.session.stop();
  assert.equal(f.stopped, 1); assert.equal(f.peerClosed, true);
  assert.equal(f.states.at(-1), "idle");
});

test("cancelling while microphone permission is pending stops late tracks without opening a connection", async (t) => {
  const mic = deferred<unknown>();
  const f = fixture(t, mic.promise);
  const starting = f.session.start(options);
  f.session.stop();
  mic.resolve(f.stream);
  await starting;
  assert.equal(f.stopped, 1); assert.equal(f.peerClosed, false);
  assert.equal(f.states.at(-1), "idle");
});

test("failed SDP handshake releases microphone and reports provider error", async (t) => {
  const f = fixture(t);
  createAnswer.mockRejectedValue(new Error("Key locked"));
  await f.session.start(options);
  assert.equal(f.stopped, 1); assert.equal(f.peerClosed, true);
  assert.equal(f.errors[0], "Key locked");
});

test("Live preserves turn ordering when user transcription arrives after the assistant response", async (t) => {
  const f = fixture(t);
  await f.session.start(options);
  for (const event of [
    { type: "input_audio_buffer.speech_started", item_id: "u1" },
    { type: "response.output_audio_transcript.delta", item_id: "a1", delta: "こんにちは" },
    { type: "conversation.item.input_audio_transcription.completed", item_id: "u1", transcript: "やあ" },
    { type: "response.output_audio_transcript.done", item_id: "a1", transcript: "こんにちは！" },
  ]) f.channel.onmessage?.({ data: JSON.stringify(event) });
  assert.deepEqual(f.transcript.map(({ role, text }) => ({ role, text })), [{ role: "user", text: "やあ" }, { role: "assistant", text: "こんにちは！" }]);
});

test("fatal realtime events release the microphone", async (t) => {
  const f = fixture(t);
  await f.session.start(options);
  f.channel.onmessage?.({ data: JSON.stringify({ type: "error", error: { message: "Quota exceeded" } }) });
  assert.equal(f.stopped, 1); assert.equal(f.errors[0], "Quota exceeded");
  assert.equal(f.states.at(-1), "idle");
});

test("disconnecting a peer releases the microphone without silently reconnecting", async (t) => {
  const f = fixture(t);
  await f.session.start(options);
  f.peer.connectionState = "disconnected";
  f.peer.onconnectionstatechange?.();
  assert.equal(f.stopped, 1); assert.equal(f.peerClosed, true);
  assert.match(f.errors[0], /connection ended/);
});

test("cancelling an in-flight SDP exchange ignores a late answer", async (t) => {
  const f = fixture(t);
  const answer = deferred<string>();
  const requested = deferred<void>();
  createAnswer.mockImplementation(async () => { requested.resolve(); return answer.promise; });
  const starting = f.session.start(options);
  await requested.promise;
  f.session.stop();
  answer.resolve("late-answer");
  await starting;
  assert.equal(f.stopped, 1); assert.equal(f.peerClosed, true);
  assert.ok(!f.states.includes("connected"));
});

test("OpenAI Live returns file tool results and continues speaking once per completed response", async t => {
  let executions = 0;
  const f = fixture(t, undefined, async call => { executions++; assert.equal(call.name, "read_current_file"); return { source: "notes.md", content: "The launch is Friday" }; });
  await f.session.start({ ...options, fileAccess: true });
  const event = { type: "response.done", response: { status: "completed", output: [{ type: "function_call", call_id: "read-1", name: "read_current_file", arguments: "{}" }] } };
  f.channel.onmessage?.({ data: JSON.stringify(event) }); f.channel.onmessage?.({ data: JSON.stringify(event) });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(executions, 1);
  assert.deepEqual(f.sent, [{ type: "conversation.item.create", item: { type: "function_call_output", call_id: "read-1", output: JSON.stringify({ source: "notes.md", content: "The launch is Friday" }) } }, { type: "response.create" }]);
});

test("OpenAI Live rejects write tools and ignores late file results after stopping", async t => {
  const result = deferred<unknown>(); let signal: AbortSignal | undefined;
  const f = fixture(t, undefined, async (_call, currentSignal) => { signal = currentSignal; return result.promise; });
  await f.session.start({ ...options, fileAccess: true });
  const emit = (call_id: string, name: string) => f.channel.onmessage?.({ data: JSON.stringify({ type: "response.done", response: { status: "completed", output: [{ type: "function_call", call_id, name, arguments: "{}" }] } }) });
  emit("write", "create_note"); await new Promise(resolve => setImmediate(resolve));
  assert.match(JSON.stringify(f.sent), /unavailable/); assert.equal(signal, undefined);
  f.sent.length = 0; emit("read", "read_current_file"); await new Promise(resolve => setImmediate(resolve));
  f.session.stop(); result.resolve({ content: "late private text" }); await new Promise(resolve => setImmediate(resolve));
  assert.equal(signal?.aborted, true); assert.deepEqual(f.sent, []);
});

test("OpenAI waits for an overlapping voice response to finish before following up on file results", async t => {
  const result = deferred<unknown>();
  const f = fixture(t, undefined, async () => result.promise);
  await f.session.start({ ...options, fileAccess: true });
  f.channel.onmessage?.({ data: JSON.stringify({ type: "response.done", response: { status: "completed", output: [{ type: "function_call", call_id: "file-1", name: "read_current_file", arguments: "{}" }] } }) });
  await new Promise(resolve => setImmediate(resolve));
  f.channel.onmessage?.({ data: JSON.stringify({ type: "response.created" }) });
  result.resolve({ content: "Friday" }); await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.sent.length, 1); assert.equal((f.sent[0] as { type: string }).type, "conversation.item.create");
  f.channel.onmessage?.({ data: JSON.stringify({ type: "response.done", response: { status: "completed", output: [] } }) });
  assert.deepEqual(f.sent.at(-1), { type: "response.create" });
});

const duplex = { ...options, model: "gpt-live-1.2" };
function emit(f: ReturnType<typeof fixture>, event: unknown) {
  f.channel.onmessage?.({ data: JSON.stringify(event) });
}

test("GPT-Live waits for session.started, orders overlapping speech and drains session.closed after stop", async t => {
  assert.deepEqual(LIVE_MODELS, ["gpt-realtime-2.1", "gpt-realtime-2.1-mini", "gpt-live-1.2"]);
  const f = fixture(t);
  await f.session.start(duplex);
  assert.equal(createAnswer.mock.calls.at(-1)?.[1], "gathered");
  assert.equal(f.states.at(-1), "connecting");
  emit(f, { type: "session.started" });
  assert.equal(f.states.at(-1), "connected");
  emit(f, { type: "session.output_transcript.delta", start_ms: 500, end_ms: 700, delta: "はい" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 0, end_ms: 300, delta: "Hey" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 300, end_ms: 600, delta: " there" });
  emit(f, { type: "session.output_transcript.delta", start_ms: 3400, end_ms: 3900, delta: "次は？" });
  assert.deepEqual(f.transcript.map(item => item.text), ["Hey there", "はい", "次は？"]);
  f.session.stop();
  assert.equal(f.stopped, 1);
  assert.equal(f.peerClosed, false);
  assert.deepEqual(f.sent, [{ type: "session.close" }]);
  emit(f, { type: "session.closed" });
  assert.equal(f.peerClosed, true);
  assert.deepEqual(f.errors, []);
});

test("GPT-Live linked chat routes fresh caller speech directly to run_agent once and ignores nested function calls", async t => {
  vi.useFakeTimers();
  t.onTestFinished(() => vi.useRealTimers());
  const execute = vi.fn(async (_call: unknown) => ({ result: "金曜です" }));
  const f = fixture(t, undefined, execute);
  await f.session.start({ ...duplex, linkChat: true });
  emit(f, { type: "session.started" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 0, end_ms: 200, delta: "古い発話" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 5000, end_ms: 5200, delta: "会議は" });
  emit(f, { type: "session.output_transcript.delta", start_ms: 5100, end_ms: 5300, delta: "ええ" });
  const delegation = { type: "session.delegation.created", delegation: { id: "chat1", target: "client" }, offset_ms: 5800 };
  emit(f, delegation); emit(f, delegation);
  emit(f, { type: "session.input_transcript.delta", start_ms: 5300, end_ms: 5700, delta: "いつ？" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 6100, end_ms: 6400, delta: "別の依頼" });
  emitFunction(f, "run_agent");
  await vi.advanceTimersByTimeAsync(600);
  assert.equal(execute.mock.calls.length, 1);
  assert.deepEqual(execute.mock.calls[0][0], { id: "chat1", name: "run_agent", args: { prompt: "会議はいつ？" } });
  assert.deepEqual(f.sent, [{ type: "session.commentary.append", delegation_id: "chat1", content: "金曜です" }]);
  emit(f, { ...delegation, delegation: { id: "chat2", target: "client" }, offset_ms: 6000 });
  await vi.advanceTimersByTimeAsync(600);
  assert.equal(execute.mock.calls.length, 1);
  f.session.stop(); emit(f, { type: "session.closed" });
});

test("GPT-Live stop cancels delegated chat and suppresses late replies", async t => {
  vi.useFakeTimers();
  t.onTestFinished(() => vi.useRealTimers());
  let signal: AbortSignal | undefined;
  const reply = deferred<unknown>();
  const f = fixture(t, undefined, async (_, current) => { signal = current; return reply.promise; });
  await f.session.start({ ...duplex, linkChat: true });
  emit(f, { type: "session.started" });
  emit(f, { type: "session.input_transcript.delta", start_ms: 0, end_ms: 200, delta: "調べて" });
  emit(f, { type: "session.delegation.created", delegation: { id: "chat", target: "client" }, offset_ms: 300 });
  await vi.advanceTimersByTimeAsync(600);
  f.session.stop();
  assert.equal(signal?.aborted, true);
  reply.resolve({ result: "private" });
  await vi.advanceTimersByTimeAsync(5500);
  assert.equal(f.peerClosed, true);
  assert.deepEqual(f.sent, [{ type: "session.close" }]);
});

function emitFunction(f: ReturnType<typeof fixture>, name: string, status = "completed") {
  const nested = (event: unknown) => emit(f, { type: "response.event", delegation_id: "task", event });
  nested({ type: "response.created", response: { id: "r" } });
  const item = { type: "function_call", call_id: name, name, arguments: "{}" };
  nested({ type: "response.output_item.done", item });
  nested({ type: "response.output_item.done", item });
  nested({ type: "response." + status, response: { id: "r", output: [] } });
}

test("GPT-Live standalone tools honor permissions, cancellation, and the Responses continuation protocol", async t => {
  const execute = vi.fn(async () => ({ content: "Friday" }));
  const f = fixture(t, undefined, execute);
  await f.session.start({ ...duplex, fileAccess: true });
  emit(f, { type: "session.started" });
  emitFunction(f, "read_note", "cancelled");
  emitFunction(f, "read_current_file");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(execute.mock.calls.length, 1);
  assert.deepEqual(f.sent, [
    { type: "response.item.create", item: { type: "function_call_output", call_id: "read_current_file", output: '{"content":"Friday"}' } },
    { type: "response.create" },
  ]);
  emitFunction(f, "create_note");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(execute.mock.calls.length, 1);
  assert.match(JSON.stringify(f.sent), /unavailable/);
  f.session.stop(); emit(f, { type: "session.closed" });
});

test("GPT-Live serializes chat requests and bounds spoken excerpts at UTF-8 boundaries", async t => {
  vi.useFakeTimers();
  t.onTestFinished(() => vi.useRealTimers());
  const reply = deferred<unknown>();
  const execute = vi.fn(async () => reply.promise);
  const f = fixture(t, undefined, execute);
  await f.session.start({ ...duplex, linkChat: true });
  emit(f, { type: "session.started" });
  const ask = (id: string, start: number) => {
    emit(f, { type: "session.input_transcript.delta", start_ms: start, end_ms: start + 200, delta: "要約して" });
    emit(f, { type: "session.delegation.created", delegation: { id, target: "client" }, offset_ms: start + 300 });
  };
  ask("first", 0);
  await vi.advanceTimersByTimeAsync(600);
  ask("second", 800);
  await vi.advanceTimersByTimeAsync(600);
  assert.equal(execute.mock.calls.length, 1);
  reply.resolve({ result: "朝".repeat(1200) });
  await vi.advanceTimersByTimeAsync(1);
  const spoken = f.sent.at(-1) as { content: string; delegation_id: string };
  assert.equal(spoken.delegation_id, "first");
  assert.ok(new TextEncoder().encode(spoken.content).length <= 500);
  assert.ok(!spoken.content.includes("�"));
  assert.match(spoken.content, /full reply/);
  ask("third", 1800);
  f.session.stop();
  await vi.advanceTimersByTimeAsync(600);
  assert.equal(execute.mock.calls.length, 1);
  emit(f, { type: "session.closed" });
});
