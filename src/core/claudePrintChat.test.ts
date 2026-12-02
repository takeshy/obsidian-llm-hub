import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersistentCliSession } from "./cliProvider";

function setup(customPath = "/custom/claude") {
  const proc = Object.assign(new EventEmitter(), {
    stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(),
    kill: vi.fn(), pid: 12345,
  });
  const spawn = vi.fn((_command: string, _args: string[], _options: import("child_process").SpawnOptions) => proc);
  const execFile = vi.fn((_command, _args, _options, done) => done(null));
  vi.stubGlobal("require", (name: string) => {
    if (name === "fs") return { ...fs, existsSync: (file: string) => file === customPath };
    if (name === "os") return os;
    if (name === "path") return path;
    if (name === "child_process") return { spawn, execFile };
    throw new Error(name);
  });
  const session = new PersistentCliSession("claude-cli", "/vault", customPath);
  session.start();
  const events = (...items: unknown[]) =>
    proc.stdout.write(items.map(x => JSON.stringify(x)).join("\n") + "\n");
  return { session, proc, spawn, execFile, events };
}

describe("Claude print chat", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("sends chat history to the configured CLI and displays partial and final text once", async () => {
    const { session, proc, spawn, events } = setup();
    const content = "Explain in two lines\n& keep this literal";
    const history = [
      { role: "assistant" as const, content: "earlier reply", timestamp: 1 },
      { role: "user" as const, content, timestamp: 2 },
    ];
    const stream = session.sendMessage(content, history, "Help with notes.");
    const first = stream.next();
    expect(spawn).toHaveBeenCalledWith("/custom/claude", expect.arrayContaining([
      "-p", "--input-format", "stream-json", "--include-partial-messages",
      "--no-session-persistence", "--permission-mode", "dontAsk", "--system-prompt", "Help with notes.",
    ]), expect.objectContaining({ cwd: "/vault", shell: false }));
    const input = JSON.parse(String(proc.stdin.read())) as { message: { content: string } };
    expect(input.message.content).toContain("earlier reply");
    expect(input.message.content).toContain(content);
    events({ type: "stream_event", event: { type: "content_block_delta", delta: { type: "text_delta", text: "Hello" } } });
    expect((await first).value).toEqual({ type: "text", content: "Hello" });
    events(
      { type: "assistant", message: { content: [{ type: "text", text: "Hello" }] } },
      { type: "assistant", message: { content: [{ type: "text", text: " world" }] } },
      { type: "result", subtype: "success", session_id: "abc", result: "Hello world" },
    );
    const rest = [];
    for await (const chunk of stream) rest.push(chunk);
    expect(rest).toEqual([{ type: "text", content: " world" }, { type: "done" }]);
    session.terminate();
  });

  it("answers a permission request on the same pipe, and reuses the in-memory process for a follow-up", async () => {
    const { session, proc, spawn, events } = setup();
    for (const text of ["Question", "Skill output"]) {
      const stream = session.sendMessage(text, [], "");
      const pending = stream.next();
      proc.stdin.read();
      events({ type: "control_request", request_id: "approval", request: { subtype: "can_use_tool", tool_name: "Read" } });
      expect(JSON.parse(String(proc.stdin.read()))).toMatchObject({
        type: "control_response",
        response: { request_id: "approval", subtype: "success", response: { behavior: "deny" } },
      });
      events({ type: "result", subtype: "success", session_id: "transient" });
      expect((await pending).value).toEqual({ type: "done" });
      await stream.return(undefined);
    }
    expect(spawn).toHaveBeenCalledTimes(1);
    expect(session.currentSessionId).toBeNull();
    session.terminate();
    expect(proc.stdin.writableEnded).toBe(true);
  });

  it.each([false, true])("preserves system instructions and cleans up the prompt file (Windows wrapper: %s)", async wrapper => {
    if (wrapper) vi.spyOn(process, "platform", "get").mockReturnValue("win32");
    const file = wrapper ? "C:\\Program Files\\Claude%Example%\\claude.cmd" : "/custom/claude";
    const { session, proc, spawn, execFile } = setup(file);
    const prompt = "長い指示&%".repeat(wrapper ? 2 : 5000);
    const pending = session.sendMessage("hello", [], prompt).next();
    const [command, argv, options] = spawn.mock.calls[0];
    const promptFile = wrapper ? String(options.env?.LLM_HUB_CLAUDE_PROMPT_FILE) : argv[argv.indexOf("--system-prompt-file") + 1];
    try {
      expect(fs.readFileSync(promptFile, "utf8")).toBe(prompt);
      expect(argv.join(" ")).not.toContain(prompt);
      expect(JSON.parse(String(proc.stdin.read()))).toMatchObject({ message: { content: "hello" } });
      if (wrapper) {
        expect(command).toMatch(/cmd\.exe$/i);
        expect(options.env?.LLM_HUB_CLAUDE_COMMAND).toBe(file);
        expect(argv.join(" ")).toContain('--system-prompt-file "%LLM_HUB_CLAUDE_PROMPT_FILE%"');
      }
      session.terminate();
      if (wrapper) {
        expect(execFile).toHaveBeenCalledWith(expect.stringMatching(/taskkill\.exe$/i),
          ["/pid", "12345", "/t", "/f"], expect.objectContaining({ windowsHide: true }), expect.any(Function));
      }
      expect(proc.stdin.writableEnded).toBe(true);
      await expect(pending).rejects.toThrow();
    } finally {
      proc.emit("close", 0);
    }
    expect(fs.existsSync(promptFile)).toBe(false);
  });

  it("replays attached documents and sends the current image and UTF-8 text on stdin", async () => {
    const { session, proc, events } = setup();
    const stream = session.sendMessage("compare", [
      { role: "user", content: "previous", timestamp: 1, attachments: [
        { type: "pdf", name: "notes.pdf", mimeType: "application/pdf", data: "cGRm" },
      ] },
      { role: "user", content: "compare", timestamp: 2, attachments: [
        { type: "image", name: "photo.png", mimeType: "image/png", data: "cG5n" },
        { type: "text", name: "note.md", mimeType: "text/markdown", data: "5pel5pys6Kqe" },
      ] },
    ], "");
    const pending = stream.next();
    const input = JSON.parse(String(proc.stdin.read())) as { message: { content: unknown[] } };
    expect(input.message.content).toEqual(expect.arrayContaining([
      { type: "document", source: { type: "base64", media_type: "application/pdf", data: "cGRm" } },
      { type: "image", source: { type: "base64", media_type: "image/png", data: "cG5n" } },
      { type: "text", text: "note.md\n日本語" },
    ]));
    events({ type: "result", subtype: "success" });
    expect((await pending).value).toEqual({ type: "done" });
    await stream.return(undefined);
    session.terminate();
  });

  it("surfaces a failed result and CLI startup diagnostics", async () => {
    const { session, proc, events } = setup();
    const stream = session.sendMessage("hello", [], "");
    const first = stream.next();
    events({ type: "result", subtype: "error_during_execution", is_error: true, errors: ["Login required"] });
    expect((await first).value).toEqual({ type: "error", error: "Login required" });
    session.terminate();

    const next = setup();
    const pending = next.session.sendMessage("hello", [], "").next();
    next.proc.stderr.write("CLI could not start");
    next.proc.emit("close", 1);
    await expect(pending).rejects.toThrow("CLI could not start");
    expect(proc.kill).toHaveBeenCalled();
  });

  it("stops the process while it is waiting for a response", async () => {
    const { session, proc } = setup();
    const controller = new AbortController();
    const pending = session.sendMessage("hello", [], "", controller.signal).next();
    controller.abort();
    await expect(pending).rejects.toThrow("CLI session aborted");
    expect(proc.kill).toHaveBeenCalledWith("SIGTERM");
  });
});
