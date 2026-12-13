import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as readline from "node:readline";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AntigravityCliProvider, PersistentCliSession, verifyCli } from "./cliProvider";
import { prepareCliChatHistory } from "../ui/components/chat/chatUtils";
import type { Message } from "../types";

const id = "055a398f-db14-4c5f-abbb-1bf03f8120a7";
const history: Message[] = [
  { role: "user", content: "previous", timestamp: 1, attachments: [
    { type: "pdf", name: "../../outside.pdf", mimeType: "application/pdf", data: "Ynl0ZXM=" },
  ] },
  { role: "user", content: "explain & %literal%", timestamp: 2, attachments: [
    { type: "text", name: "note.md", mimeType: "text/markdown", data: "5pel5pys6Kqe" },
  ] },
];

const nativeCommand = process.platform === "win32" ? "C:\\custom\\agy.exe" : "/custom/agy";

function setup(wrapper = false) {
  if (wrapper) vi.spyOn(process, "platform", "get").mockReturnValue("win32");
  const command = wrapper ? "C:\\Program Files\\agy.cmd" : nativeCommand;
  const proc = Object.assign(new EventEmitter(), {
    stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(), kill: vi.fn(), pid: 1234,
  });
  const spawn = vi.fn((_cmd: string, _args: string[], _opts: import("child_process").SpawnOptions) => proc);
  vi.stubGlobal("require", (name: string) => ({
    fs: { ...fs, existsSync: (file: string) => file === command }, os, path, readline,
    child_process: { spawn },
  }[name]));
  function finish(...events: unknown[]) {
    proc.stdout.end(events.map(x => JSON.stringify(x)).join("\n"));
    proc.emit("close", 0);
  }
  return { command, provider: new AntigravityCliProvider(command), proc, spawn, finish };
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Antigravity chat", () => {
  it("resumes its transcript only while it answered the last turn", () => {
    const user = (content: string): Message => ({ role: "user", content, timestamp: 1 });
    const reply = (model?: Message["model"]): Message => ({ role: "assistant", content: "ok", timestamp: 1, model });
    const resumes = (earlier: Message[], routed = false) =>
      prepareCliChatHistory("antigravity-cli", earlier, user("now"), 10, false, routed).continuesTranscript;
    expect(resumes([user("a"), reply("antigravity-cli")])).toBe(true);
    // Another provider answered, or the turn failed and was saved without a model.
    expect(resumes([user("a"), reply("antigravity-cli"), user("b"), reply("gemini-2.5-flash" as Message["model"])])).toBe(false);
    expect(resumes([user("a"), reply("antigravity-cli"), user("b"), reply()])).toBe(false);
    expect(resumes([user("a"), reply("antigravity-cli")], true)).toBe(false);
    expect(prepareCliChatHistory("claude-cli", [user("a"), reply("claude-cli")], user("now"), 10, false, false).continuesTranscript).toBe(false);
  });

  it.each([
    [0, false, false],
    [1, true, false],
    [1, false, true],
  ] as const)("honors a history limit of %i (grounded: %s) on the wire", async (limit, grounded, includesHistory) => {
    const turn = prepareCliChatHistory("antigravity-cli", history.slice(0, 1), history[1], limit, grounded, false);
    // No earlier Antigravity reply: nothing to resume, so the history goes on the wire.
    expect(turn.freshSession).toBe(false);
    expect(turn.continuesTranscript).toBe(false);
    expect(turn.omittedGroundedHistory).toBe(grounded);
    const { provider, proc, spawn, finish } = setup();
    const stream = provider.chatStream(turn.messages, "", "/vault");
    const pending = stream.next();
    const input = JSON.parse(String(proc.stdin.read())).message.content;
    expect(input.includes("previous")).toBe(includesHistory);
    expect(input).toContain("日本語");
    const args = spawn.mock.calls[0][1];
    expect(args.includes("--add-dir")).toBe(includesHistory);
    expect(args).not.toContain("--conversation");
    finish({ event: "result", result: { status: "SUCCESS", response: "OK" } });
    await pending;
    await stream.return(undefined);
  });

  it.each([false, true])("replays the supplied history and attachments for legacy sessions (wrapper %s)", async wrapper => {
    const { provider, proc, spawn, finish } = setup(wrapper);
    const stream = provider.chatStream(history, "test system", "/vault", undefined, "__continue__");
    const next = stream.next();
    const [, args, options] = spawn.mock.calls[0];
    const directory = wrapper ? String(options.env?.LLM_HUB_AGY_ATTACHMENTS) : args[args.indexOf("--add-dir") + 1];
    expect(options.shell).toBe(false);
    expect(args.join(" ")).not.toMatch(/--continue|--conversation|%literal%/);
    const file = path.join(directory, "0-0.pdf");
    expect(fs.readFileSync(file, "utf8")).toBe("bytes");
    const prompt = JSON.parse(String(proc.stdin.read())).message.content;
    for (const value of ["test system", "previous", JSON.stringify(file), "../../outside.pdf", "%literal%", "日本語"]) expect(prompt).toContain(value);
    const step = (index: number, text: string) => ({
      event: "step_update", step_update: { step_index: index, step_type: "agent_response", text_delta: text },
    });
    finish(step(2, "First"), { event: "step_update", step_update: { step_type: "tool", text_delta: "noise" } },
      step(4, "Sec"), { event: "result", result: { status: "SUCCESS", response: "Second", conversation_id: id } });
    const chunks = [(await next).value];
    for await (const chunk of stream) chunks.push(chunk);
    expect(chunks).toEqual([{ type: "text", content: "First" }, { type: "text", content: "\n\nSec" },
      { type: "text", content: "ond" }, { type: "session_id", sessionId: id }, { type: "done" }]);
    expect(fs.existsSync(directory)).toBe(false);
  });

  it("resumes only the requested conversation and reports a failed result even on exit zero", async () => {
    const { provider, proc, spawn, finish } = setup();
    const stream = provider.chatStream(history, "old system", "/vault", undefined, id);
    const pending = stream.next();
    const args = spawn.mock.calls[0][1];
    expect(args[args.indexOf("--conversation") + 1]).toBe(id);
    const prompt = JSON.parse(String(proc.stdin.read())).message.content;
    // The transcript holds the earlier turns; this turn's instructions are sent again.
    expect(prompt).not.toMatch(/User: previous/);
    expect(prompt).toContain("System: old system");
    expect(prompt).toContain("日本語");
    finish({ event: "result", result: { status: "ERROR", error: "provider quota" } });
    expect((await pending).value).toEqual({ type: "error", error: "provider quota" });
    await stream.return(undefined);
  });

  it("ignores non-JSON output lines", async () => {
    const { provider, proc, finish } = setup();
    const stream = provider.chatStream(history, "", "/vault");
    const pending = stream.next();
    proc.stdout.write("warning: update available\n");
    finish({ event: "result", result: { status: "SUCCESS", response: "OK" } });
    expect((await pending).value).toEqual({ type: "text", content: "OK" });
    await stream.return(undefined);
  });

  it("applies the attachment budget only to older messages", async () => {
    const { provider, proc, finish } = setup();
    const large = { type: "pdf" as const, name: "large.pdf", mimeType: "application/pdf", data: "YWFh".repeat(4_194_305) };
    const stream = provider.chatStream(history.map(message => ({ ...message, attachments: [large] })), "", "/vault");
    const pending = stream.next();
    const prompt = JSON.parse(String(proc.stdin.read())).message.content;
    expect(prompt).toContain("Earlier attachment omitted (size limit): large.pdf");
    expect(prompt).toContain("1-0.pdf");
    finish({ event: "result", result: { status: "SUCCESS", response: "OK" } });
    expect((await pending).value).toEqual({ type: "text", content: "OK" });
    await stream.return(undefined);
  });

  it("also stops an active workflow request when the owner terminates the session", async () => {
    const { proc, finish } = setup();
    const session = new PersistentCliSession("antigravity-cli", "/vault", nativeCommand);
    session.start();
    const pending = session.sendMessage("hello", history, "").next();
    session.terminate();
    expect(proc.kill).toHaveBeenCalledOnce();
    finish();
    await expect(pending).rejects.toThrow("aborted");
  });

  it("terminates the request and cleans up attachment copies on cancellation", async () => {
    const { provider, proc, spawn, finish } = setup();
    const abort = new AbortController();
    const stream = provider.chatStream(history, "", "/vault", abort.signal);
    const pending = stream.next();
    const args = spawn.mock.calls[0][1];
    const directory = args[args.indexOf("--add-dir") + 1];
    abort.abort();
    expect(proc.kill).toHaveBeenCalledOnce();
    finish();
    await expect(pending).rejects.toThrow("aborted");
    expect(fs.existsSync(directory)).toBe(false);
  });

  it("finishes at the result event when a descendant keeps stdout open", async () => {
    const { provider, proc } = setup();
    const stream = provider.chatStream([{ role: "user", content: "hi", timestamp: 1 }], "", "/vault");
    const pending = (async () => { const chunks = []; for await (const chunk of stream) chunks.push(chunk); return chunks; })();
    await new Promise(resolve => setTimeout(resolve, 0));
    // agy writes its result and exits, but stdout never ends and "close" never fires.
    proc.stdout.write(JSON.stringify({ event: "result", result: { status: "SUCCESS", response: "OK" } }) + "\n");
    await new Promise(resolve => setTimeout(resolve, 0));
    proc.emit("exit", 0);
    const chunks = await pending;
    expect(chunks).toEqual([{ type: "text", content: "OK" }, { type: "done" }]);
    expect(proc.kill).not.toHaveBeenCalled();
  });

  it("stops reading on abort when a descendant keeps stdout open", async () => {
    const { provider, proc } = setup();
    const controller = new AbortController();
    proc.kill.mockImplementation(() => proc.emit("exit", null));
    const stream = provider.chatStream([{ role: "user", content: "hi", timestamp: 1 }], "", "/vault", controller.signal);
    const pending = stream.next();
    await new Promise(resolve => setTimeout(resolve, 0));
    controller.abort();
    await expect(pending).rejects.toThrow("aborted");
    expect(proc.kill).toHaveBeenCalled();
  });
});

