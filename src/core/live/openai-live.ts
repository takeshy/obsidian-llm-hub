// Ported from KiokuFlow; provider transports run locally in Obsidian.
import { createOpenAILiveAnswer } from "./live-connection";
import { liveMicrophoneConstraints, openLiveMicrophone, setLiveAudioOutput } from "./live-audio";
import { closeGptLive, gatheredOffer, GPT_LIVE, GptLiveChat, GptLiveTranscript, needsGptLiveBackend } from "./gpt-live";
export const LIVE_MODELS = ["gpt-realtime-2.1", "gpt-realtime-2.1-mini", GPT_LIVE] as const;
export const LIVE_VOICES = ["marin", "cedar", "alloy", "ash", "ballad", "coral", "echo", "sage", "shimmer", "verse"] as const;
import type { LiveConnectionConfig, LiveCallbacks, LiveOptions, LiveTranscript } from "./live-session";
import { LiveToolDispatcher } from "./live-tool-definitions";
export type { LiveState, LiveTranscript } from "./live-session";

interface FunctionCall { type: "function_call"; call_id: string; name: string; arguments: string }
interface LiveEvent {
  type: string; item_id?: string; delta?: string; transcript?: string;
  start_ms?: number; end_ms?: number; delegation_id?: string; event?: LiveEvent;
  delegation?: { id?: string; target?: string }; offset_ms?: number;
  item?: FunctionCall; error?: { message?: string };
  response?: {
    id?: string; status?: string; error?: { message?: string };
    status_details?: { error?: { message?: string } }; output?: FunctionCall[];
  };
}

/** Owns every resource in one call, including cancellation during mic permission/SDP negotiation. */
export class OpenAILiveSession {
  private peer: RTCPeerConnection | null = null;
  private stream: MediaStream | null = null;
  private channel: RTCDataChannel | null = null;
  private abort: AbortController | null = null;
  private timeout: number | null = null;
  private generation = 0;
  private active = false;
  private transcripts = new Map<string, LiveTranscript>();
  private tools: LiveToolDispatcher | null = null;
  private handledTools = new Set<string>();
  private gptTranscript: GptLiveTranscript | null = null;
  private gptStarted = false;
  private gptChat: GptLiveChat | null = null;
  private gptBackend = false;
  private delegations = new Map<string, { responseId: string; calls: FunctionCall[] }>();
  private responseActive = false;
  private pendingToolBatches = 0;
  private needsToolResponse = false;
  constructor(private callbacks: LiveCallbacks, private connection: LiveConnectionConfig) {}

  stop() {
    this.generation++;
    this.active = false;
    this.tools?.cancel(); this.tools = null;
    this.responseActive = false; this.pendingToolBatches = 0; this.needsToolResponse = false;
    if (this.timeout) window.clearTimeout(this.timeout);
    this.timeout = null;
    this.abort?.abort(); this.abort = null;
    const peer = this.peer, channel = this.channel;
    this.peer = null; this.channel = null;
    if (peer) { peer.onconnectionstatechange = null; peer.ontrack = null; }
    if (channel) { channel.onclose = channel.onerror = channel.onmessage = channel.onopen = null; }
    if (this.gptStarted && peer && channel?.readyState === "open") closeGptLive(peer, channel);
    else { channel?.close(); peer?.close(); }
    this.gptStarted = false; this.gptTranscript = null; this.gptChat = null; this.gptBackend = false; this.delegations.clear();
    this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null;
    this.callbacks.audio.pause();
    this.callbacks.audio.srcObject = null;
    this.callbacks.onState("idle");
  }

  mute(muted: boolean) { this.stream?.getAudioTracks().forEach((track) => { track.enabled = !muted; }); }

  private fail(message: string) { this.stop(); this.callbacks.onError(message); }

  private continueAfterTools() {
    if (!this.needsToolResponse || this.responseActive || this.pendingToolBatches || !this.channel) return;
    this.needsToolResponse = false; this.responseActive = true;
    this.channel.send(JSON.stringify({ type: "response.create" }));
  }

  private connected() {
    if (this.timeout) window.clearTimeout(this.timeout);
    this.timeout = null;
    this.callbacks.onState("connected");
  }