describe("Antigravity verification on Windows", () => {
  it.each(["stdout", "stderr"] as const)("identifies an old CLI from help on %s before attempting login", async output => {
    const { command, proc, spawn, finish } = setup(true);
    const result = verifyCli(command);
    const [executable, args, options] = spawn.mock.calls[0];
    expect(executable).toMatch(/cmd\.exe$/i);
    expect(args.join(" ")).toContain('"%LLM_HUB_AGY_COMMAND%" --help');
    expect(options.env?.LLM_HUB_AGY_COMMAND).toBe(command);
    proc[output].write("Usage of agy.exe:\r\n  --continue\r\n  --print\r\n");
    finish();
    await expect(result).resolves.toEqual({ success: false, stage: "protocol" });
    expect(spawn).toHaveBeenCalledTimes(1);
  });

  it("requires a successful chat result after finding the current protocol", async () => {
    const { command, proc, finish } = setup(true);
    const result = verifyCli(command);
    proc.stderr.write("Usage: --input-format --output-format --disable-slash-commands");
    // Verification starts the login probe after this process closes.
    proc.emit("close", 0);
    const chat = setup(true);
    await Promise.resolve();
    expect(chat.spawn.mock.calls[0][1].join(" ")).toContain("--input-format stream-json");
    chat.finish({ event: "result", result: { status: "SUCCESS", response: "OK" } });
    await expect(result).resolves.toEqual({ success: true, stage: "login" });
    finish();
  });
});