  private runTools(output: FunctionCall[]) {
    const tools = this.tools, channel = this.channel, generation = this.generation;
    if (!tools || !channel) return;
    const calls = output.filter(call => {
      if (call.type !== "function_call" || !call.call_id || this.handledTools.has(call.call_id)) return false;
      this.handledTools.add(call.call_id);
      return true;
    });
    if (!calls.length) return;
    this.pendingToolBatches++;
    void Promise.all(calls.map(async call => {
      let args: Record<string, unknown>;
      try { args = JSON.parse(call.arguments || "{}") as Record<string, unknown>; }
      catch { return { id: call.call_id, result: { error: "Invalid JSON tool arguments." } }; }
      return { id: call.call_id, result: await tools.run({ id: call.call_id, name: call.name, args }) };
    })).then(results => {
      if (!this.active || generation !== this.generation) return;
      const type = this.gptTranscript ? "response.item.create" : "conversation.item.create";
      for (const { id, result } of results) {
        channel.send(JSON.stringify({ type, item: { type: "function_call_output", call_id: id, output: JSON.stringify(result) } }));
      }
      this.pendingToolBatches--;
      if (this.gptTranscript) {
        // Responses delegation queues the continuation itself.
        channel.send(JSON.stringify({ type: "response.create" }));
      } else {
        this.needsToolResponse = true;
        this.continueAfterTools();
      }
    }).catch(() => { if (this.active && generation === this.generation) this.fail("Could not return tool results to Live."); });
  }

  private receiveGptLive(event: LiveEvent, transcript: GptLiveTranscript) {
    if (event.type === "session.closed") {
      this.gptStarted = false;
      this.fail("GPT-Live session ended.");
      return;
    }
    if (event.type === "session.started") {
      this.gptStarted = true;
      this.connected();
      return;
    }
    if (!this.gptStarted) return;
    const user = event.type === "session.input_transcript.delta";
    if (user || event.type === "session.output_transcript.delta") {
      if (event.delta && typeof event.start_ms === "number" && typeof event.end_ms === "number") {
        this.callbacks.onTranscript(transcript.append(user ? "user" : "assistant", event.delta, event.start_ms, event.end_ms));
      }
      return;
    }
    if (event.type === "session.delegation.created" && event.delegation?.target === "client" && event.delegation.id) {
      if (this.gptChat && typeof event.offset_ms === "number") this.gptChat.delegate(event.delegation.id, event.offset_ms);
      else this.channel?.send(JSON.stringify({ type: "session.commentary.append", delegation_id: event.delegation.id, content: "No chat task was started. The backend is unavailable." }));
      return;
    }
    if (!this.gptBackend || event.type !== "response.event" || !event.event || !event.delegation_id) return;
    // Forwarded response.completed has an empty output. Collect individual items
    // and dispatch only after the matching response has completed successfully.
    const id = event.delegation_id, nested = event.event;
    const batch = this.delegations.get(id);
    if (nested.type === "response.created" && nested.response?.id) {
      this.delegations.set(id, { responseId: nested.response.id, calls: [] });
    } else if (nested.type === "response.output_item.done" && nested.item?.type === "function_call") {
      batch?.calls.push(nested.item);
    } else if (nested.type === "response.failed" || nested.type === "error" || nested.type === "response.incomplete") {
      this.fail(nested.response?.error?.message || nested.error?.message || "GPT-Live delegation failed.");
    } else if (batch && nested.response?.id === batch.responseId) {
      if (nested.type === "response.completed") {
        this.delegations.delete(id);
        this.runTools(batch.calls);
      } else if (nested.type === "response.cancelled") this.delegations.delete(id);
    }
  }

  private receive(raw: string) {
    const event = JSON.parse(raw) as LiveEvent;
    if (event.type === "error" || event.type === "conversation.item.input_audio_transcription.failed") {
      this.fail(event.error?.message || "Live conversation failed"); return;
    }
    if (this.gptTranscript) return this.receiveGptLive(event, this.gptTranscript);
    if (event.type === "response.created") this.responseActive = true;
    if (event.type === "response.done") this.responseActive = false;
    if (event.type === "input_audio_buffer.speech_started" && event.item_id) {
      const id = `user:${event.item_id}`;
      this.transcripts.set(id, { id, role: "user", text: "" });
    }
    if (event.type === "response.done" && event.response?.status === "failed") {
      this.fail(event.response.status_details?.error?.message || "Live response failed"); return;
    }
    if (event.type === "response.done" && event.response?.status === "completed") {
      this.runTools(event.response.output || []);
    }
    if (event.type === "response.done") this.continueAfterTools();
    const user = event.type === "conversation.item.input_audio_transcription.delta" || event.type === "conversation.item.input_audio_transcription.completed";
    const assistant = event.type === "response.output_audio_transcript.delta" || event.type === "response.output_audio_transcript.done";
    if ((!user && !assistant) || !event.item_id) return;
    const id = `${user ? "user" : "assistant"}:${event.item_id}`;
    const previous = this.transcripts.get(id);
    this.transcripts.set(id, {
      id, role: user ? "user" : "assistant",
      text: event.transcript ?? ((previous?.text || "") + (event.delta || "")),
    });
    this.callbacks.onTranscript([...this.transcripts.values()]);
  }

  async start(options: LiveOptions) {
    this.stop();
    const generation = this.generation;
    this.active = true;
    const gptLive = options.model === GPT_LIVE;
    if (gptLive) this.gptTranscript = new GptLiveTranscript();
    this.tools = new LiveToolDispatcher(options, this.callbacks.onToolCall); this.handledTools.clear();
    this.transcripts.clear(); this.callbacks.onTranscript([]);
    this.callbacks.onState("connecting");
    this.abort = new AbortController();
    const signal = this.abort.signal;
    const isCurrent = () => this.active && this.generation === generation;
    this.timeout = window.setTimeout(() => { if (isCurrent()) this.fail("Live connection timed out. Please try again."); }, 30_000);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === "undefined") {
        throw new Error("Live requires a browser with microphone access over HTTPS or localhost.");
      }
      const stream = await openLiveMicrophone(liveMicrophoneConstraints(options.inputDeviceId));
      if (!isCurrent()) { stream.getTracks().forEach((track) => track.stop()); return; }
      this.stream = stream;
      await setLiveAudioOutput(this.callbacks.audio, options.outputDeviceId);
      if (!isCurrent()) return;
      const peer = new RTCPeerConnection(); this.peer = peer;
      peer.ontrack = (event) => {
        if (!isCurrent()) return;
        this.callbacks.audio.srcObject = event.streams[0] || new MediaStream([event.track]);
        void this.callbacks.audio.play().catch(() => {
          if (isCurrent()) this.callbacks.onError("Audio playback is blocked. Tap the conversation screen to enable audio.");
        });
      };
      peer.onconnectionstatechange = () => {
        if (!isCurrent()) return;
        if (["failed", "closed", "disconnected"].includes(peer.connectionState)) this.fail("Live connection ended. Start a new conversation to reconnect.");
      };
      stream.getTracks().forEach((track) => peer.addTrack(track, stream));
      const channel = peer.createDataChannel("oai-events"); this.channel = channel;
      if (this.gptTranscript && this.tools) {
        this.gptBackend = needsGptLiveBackend(options);
        if (options.linkChat) this.gptChat = new GptLiveChat(this.gptTranscript, this.tools, channel, signal, message => this.fail(message));
      }
      channel.onopen = () => { if (isCurrent() && !gptLive) this.connected(); };
      channel.onmessage = (event) => {
        if (!isCurrent()) return;
        try { this.receive(String(event.data)); } catch { this.fail("Invalid Live event received"); }
      };
      channel.onclose = () => { if (isCurrent()) this.fail("Live conversation ended."); };
      channel.onerror = () => { if (isCurrent()) this.fail("Live connection error"); };
      const offer = await peer.createOffer();
      if (!isCurrent()) return;
      await peer.setLocalDescription(offer);
      if (!isCurrent()) return;
      const sdp = gptLive ? await gatheredOffer(peer, signal) : offer.sdp;
      if (!isCurrent()) return;
      if (!sdp) throw new Error("Could not create an audio offer.");
      const answer = await createOpenAILiveAnswer(options, sdp, this.connection, signal);
      if (!isCurrent()) return;
      await peer.setRemoteDescription({ type: "answer", sdp: answer });
    } catch (error) {
      if (isCurrent()) this.fail(error instanceof Error ? error.message : String(error));
    }
  }
}
