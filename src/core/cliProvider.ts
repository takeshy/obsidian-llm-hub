/* global process, Buffer -- CLI providers use the desktop Node runtime. */
/**
 * CLI Provider abstraction layer
 * Allows using Antigravity CLI, Claude CLI, or Codex CLI as chat backend
 *
 * Resolution strategy (Windows):
 * 1. If a custom path is configured, dispatch by extension:
 *      .js  → run via `node`  (shell: false)
 *      .exe → run directly    (shell: false)
 *      else → run via shell   (shell: true) — for `.cmd`/`.bat` wrappers
 * 2. Otherwise auto-detect common executable locations (shell: false).
 * 3. Also auto-detect standalone Claude at `%LOCALAPPDATA%\Programs\claude\claude.exe`.
 * 4. Fall back to `shell: true` + command name (`agy`/`claude`/`codex`) so a
 *    `.cmd` wrapper in PATH still works.
 *
 * We prefer `shell: false` whenever possible because `shell: true` on Windows
 * routes arguments through cmd.exe, where metacharacters in user prompts
 * (`&`, `|`, `>`, `^`, `%VAR%`) can cause misbehavior or command injection.
 *
 * Non-Windows always uses `shell: false`; `.js` custom paths run through the
 * resolved `node` binary to sidestep shebang/PATH issues.
 *
 * Note: child_process is dynamically imported to avoid loading on mobile
 */

import { Platform } from "obsidian";
import type { Message, StreamChunk, ChatProvider, CodexReasoningEffort } from "../types";

// Type for ChildProcess (avoid static import)
export type ChildProcessType = import("child_process").ChildProcess;

/** Resolved CLI invocation — command, args, and whether to use a shell */
type ResolvedCommand = { command: string; args: string[]; shell: boolean };

/**
 * Load child_process on desktop only.
 */
export function getChildProcess(): typeof import("child_process") {
  return getNodeModule<typeof import("child_process")>("child_process");
}

export function getNodeModule<T>(id: string): T {
  const loader =
    (window as unknown as { require?: (id: string) => unknown }).require ||
    (window as unknown as { module?: { require?: (id: string) => unknown } }).module?.require;
  if (!loader) {
    throw new Error(`${id} is not available in this environment`);
  }
  return loader(id) as T;
}

/**
 * Check if running on Windows (only evaluated on desktop)
 */
export function isWindows(): boolean {
  if (Platform.isMobile) return false;
  return typeof process !== "undefined" && process.platform === "win32";
}

/**
 * Result of CLI path validation
 */
export type CliPathValidationResult =
  | { valid: true }
  | { valid: false; reason: "invalid_chars" | "file_not_found" };

/**
 * Validate custom CLI path for security
 * - Must not contain shell metacharacters
 * - Must exist as a file
 */
export function validateCliPath(path: string): CliPathValidationResult {
  // Check for shell metacharacters that could be used for injection
  const dangerousChars = /[;&|`$(){}[\]<>!#*?\\'"]/;
  // Allow backslash on Windows for path separators
  if (isWindows()) {
    const dangerousCharsWindows = /[;&|`$(){}[\]<>!#*?'"]/;
    if (dangerousCharsWindows.test(path.replace(/\\/g, ""))) {
      return { valid: false, reason: "invalid_chars" };
    }
  } else if (dangerousChars.test(path)) {
    return { valid: false, reason: "invalid_chars" };
  }

  // Verify file exists
  if (!fileExistsSync(path)) {
    return { valid: false, reason: "file_not_found" };
  }

  return { valid: true };
}

// Internal function for backward compatibility
function validateCustomPath(path: string): boolean {
  return validateCliPath(path).valid;
}

/**
 * Find the node binary path, checking common installation locations
 * including version managers (nodenv, nvm, volta, fnm).
 * Returns the full path to node if found, otherwise "node" as fallback.
 */
export function findNodeBinary(): string {
  if (typeof process === "undefined") return "node";

  const home = process.env?.HOME;
  const candidatePaths: string[] = [];

  if (home) {
    // nodenv
    candidatePaths.push(`${home}/.nodenv/shims/node`);
    // nvm (via NVM_DIR or default location)
    const nvmDir = process.env?.NVM_DIR || `${home}/.nvm`;
    candidatePaths.push(`${nvmDir}/current/bin/node`);
    // volta
    candidatePaths.push(`${home}/.volta/bin/node`);
    // fnm
    candidatePaths.push(`${home}/.fnm/aliases/default/bin/node`);
    // asdf
    candidatePaths.push(`${home}/.asdf/shims/node`);
    // mise (formerly rtx)
    candidatePaths.push(`${home}/.local/share/mise/shims/node`);
    // Standard locations
    candidatePaths.push(`${home}/.local/bin/node`);
  }

  // Homebrew (macOS)
  candidatePaths.push("/opt/homebrew/bin/node");
  // Standard system paths
  candidatePaths.push("/usr/local/bin/node");
  candidatePaths.push("/usr/bin/node");

  for (const path of candidatePaths) {
    if (fileExistsSync(path)) {
      return path;
    }
  }

  return "node";
}

function dirname(path: string): string | undefined {
  const index = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  if (index <= 0) return undefined;
  return path.slice(0, index);
}

function getNonWindowsCliBinCandidates(): string[] {
  if (typeof process === "undefined" || isWindows()) return [];

  const home = process.env?.HOME;
  const candidateDirs: string[] = [];

  if (home) {
    candidateDirs.push(`${home}/.bun/bin`);
    candidateDirs.push(`${home}/.local/bin`);
    candidateDirs.push(`${home}/.npm-global/bin`);
    candidateDirs.push(`${home}/.nodenv/shims`);
    candidateDirs.push(`${home}/.volta/bin`);
    candidateDirs.push(`${home}/.fnm/aliases/default/bin`);
    candidateDirs.push(`${home}/.asdf/shims`);
    candidateDirs.push(`${home}/.local/share/mise/shims`);

    const nvmDir = process.env?.NVM_DIR || `${home}/.nvm`;
    candidateDirs.push(`${nvmDir}/current/bin`);
  }

  candidateDirs.push("/opt/homebrew/bin");
  candidateDirs.push("/usr/local/bin");
  candidateDirs.push("/usr/bin");

  const nodeDir = dirname(findNodeBinary());
  if (nodeDir) {
    candidateDirs.unshift(nodeDir);
  }

  return [...new Set(candidateDirs)];
}

function buildCliEnvironment(): Record<string, string | undefined> | undefined {
  if (typeof process === "undefined") return undefined;

  const env = { ...process.env };
  const pathKey = Object.keys(env).find((key) => key.toLowerCase() === "path") || "PATH";
  const separator = isWindows() ? ";" : ":";
  const existingPath = env[pathKey] || "";
  const existingDirs = new Set(existingPath.split(separator).filter(Boolean));
  const extraDirs = getNonWindowsCliBinCandidates().filter((dir) => fileExistsSync(dir) && !existingDirs.has(dir));

  if (extraDirs.length > 0) {
    env[pathKey] = [...extraDirs, existingPath].filter(Boolean).join(separator);
  }

  return env;
}

/**
 * Dispatch a custom CLI path on Windows by extension.
 * `.js` runs via node, `.exe` runs directly, everything else (e.g. `.cmd`/`.bat`)
 * goes through the shell. Keeps `shell: false` whenever possible.
 */
function resolveWindowsCustomPath(customPath: string, args: string[]): ResolvedCommand {
  const lower = customPath.toLowerCase();
  if (lower.endsWith(".js")) {
    // Preserve backwards compatibility with existing `...\dist\index.js` settings
    return { command: "node", args: [customPath, ...args], shell: false };
  }
  if (lower.endsWith(".exe")) {
    return { command: customPath, args, shell: false };
  }
  // `.cmd` / `.bat` / unknown — must go through cmd.exe
  return { command: customPath, args, shell: true };
}

function resolveNonWindowsCustomPath(customPath: string, args: string[]): ResolvedCommand {
  if (customPath.toLowerCase().endsWith(".js")) {
    const node = findNodeBinary();
    return { command: node, args: [customPath, ...args], shell: false };
  }
  return { command: customPath, args, shell: false };
}

/**
 * Resolve the Antigravity CLI command and arguments.
 *
 * @param args - Command line arguments to pass to the CLI
 * @param customPath - Optional custom path to the CLI script/executable
 */
export function resolveAntigravityCommand(args: string[], customPath?: string): ResolvedCommand {
  // If custom path is specified, validate and use it
  if (customPath && validateCustomPath(customPath)) {
    if (isWindows()) {
      return resolveWindowsCustomPath(customPath, args);
    }
    return resolveNonWindowsCustomPath(customPath, args);
  }

  if (isWindows()) {
    if (typeof process !== "undefined") {
      const localAppdata = process.env?.LOCALAPPDATA;
      if (localAppdata) {
        const exePath = `${localAppdata}\\agy\\bin\\agy.exe`;
        if (fileExistsSync(exePath)) {
          return { command: exePath, args, shell: false };
        }
      }
    }
    // Fallback: rely on PATH via cmd.exe so wrappers still work when the
    // standalone exe is not in the default install location.
    return { command: "agy", args, shell: true };
  }

  // Non-Windows: check common installation paths first (Obsidian may not have full PATH)
  if (typeof process !== "undefined") {
    const home = process.env?.HOME;
    const candidatePaths: string[] = [];

    if (home) {
      // Linux/Mac: ~/.local/bin/agy
      candidatePaths.push(`${home}/.local/bin/agy`);
      // npm/global custom prefixes if users symlink there
      candidatePaths.push(`${home}/.npm-global/bin/agy`);
    }

    // Mac: Homebrew paths
    // Apple Silicon
    candidatePaths.push("/opt/homebrew/bin/agy");
    // Intel Mac
    candidatePaths.push("/usr/local/bin/agy");

    for (const path of candidatePaths) {
      if (fileExistsSync(path)) {
        return { command: path, args, shell: false };
      }
    }
  }

  // Fallback: use agy command directly (must be in PATH)
  return { command: "agy", args, shell: false };
}

/** Run native executables directly and quote Windows wrapper paths consistently for chat and Verify. */
function spawnAntigravity({ command, args, shell }: ResolvedCommand, cwd?: string, attachmentDir?: string) {
  const env = buildCliEnvironment() ?? {};
  delete env.ELECTRON_RUN_AS_NODE;
  if (attachmentDir) {
    if (shell) env.LLM_HUB_AGY_ATTACHMENTS = attachmentDir;
    args.push("--add-dir", shell ? '"%LLM_HUB_AGY_ATTACHMENTS%"' : attachmentDir);
  }
  if (shell) env.LLM_HUB_AGY_COMMAND = command;
  return getChildProcess().spawn(shell ? windowsSystemCommand("cmd.exe") : command,
    shell ? ["/d", "/v:off", "/s", "/c", `""%LLM_HUB_AGY_COMMAND%" ${args.join(" ")}"`] : args, {
      env, cwd: cwd || undefined, shell: false, windowsHide: true, windowsVerbatimArguments: shell,
      stdio: ["pipe", "pipe", "pipe"],
    });
}

/**
 * Check if a file exists (synchronously) - only for desktop
 */
function fileExistsSync(path: string): boolean {
  try {
    const loader =
      (window as unknown as { require?: (id: string) => unknown }).require ||
      (window as unknown as { module?: { require?: (id: string) => unknown } }).module?.require;
    if (!loader) return false;
    const fs = loader("fs") as typeof import("fs");
    return fs.existsSync(path);
  } catch {
    return false;
  }
}

/**
 * Get candidate Windows npm global `node_modules` directories.
 * Used to find the real `.js` entry point so we can avoid `shell: true`.
 */
function getWindowsNpmPaths(): string[] {
  if (!isWindows() || typeof process === "undefined") return [];

  const paths: string[] = [];
  const env = process.env;

  // Default npm global prefix
  if (env?.APPDATA) {
    paths.push(`${env.APPDATA}\\npm\\node_modules`);
  }
  // Node.js installation directory
  if (env?.PROGRAMFILES) {
    paths.push(`${env.PROGRAMFILES}\\nodejs\\node_modules`);
  }
  const programFilesX86 = env?.["PROGRAMFILES(X86)"];
  if (programFilesX86) {
    paths.push(`${programFilesX86}\\nodejs\\node_modules`);
  }
  // Custom npm prefix from PATH — look for node.exe location
  if (env?.PATH) {
    const pathDirs = env.PATH.split(";");
    for (const dir of pathDirs) {
      if (!dir) continue;
      if (fileExistsSync(`${dir}\\node.exe`)) {
        paths.push(`${dir}\\node_modules`);
      }
      if (dir.toLowerCase().includes("npm") && fileExistsSync(`${dir}\\node_modules`)) {
        paths.push(`${dir}\\node_modules`);
      }
    }
  }

  return [...new Set(paths)];
}

/**
 * Locate an npm-installed `.js` script inside a Windows npm global node_modules.
 * Returns the full path if found, otherwise undefined.
 */
function findWindowsNpmScript(packagePath: string): string | undefined {
  for (const npmPath of getWindowsNpmPaths()) {
    const scriptPath = `${npmPath}\\${packagePath}`;
    if (fileExistsSync(scriptPath)) {
      return scriptPath;
    }
  }
  return undefined;
}

/**
 * Resolve the Claude CLI command and arguments.
 *
 * @param args - Command line arguments to pass to the CLI
 * @param customPath - Optional custom path to the CLI script/executable
 */
export function resolveClaudeCommand(args: string[], customPath?: string): ResolvedCommand {
  // If custom path is specified, validate and use it
  if (customPath && validateCustomPath(customPath)) {
    if (isWindows()) {
      return resolveWindowsCustomPath(customPath, args);
    }
    return resolveNonWindowsCustomPath(customPath, args);
  }

  if (isWindows() && typeof process !== "undefined") {
    // 1. npm-global `.js` script (preferred — keeps shell: false)
    const scriptPath = findWindowsNpmScript("@anthropic-ai\\claude-code\\cli.js");
    if (scriptPath) {
      return { command: "node", args: [scriptPath, ...args], shell: false };
    }
    // Native Claude Code installer and the older standalone install location.
    if (process.env.USERPROFILE) {
      const nativePath = `${process.env.USERPROFILE}\\.local\\bin\\claude.exe`;
      if (fileExistsSync(nativePath)) return { command: nativePath, args, shell: false };
    }
    const localAppdata = process.env?.LOCALAPPDATA;
    if (localAppdata) {
      const exePath = `${localAppdata}\\Programs\\claude\\claude.exe`;
      if (fileExistsSync(exePath)) {
        return { command: exePath, args, shell: false };
      }
    }
    // 3. Fallback: rely on PATH via cmd.exe so `claude.cmd` wrappers still work.
    return { command: "claude", args, shell: true };
  }

  // Non-Windows: check common installation paths first (Obsidian may not have full PATH)
  if (typeof process !== "undefined") {
    const home = process.env?.HOME;
    const candidatePaths: string[] = [];

    if (home) {
      // Linux/Mac: ~/.local/bin/claude
      candidatePaths.push(`${home}/.local/bin/claude`);
      // npm global with custom prefix: ~/.npm-global/bin/claude
      candidatePaths.push(`${home}/.npm-global/bin/claude`);
    }

    // Mac: Homebrew paths
    // Apple Silicon
    candidatePaths.push("/opt/homebrew/bin/claude");
    // Intel Mac
    candidatePaths.push("/usr/local/bin/claude");

    for (const path of candidatePaths) {
      if (fileExistsSync(path)) {
        return { command: path, args, shell: false };
      }
    }
  }

  // Fallback: use claude command directly (must be in PATH)
  return { command: "claude", args, shell: false };
}

function formatWindowsClaudeCliError(message: string | undefined): string | undefined {
  if (!isWindows()) return message;
  const installHint = "Claude CLI not found. Install it with `npm install -g @anthropic-ai/claude-code` and ensure it is in your PATH.";
  if (!message) return installHint;
  if (
    message.includes("Cannot find module") ||
    message.includes("MODULE_NOT_FOUND") ||
    message.includes("not recognized") ||
    message.includes("cannot find the path") ||
    message.includes("@anthropic-ai\\claude-code") ||
    message.includes("ENOENT")
  ) {
    return installHint;
  }
  return message;
}

/**
 * Resolve the Codex CLI command and arguments.
 *
 * @param args - Command line arguments to pass to the CLI
 * @param customPath - Optional custom path to the CLI script/executable
 */
export function resolveCodexCommand(args: string[], customPath?: string): ResolvedCommand {
  // If custom path is specified, validate and use it
  if (customPath && validateCustomPath(customPath)) {
    if (isWindows()) {
      return resolveWindowsCustomPath(customPath, args);
    }
    return resolveNonWindowsCustomPath(customPath, args);
  }

  if (isWindows()) {
    // Prefer the npm-global `.js` script so we stay on shell: false
    const scriptPath = findWindowsNpmScript("@openai\\codex\\bin\\codex.js");
    if (scriptPath) {
      return { command: "node", args: [scriptPath, ...args], shell: false };
    }
    // Fallback: rely on PATH via cmd.exe so `codex.cmd` wrappers still work.
    return { command: "codex", args, shell: true };
  }

  // Non-Windows: check common installation paths first (Obsidian may not have full PATH).
  // Bun installs npm globals into ~/.bun/bin by default, which is common on WSL.
  for (const dir of getNonWindowsCliBinCandidates()) {
    const path = `${dir}/codex`;
    if (fileExistsSync(path)) {
      return { command: path, args, shell: false };
    }
  }

  // Fallback: use codex command directly (must be in PATH)
  return { command: "codex", args, shell: false };
}

function formatWindowsCodexCliError(message: string | undefined): string | undefined {
  if (!isWindows()) return message;
  const installHint = "Codex CLI not found. Install it with `npm install -g @openai/codex` and ensure it is in your PATH.";
  if (!message) return installHint;
  if (
    message.includes("Cannot find module") ||
    message.includes("MODULE_NOT_FOUND") ||
    message.includes("not recognized") ||
    message.includes("cannot find the path") ||
    message.includes("@openai\\codex") ||
    message.includes("ENOENT")
  ) {
    return installHint;
  }
  return message;
}

export interface CodexModelOption {
  slug: string;
  displayName: string;
}

export function parseCodexModelsCatalog(output: string): CodexModelOption[] {
  const parsed = JSON.parse(output) as { models?: unknown };
  if (!Array.isArray(parsed.models)) return [];

  return parsed.models.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const model = entry as Record<string, unknown>;
    if (typeof model.slug !== "string" || !model.slug.trim()) return [];
    if (model.visibility !== undefined && model.visibility !== "list") return [];
    return [{
      slug: model.slug,
      displayName: typeof model.display_name === "string" && model.display_name.trim()
        ? model.display_name
        : model.slug,
    }];
  });
}

/** Read the model catalog exposed by the installed Codex CLI. */
export async function listCodexModels(customPath?: string): Promise<CodexModelOption[]> {
  if (Platform.isMobile) return [];
  const { spawn } = getChildProcess();
  const { command, args, shell } = resolveCodexCommand(["debug", "models"], customPath);

  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"],
      shell,
      env: buildCliEnvironment(),
    });
    let stdout = "";
    let stderr = "";
    proc.stdout?.setEncoding("utf8");
    proc.stderr?.setEncoding("utf8");
    proc.stdout?.on("data", (chunk: string) => { stdout += chunk; });
    proc.stderr?.on("data", (chunk: string) => { stderr += chunk; });
    proc.on("error", reject);
    proc.on("close", (code: number | null) => {
      if (code !== 0) {
        reject(new Error(stderr.trim() || `Codex CLI exited with code ${code}`));
        return;
      }
      try {
        resolve(parseCodexModelsCatalog(stdout));
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  });
}

export interface CliProviderInterface {
  name: ChatProvider;
  displayName: string;
  supportsSessionResumption: boolean;  // Whether this provider supports session resumption
  isAvailable(): Promise<boolean>;
  chatStream(
    messages: Message[],
    systemPrompt: string,
    workingDirectory: string,
    signal?: AbortSignal,
    sessionId?: string  // Optional session ID for resumption
  ): AsyncGenerator<StreamChunk>;
}

/**
 * Format conversation history as a prompt string
 */
function formatHistoryAsPrompt(messages: Message[], systemPrompt: string): string {
	const parts: string[] = [];

  if (systemPrompt) {
    parts.push(`System: ${systemPrompt}\n`);
  }

  // Include conversation history (excluding the last user message)
  for (let i = 0; i < messages.length - 1; i++) {
    const msg = messages[i];
    const role = msg.role === "user" ? "User" : "Assistant";
    parts.push(`${role}: ${msg.content}\n`);
  }

  // Add the current user message
  const lastMessage = messages[messages.length - 1];
  if (lastMessage && lastMessage.role === "user") {
    parts.push(`User: ${lastMessage.content}`);
  }

	return parts.join("\n");
}

export function buildCodexExecInvocation(
  messages: Message[],
  systemPrompt: string,
  sessionId?: string,
  model?: string,
  vaultMcpUrl?: string,
  reasoningEffort: CodexReasoningEffort = "low"
): { args: string[]; stdin: string } {
  const modelArgs = model?.trim() ? ["--model", model.trim()] : [];
  const reasoningArgs = ["--config", `model_reasoning_effort=${JSON.stringify(reasoningEffort)}`];
  const vaultMcpArgs = vaultMcpUrl
    ? [
      "--sandbox", "read-only",
      "--config", 'approval_policy="never"',
      "--config", `mcp_servers.llm_hub_vault.url=${JSON.stringify(vaultMcpUrl)}`,
    ]
    : [];
  if (sessionId) {
    const lastMessage = messages[messages.length - 1];
    return {
      args: ["exec", "--json", "--skip-git-repo-check", ...modelArgs, ...reasoningArgs, ...vaultMcpArgs, "resume", sessionId, "-"],
      stdin: lastMessage?.role === "user" ? lastMessage.content : "",
    };
  }

  return {
    args: ["exec", "--json", "--skip-git-repo-check", ...modelArgs, ...reasoningArgs, ...vaultMcpArgs, "-"],
    stdin: formatHistoryAsPrompt(messages, systemPrompt),
  };
}

/**
 * Base CLI provider class
 */
abstract class BaseCliProvider implements CliProviderInterface {
  abstract name: ChatProvider;
  abstract displayName: string;
  abstract supportsSessionResumption: boolean;

  /**
   * Resolve the CLI command for version check
   */
  protected abstract resolveVersionCommand(): ResolvedCommand;

  async isAvailable(): Promise<boolean> {
    // CLI is not available on mobile
    if (Platform.isMobile) {
      return false;
    }

    try {
      const { spawn } = getChildProcess();
      const { command, args, shell } = this.resolveVersionCommand();

      return new Promise((resolve) => {
        try {
          const proc = spawn(command, args, {
            stdio: ["pipe", "pipe", "pipe"],
            shell,
            env: typeof process !== "undefined" ? process.env : undefined,
          });

          proc.on("close", (code: number | null) => {
            resolve(code === 0);
          });

          proc.on("error", () => {
            resolve(false);
          });

          // Timeout after 30 seconds
          window.setTimeout(() => {
            proc.kill();
            resolve(false);
          }, 30000);
        } catch {
          resolve(false);
        }
      });
    } catch {
      return false;
    }
  }

  abstract chatStream(
    messages: Message[],
    systemPrompt: string,
    workingDirectory: string,
    signal?: AbortSignal,
    sessionId?: string
  ): AsyncGenerator<StreamChunk>;
}

/** Budget measured in base64 bytes, independent of the current message. */
const CLI_REPLAY_ATTACHMENT_BUDGET = 16 * 1024 * 1024;
const AGY_CONVERSATION_ID = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

function formatAntigravityPrompt(messages: Message[], systemPrompt: string, resume: boolean, attachmentDirectory: () => string): string {
  const fs = getNodeModule<typeof import("fs")>("fs");
  const path = getNodeModule<typeof import("path")>("path");
  let budget = CLI_REPLAY_ATTACHMENT_BUDGET;
  const parts: string[] = [];
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const current = i === messages.length - 1;
    const files = msg.attachments ?? [];
    for (let j = files.length - 1; j >= 0; j--) {
      const file = files[j];
      // A resumed conversation already contains earlier inline text. Its temporary file paths have expired.
      if (resume && !current && file.type === "text") continue;
      if (!file.data) {
        if (current) throw new Error(`Attachment unavailable: ${file.name}`);
        parts.push(`Attachment unavailable: ${file.name}`);
      } else if (!current && file.data.length > budget) {
        parts.push(`Earlier attachment omitted (size limit): ${file.name}`);
      } else {
        if (!current) budget -= file.data.length;
        const bytes = Buffer.from(file.data, "base64");
        if (file.type === "text") {
          parts.push(`${file.name}\n${bytes.toString("utf8")}`);
        } else {
          const extension = path.extname(file.name);
          const filePath = path.join(attachmentDirectory(), `${i}-${j}${/^\.[a-z\d]{1,12}$/i.test(extension) ? extension : ""}`);
          fs.writeFileSync(filePath, bytes, { mode: 0o600 });
          parts.push(`Read the attached file ${JSON.stringify(file.name)} (${file.mimeType}) at ${JSON.stringify(filePath)}.`);
        }
      }
    }
    if (!resume || current) parts.push(`${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`);
  }
  // Send the instructions on resumed turns too: they carry per-turn content
  // (skills, RAG context, the date) that agy's transcript would hold stale.
  if (systemPrompt) parts.push(`System: ${systemPrompt}`);
  return parts.reverse().join("\n\n");
}

interface AntigravityResult {
  status: string;
  response?: string;
  error?: string;
  conversation_id?: string;
}

interface AntigravityEvent {
  event: string;
  result?: AntigravityResult;
  step_update?: { step_type: string; text_delta?: string; step_index: number };
}

export class AntigravityCliProvider extends BaseCliProvider {
  name: ChatProvider = "antigravity-cli";
  displayName = "Antigravity CLI";
  supportsSessionResumption = true;

  constructor(private customPath?: string) {
    super();
  }

  protected resolveVersionCommand(): ResolvedCommand {
    return resolveAntigravityCommand(["--version"], this.customPath);
  }

  async *chatStream(
    messages: Message[], systemPrompt: string, workingDirectory: string, signal?: AbortSignal, sessionId?: string,
  ): AsyncGenerator<StreamChunk> {
    if (signal?.aborted) throw new Error("Antigravity CLI session aborted");
    const fs = getNodeModule<typeof import("fs")>("fs");
    const path = getNodeModule<typeof import("path")>("path");
    const os = getNodeModule<typeof import("os")>("os");
    const readline = getNodeModule<typeof import("readline")>("readline");
    const resume = sessionId && AGY_CONVERSATION_ID.test(sessionId) ? sessionId : undefined;
    const invocation = resolveAntigravityCommand([
      "--input-format", "stream-json", "--output-format", "stream-json", "--disable-slash-commands",
    ], this.customPath);
    let directory: string | undefined;
    const removeFiles = () => {
      if (directory) {
        try { fs.rmSync(directory, { recursive: true, force: true }); } catch { /* Retry on close. */ }
      }
    };
    let proc: ChildProcessType | undefined;
    let closed = false;
    let exited = false;
    let stopping = false;
    let lines: import("readline").Interface | undefined;
    const stop = () => {
      // Ending the reader matters when a descendant still holds stdout open.
      lines?.close();
      if (!proc || closed || exited || stopping) return;
      stopping = true;
      if (invocation.shell && proc.pid) {
        getChildProcess().execFile(windowsSystemCommand("taskkill.exe"), ["/pid", String(proc.pid), "/t", "/f"],
          { windowsHide: true, timeout: 3000 }, error => { if (error && !closed) proc?.kill(); });
      } else proc.kill();
    };
    try {
      const prompt = formatAntigravityPrompt(messages, systemPrompt, resume !== undefined, () =>
        directory ??= fs.mkdtempSync(path.join(os.tmpdir(), "llm-hub-agy-"))
      );
      if (resume) invocation.args.push("--conversation", resume);
      proc = spawnAntigravity(invocation, workingDirectory, directory);
      let diagnostics = "";
      proc.stderr?.setEncoding("utf8").on("data", (data: string) => { diagnostics = (diagnostics + data).slice(-8192); });
      let failure: Error | undefined;
      proc.once("error", error => { failure = error; });
      proc.stdin?.on("error", (error: Error) => { failure = error; stop(); });
      const child = proc;
      // "close" waits for stdio, which a descendant that inherited stdout can hold
      // open after agy exits. The exit code comes from "exit" instead.
      const exit = new Promise<number | null>(resolve => {
        child.once("exit", (code: number | null) => {
          exited = true;
          resolve(code);
        });
        child.once("close", (code: number | null) => {
          closed = true;
          removeFiles();
          resolve(code);
        });
      });
      signal?.addEventListener("abort", stop, { once: true });
      if (!proc.stdout || !proc.stdin) throw new Error("Antigravity CLI pipes unavailable");
      lines = readline.createInterface({ input: proc.stdout, crlfDelay: Infinity });
      proc.stdin.end(JSON.stringify({ event: "user", message: { content: prompt } }) + "\n");
      let responseStep: number | undefined;
      let streamed = "";
      let result: AntigravityResult | undefined;
      for await (const line of lines) {
        if (!line.trim()) continue;
        let event: AntigravityEvent;
        try {
          event = JSON.parse(line) as AntigravityEvent;
        } catch {
          // Ignore non-JSON output such as CLI warnings.
          continue;
        }
        const step = event.step_update;
        if (event.event === "result") {
          // Stop at the final event rather than waiting for EOF, which may never come.
          result = event.result;
          break;
        }
        if (event.event === "step_update" && step?.step_type === "agent_response" && step.text_delta) {
          const separator = responseStep !== undefined && responseStep !== step.step_index ? "\n\n" : "";
          if (responseStep !== step.step_index) streamed = "";
          responseStep = step.step_index;
          streamed += step.text_delta;
          yield { type: "text", content: separator + step.text_delta };
        }
      }
      lines.close();
      // Drain anything agy still writes so it cannot block on a full pipe.
      proc.stdout.resume();
      const code = await exit;
      if (signal?.aborted) throw new Error("Antigravity CLI session aborted");
      if (failure || code !== 0 || result?.status !== "SUCCESS") {
        yield { type: "error", error: result?.error || diagnostics.trim() || failure?.message ||
          (code !== 0 ? `Antigravity CLI exited with code ${code}` : "Antigravity CLI returned no successful result.") };
      } else {
        const response = result.response ?? "";
        const tail = response.startsWith(streamed) ? response.slice(streamed.length) : response && `\n\n${response}`;
        if (tail) yield { type: "text", content: tail };
        if (!response && responseStep === undefined) yield { type: "error", error: "Antigravity CLI returned no response." };
        if (result.conversation_id && AGY_CONVERSATION_ID.test(result.conversation_id)) {
          yield { type: "session_id", sessionId: result.conversation_id };
        }
      }
      yield { type: "done" };
    } finally {
      signal?.removeEventListener("abort", stop);
      stop();
      removeFiles();
    }
  }
}

/**
 * Claude CLI provider
 * Uses: claude -p "prompt" --output-format stream-json
 * Supports session resumption with --resume sessionId
 */
export class ClaudeCliProvider extends BaseCliProvider {
  name: ChatProvider = "claude-cli";
  displayName = "Claude CLI";
  supportsSessionResumption = true;

  protected resolveVersionCommand(): ResolvedCommand {
    return resolveClaudeCommand(["--version"]);
  }

  async *chatStream(
    messages: Message[],
    systemPrompt: string,
    workingDirectory: string,
    signal?: AbortSignal,
    sessionId?: string  // When provided, resume this session instead of passing full history
  ): AsyncGenerator<StreamChunk> {
    // Dynamically import child_process (not available on mobile)
    const { spawn } = getChildProcess();

    // Build CLI arguments based on whether we have a session ID
    let cliArgs: string[];

    if (sessionId) {
      // Resuming an existing session - only send the latest user message
      const lastMessage = messages[messages.length - 1];
      const prompt = lastMessage?.role === "user" ? lastMessage.content : "";

      cliArgs = [
        "--resume", sessionId,
        "-p", prompt,
        "--output-format", "stream-json",
        "--verbose"
      ];
    } else {
      // First message - send full history with system prompt
      const prompt = formatHistoryAsPrompt(messages, systemPrompt);

      cliArgs = [
        "-p", prompt,
        "--output-format", "stream-json",
        "--verbose"
      ];
    }

    const { command, args, shell } = resolveClaudeCommand(cliArgs);
    const proc = spawn(command, args, {
      stdio: ["pipe", "pipe", "pipe"],
      shell,
      cwd: workingDirectory,
      env: typeof process !== "undefined" ? process.env : undefined,
    });

    // Close stdin immediately to signal no more input
    proc.stdin?.end();

    // Handle abort
    if (signal) {
      signal.addEventListener("abort", () => {
        proc.kill("SIGTERM");
      });
    }

    yield* this.processOutput(proc);
  }

  private async *processOutput(proc: ChildProcessType): AsyncGenerator<StreamChunk> {
    // Process stdout - Claude CLI with --output-format stream-json outputs JSON lines
    if (proc.stdout) {
      proc.stdout.setEncoding("utf8");
      let buffer = "";
      const state = { sessionIdEmitted: false };

      for await (const chunk of proc.stdout) {
        buffer += chunk;

        // Process complete JSON lines
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";  // Keep incomplete line in buffer

        for (const line of lines) {
          if (!line.trim()) continue;
          yield* this.processJsonLine(line, state);
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        yield* this.processJsonLine(buffer, state);
      }
    }

    yield { type: "done" };
  }

  /**
   * Process a single JSON line from Claude CLI stream-json output
   */
  private *processJsonLine(
    line: string,
    state: { sessionIdEmitted: boolean }
  ): Generator<StreamChunk> {
    try {
      const parsed = JSON.parse(line) as Record<string, unknown>;

      // Handle different message types from Claude CLI stream-json format
      if (parsed.type === "assistant") {
        // Assistant message with content
        const message = parsed.message as Record<string, unknown> | undefined;
        if (message && Array.isArray(message.content)) {
          for (const block of message.content as Array<Record<string, unknown>>) {
            if (block.type === "text" && typeof block.text === "string") {
              yield { type: "text", content: block.text };
            }
          }
        }
      } else if (parsed.type === "content_block_delta") {
        // Streaming delta
        const delta = parsed.delta as Record<string, unknown> | undefined;
        if (delta && delta.type === "text_delta" && typeof delta.text === "string") {
          yield { type: "text", content: delta.text };
        }
      } else if (parsed.type === "error") {
        // Error message
        const error = parsed.error as Record<string, unknown> | undefined;
        const errorMessage = typeof error?.message === "string" ? error.message : (typeof parsed.message === "string" ? parsed.message : "Unknown error");
        yield { type: "error", error: errorMessage };
      }

      // Check for session_id (can appear in assistant or result messages)
      if (!state.sessionIdEmitted) {
        let sessionId: string | undefined;

        // Check direct session_id field (assistant message)
        if (typeof parsed.session_id === "string") {
          sessionId = parsed.session_id;
        }
        // Check result.data.session_id (result message)
        else if (parsed.type === "result") {
          const data = parsed.data as Record<string, unknown> | undefined;
          if (data && typeof data.session_id === "string") {
            sessionId = data.session_id;
          }
        }

        if (sessionId) {
          yield { type: "session_id", sessionId };
          state.sessionIdEmitted = true;
        }
      }
    } catch {
      // Ignore JSON parse errors
    }
  }
}

/**
 * Codex CLI provider
 * Uses: codex exec --json --skip-git-repo-check - with the prompt sent via stdin
 * Supports session resumption with: codex exec resume <sessionId> -
 */
export class CodexCliProvider extends BaseCliProvider {
  name: ChatProvider = "codex-cli";
  displayName = "Codex CLI";
  supportsSessionResumption = true;

  constructor(
    private model?: string,
    private customPath?: string,
    private vaultMcpUrl?: string,
    private reasoningEffort: CodexReasoningEffort = "low"
  ) {
    super();
  }

  protected resolveVersionCommand(): ResolvedCommand {
    return resolveCodexCommand(["--version"], this.customPath);
  }

  async *chatStream(
    messages: Message[],
    systemPrompt: string,
    workingDirectory: string,
    signal?: AbortSignal,
    sessionId?: string  // When provided, resume this session
  ): AsyncGenerator<StreamChunk> {
    // Dynamically import child_process (not available on mobile)
    const { spawn } = getChildProcess();

    // Build CLI arguments based on whether we have a session ID.
    // Prompt content is sent through stdin so large skill/OKF/RAG contexts do not hit argv limits.
    // Note: --json and --skip-git-repo-check are options for 'exec', must come before subcommands.
    const { args: cliArgs, stdin: prompt } = buildCodexExecInvocation(messages, systemPrompt, sessionId, this.model, this.vaultMcpUrl, this.reasoningEffort);

    const { command, args, shell } = resolveCodexCommand(cliArgs, this.customPath);
    const proc = spawn(command, args, {
      stdio: ["pipe", "pipe", "pipe"],
      shell,
      cwd: workingDirectory,
      env: typeof process !== "undefined" ? process.env : undefined,
    });

    proc.stdin?.end(prompt);

    // Handle abort
    if (signal) {
      signal.addEventListener("abort", () => {
        proc.kill("SIGTERM");
      });
    }

    yield* this.processOutput(proc);
  }

  private async *processOutput(proc: ChildProcessType): AsyncGenerator<StreamChunk> {
    // Process stdout - Codex CLI with --json outputs newline-delimited JSON
    if (proc.stdout) {
      proc.stdout.setEncoding("utf8");
      let buffer = "";
      const state = { sessionIdEmitted: false };

      for await (const chunk of proc.stdout) {
        buffer += chunk;

        // Process complete JSON lines
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";  // Keep incomplete line in buffer

        for (const line of lines) {
          if (!line.trim()) continue;
          yield* this.processJsonLine(line, state);
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        yield* this.processJsonLine(buffer, state);
      }
    }

    yield { type: "done" };
  }

  /**
   * Process a single JSON line from Codex CLI output
   */
  private *processJsonLine(
    line: string,
    state: { sessionIdEmitted: boolean }
  ): Generator<StreamChunk> {
    try {
      const parsed = JSON.parse(line) as Record<string, unknown>;

      // Handle thread.started event - extract thread_id for session resumption
      if (parsed.type === "thread.started" && typeof parsed.thread_id === "string") {
        if (!state.sessionIdEmitted) {
          yield { type: "session_id", sessionId: parsed.thread_id };
          state.sessionIdEmitted = true;
        }
      }
      // Handle Codex CLI JSON format
      else if (parsed.type === "item.completed") {
        const item = parsed.item as Record<string, unknown> | undefined;
        if (item && item.type === "agent_message" && typeof item.text === "string") {
          yield { type: "text", content: item.text };
        }
      } else if (parsed.type === "error") {
        const errorMessage = typeof parsed.message === "string" ? parsed.message : (typeof parsed.error === "string" ? parsed.error : "Unknown error");
        yield { type: "error", error: errorMessage };
      }
    } catch {
      // Ignore JSON parse errors
    }
  }
}

type ClaudePrintBlock =
  | { type: "text"; text: string }
  | { type: "image" | "document"; source: { type: "base64"; media_type: string; data: string } };

/** Claude's stream-json user message accepts text, images and PDF documents. */
function claudePrintContent(messages: Message[], userText: string) {
  if (!messages.some(message => message.attachments?.length)) {
    return messages.length > 1 ? formatHistoryAsPrompt(messages, "") : userText;
  }
  let budget = CLI_REPLAY_ATTACHMENT_BUDGET;
  const blocks: ClaudePrintBlock[] = [];
  // Build backwards so the newest attachments get first use of the budget.
  // Reversing the blocks at the end restores message order and filename labels.
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    const files = message.attachments ?? [];
    for (let j = files.length - 1; j >= 0; j--) {
      const file = files[j];
      if (!file.data || (file.type !== "image" && file.type !== "pdf" && file.type !== "text")) {
        blocks.push({ type: "text", text: `Attachment unavailable: ${file.name} (${file.type})` });
        continue;
      }
      if (i < messages.length - 1) {
        if (file.data.length > budget) {
          blocks.push({ type: "text", text: `Earlier attachment omitted (size limit): ${file.name} (${file.type})` });
          continue;
        }
        budget -= file.data.length;
      }
      if (file.type === "text") {
        const bytes = Uint8Array.from(atob(file.data), c => c.charCodeAt(0));
        blocks.push({ type: "text", text: `${file.name}\n${new TextDecoder().decode(bytes)}` });
      } else {
        blocks.push({
          type: file.type === "image" ? "image" : "document",
          source: { type: "base64", media_type: file.mimeType, data: file.data },
        }, { type: "text", text: file.name });
      }
    }
    const text = messages.length > 1 ? `${message.role}: ${message.content}` : userText;
    if (text) blocks.push({ type: "text", text });
  }
  return blocks.reverse();
}

// Only fixed flags and quoted environment references enter the wrapper command.
function spawnClaudePrint(invocation: ResolvedCommand, cwd: string, systemPrompt: string) {
  const { spawn } = getChildProcess();
  const { command, shell, args } = invocation;
  const env = buildCliEnvironment() ?? {};
  const settings = JSON.stringify({ permissions: {
    allow: ["Read(./**)"],
    blockReadsOutsideWorkingDirectories: true,
  } });
  const needsPromptFile = systemPrompt && (shell || new TextEncoder().encode(systemPrompt).length > 16_000);
  let cleanup: (() => void) | undefined;
  try {
    if (shell || needsPromptFile) {
      const fs = getNodeModule<typeof import("fs")>("fs");
      const path = getNodeModule<typeof import("path")>("path");
      const os = getNodeModule<typeof import("os")>("os");
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "llm-hub-claude-"));
      cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
      if (shell) {
        env.LLM_HUB_CLAUDE_SETTINGS_FILE = path.join(dir, "settings.json");
        fs.writeFileSync(env.LLM_HUB_CLAUDE_SETTINGS_FILE, settings, { mode: 0o600 });
        args.push("--settings", '"%LLM_HUB_CLAUDE_SETTINGS_FILE%"');
      }
      if (needsPromptFile) {
        const file = path.join(dir, "system.txt");
        fs.writeFileSync(file, systemPrompt, { mode: 0o600 });
        if (shell) env.LLM_HUB_CLAUDE_PROMPT_FILE = file;
        args.push("--system-prompt-file", shell ? '"%LLM_HUB_CLAUDE_PROMPT_FILE%"' : file);
      }
    }
    if (!shell) args.push("--settings", settings);
    if (systemPrompt && !needsPromptFile) args.push("--system-prompt", systemPrompt);

    let executable = command;
    let argv = args;
    if (shell) {
      env.LLM_HUB_CLAUDE_COMMAND = command;
      executable = windowsSystemCommand("cmd.exe");
      argv = ["/d", "/v:off", "/s", "/c", `""%LLM_HUB_CLAUDE_COMMAND%" ${args.join(" ")}"`];
    }
    const proc = spawn(executable, argv, {
      cwd, env, shell: false, stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true, windowsVerbatimArguments: shell,
    });
    // Node emits close even after a failed spawn. By then Claude has released the file.
    // killProcess also tries earlier, so an unload mid-turn does not leave the prompt behind.
    const removePrompt = () => { try { cleanup?.(); } catch { /* retried on close */ } };
    if (cleanup) proc.once("close", removePrompt);
    return { proc, removePrompt };
  } catch (error) {
    cleanup?.();
    throw error;
  }
}

function windowsSystemCommand(name: string): string {
  const path = getNodeModule<typeof import("path")>("path");
  return path.win32.join(process.env.SystemRoot || "C:\\Windows", "System32", name);
}

/**
 * Persistent CLI session that maintains session state across messages.
 *
 * - Claude CLI: Keeps a single process alive using --input-format stream-json.
 *   Messages are sent as JSON objects via stdin; newlines are preserved via
 *   JSON string escaping. The process maintains full conversation context
 *   internally so --resume is not needed.
 * - Antigravity CLI / Codex CLI: Per-message process spawning with CLI-native
 *   resume flags for session continuity.
 *
 * Chat lifecycle:  create on first CLI message → reuse → terminate on provider change / new chat / unmount
 * Workflow lifecycle: create at workflow start → pass through context → terminate at workflow end
 */
export class PersistentCliSession {
  private proc: ChildProcessType | null = null;
  private sessionId: string | null = null;
  private _providerType: ChatProvider;
  private workingDirectory: string;
  private customPath?: string;
  private _isAlive = false;
  /** Text streamed per content block this turn, consumed when the CLI repeats the finished block. */
  private streamedBlocks = new Map<string, Map<number, string>>();
  private streamMessageId = "";
  private streamBlockIndex = -1;
  private turnHasText = false;
  private needsSeparator = false;
  private removePrompt?: () => void;
  private exitError = "";
  private claudeUsesWrapper = false;
  private antigravityLifetime?: AbortController;

  // Async I/O for persistent mode (Claude CLI)
  private stdoutBuffer = "";
  private chunkQueue: StreamChunk[] = [];
  private chunkWaiter: ((value: StreamChunk | null) => void) | null = null;
  private closed = false;

  constructor(
    providerType: ChatProvider,
    workingDirectory: string,
    customPath?: string,
    existingSessionId?: string,
    private codexModel?: string,
    private codexVaultMcpUrl?: string,
    private codexReasoningEffort: CodexReasoningEffort = "low"
  ) {
    this._providerType = providerType;
    this.workingDirectory = workingDirectory;
    this.customPath = customPath;
    this.sessionId = existingSessionId || null;
  }

  get isAlive(): boolean { return this._isAlive; }
  get provider(): ChatProvider { return this._providerType; }
  get currentSessionId(): string | null { return this.sessionId; }

  /**
   * Start the session. For Claude CLI without an existing session ID,
   * spawns a persistent process. For others, marks as alive (processes
   * spawned per-message).
   */
  start(): void {
    if (this._providerType === "antigravity-cli") this.antigravityLifetime ??= new AbortController();
    this._isAlive = true;
  }

  /**
   * Spawn the persistent Claude CLI process with stream-json input/output.
   * Called lazily on first sendMessage so that systemPrompt is available.
   */
  private spawnPersistentClaude(systemPrompt: string): void {
    const cliArgs = [
      "-p",
      "--input-format", "stream-json",
      "--output-format", "stream-json",
      "--verbose", "--include-partial-messages",
      "--tools", "Read,Glob,Grep", "--strict-mcp-config",
    ];
    const invocation = resolveClaudeCommand(cliArgs, this.customPath);
    invocation.args.push("--permission-mode", "dontAsk");
    if (this.sessionId) {
      if (invocation.shell && !/^[a-zA-Z0-9-]+$/.test(this.sessionId)) throw new Error("Invalid Claude session ID");
      invocation.args.push("--resume", this.sessionId);
    } else {
      invocation.args.push("--no-session-persistence");
    }
    this.closed = false;
    this.stdoutBuffer = "";
    this.chunkQueue = [];
    this.chunkWaiter = null;
    this.exitError = "";

    const { proc, removePrompt } = spawnClaudePrint(invocation, this.workingDirectory, systemPrompt);
    this.removePrompt = removePrompt;
    this.claudeUsesWrapper = invocation.shell;
    this.proc = proc;
    let stderr = "";
    proc.stderr.setEncoding("utf8");
    proc.stderr.on("data", (data: string) => { stderr = (stderr + data).slice(-4096); });
    const close = (reason: string) => {
      if (this.proc !== proc || this.closed) return;
      if (this.stdoutBuffer.trim()) this.onStdoutData("\n");
      this.exitError = reason;
      this.closed = true;
      this.resolveWaiter(null);
    };
    proc.on("close", (code) => close(stderr.trim() || `Claude CLI exited with code ${code}`));
    proc.on("error", err => close(err.message));
    proc.stdin.on("error", err => close(err.message));
    proc.stdout.setEncoding("utf8");
    proc.stdout.on("data", (data: string) => {
      if (this.proc === proc) this.onStdoutData(data);
    });
  }

  /** Whether this session uses a persistent Claude CLI process */
  private get isPersistentClaude(): boolean {
    return this._providerType === "claude-cli";
  }

  // --- Stdout parsing ---

  private onStdoutData(data: string): void {
    this.stdoutBuffer += data;
    const lines = this.stdoutBuffer.split("\n");
    this.stdoutBuffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line) as Record<string, unknown>;
        this.handleJsonMessage(parsed);
      } catch {
        // Non-JSON output — ignore
      }
    }
  }

  private handleJsonMessage(parsed: Record<string, unknown>): void {
    // Fresh print sessions live only in this process. Their IDs cannot be resumed.
    if (parsed.type === "control_request" && typeof parsed.request_id === "string") {
      const request = parsed.request as Record<string, unknown> | undefined;
      const response = request?.subtype === "can_use_tool"
        ? { subtype: "success", response: { behavior: "deny", message: "Interactive approval is unavailable in print chat." } }
        : { subtype: "error", error: "Unsupported Claude control request." };
      this.proc?.stdin?.write(JSON.stringify({
        type: "control_response", response: { request_id: parsed.request_id, ...response },
      }) + "\n");
      return;
    }

    if (parsed.type === "stream_event") {
      const event = parsed.event as Record<string, unknown> | undefined;
      if (event?.type === "message_start") {
        const message = event.message as { id?: string } | undefined;
        this.streamMessageId = message?.id ?? "";
        this.streamedBlocks.delete(this.streamMessageId);
        this.streamBlockIndex = -1;
        this.needsSeparator = this.turnHasText;
      }
      if (event?.type === "content_block_start") {
        this.streamBlockIndex = typeof event.index === "number" ? event.index : this.streamBlockIndex + 1;
        const block = event.content_block as { type?: string } | undefined;
        if (block?.type === "text") this.recordClaudeDelta(this.streamBlockIndex, "");
      }
      if (event?.type === "content_block_delta") {
        const delta = event.delta as Record<string, unknown> | undefined;
        if (delta?.type === "text_delta" && typeof delta.text === "string") {
          const index = typeof event.index === "number" ? event.index : Math.max(0, this.streamBlockIndex);
          this.recordClaudeDelta(index, delta.text);
          this.pushText(delta.text);
        }
      }
    } else if (parsed.type === "assistant") {
      const message = parsed.message as Record<string, unknown> | undefined;
      if (message && Array.isArray(message.content)) {
        for (const block of message.content as Array<Record<string, unknown>>) {
          if (block.type === "text" && typeof block.text === "string") {
            // Claude emits each finished block in order; the assistant snapshot
            // has its message ID but no block index. Consume only that message's next text block.
            const id = typeof message.id === "string" ? message.id : this.streamMessageId;
            const blocks = this.streamedBlocks.get(id);
            const first = blocks?.entries().next().value;
            const streamed = first?.[1] ?? "";
            if (first) blocks?.delete(first[0]);
            const text = block.text.startsWith(streamed) ? block.text.slice(streamed.length) : block.text;
            if (text) this.pushText(text);
          }
        }
      }
    } else if (parsed.type === "error") {
      const error = parsed.error as Record<string, unknown> | undefined;
      const errorMsg = typeof error?.message === "string"
        ? error.message
        : (typeof parsed.message === "string" ? parsed.message : "Unknown error");
      this.pushChunk({ type: "error", error: errorMsg });
    } else if (parsed.type === "result") {
      if (parsed.is_error || (typeof parsed.subtype === "string" && parsed.subtype !== "success")) {
        const error = Array.isArray(parsed.errors) ? parsed.errors.filter(e => typeof e === "string").join("\n") : "";
        const detail = typeof parsed.result === "string" ? parsed.result : undefined;
        const subtype = typeof parsed.subtype === "string" ? parsed.subtype : undefined;
        this.pushChunk({ type: "error", error: error || detail || subtype || "Claude CLI failed" });
      }
      // End of turn — signal done but don't close (process stays alive)
      this.pushChunk({ type: "done" });
    }
  }

  private recordClaudeDelta(index: number, text: string): void {
    let blocks = this.streamedBlocks.get(this.streamMessageId);
    if (!blocks) {
      blocks = new Map();
      this.streamedBlocks.set(this.streamMessageId, blocks);
    }
    blocks.set(index, (blocks.get(index) ?? "") + text);
  }

  /** Separate text from consecutive assistant messages (e.g. around a tool call). */
  private pushText(text: string): void {
    if (!text) return;
    if (this.needsSeparator) text = "\n\n" + text;
    this.needsSeparator = false;
    this.turnHasText = true;
    this.pushChunk({ type: "text", content: text });
  }

  // --- Chunk queue (producer/consumer between stdout handler and sendMessage iterator) ---

  private pushChunk(chunk: StreamChunk): void {
    if (this.chunkWaiter) {
      const waiter = this.chunkWaiter;
      this.chunkWaiter = null;
      waiter(chunk);
    } else {
      this.chunkQueue.push(chunk);
    }
  }

  private resolveWaiter(value: StreamChunk | null): void {
    if (this.chunkWaiter) {
      const waiter = this.chunkWaiter;
      this.chunkWaiter = null;
      waiter(value);
    }
  }

  private nextChunk(): Promise<StreamChunk | null> {
    if (this.chunkQueue.length > 0) {
      return Promise.resolve(this.chunkQueue.shift()!);
    }
    if (this.closed) {
      return Promise.resolve(null);
    }
    return new Promise<StreamChunk | null>(resolve => {
      this.chunkWaiter = resolve;
    });
  }

  // --- Public API ---

  /**
   * Send a message and stream the response.
   * Claude CLI: writes JSON to stdin of persistent process.
   * Others: spawns a new process with optional CLI-native resume.
   * Throws on abort so callers can distinguish from normal completion.
   */
  async *sendMessage(
    userMessage: string,
    allMessages: Message[],
    systemPrompt: string,
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk> {
    if (!this._isAlive) {
      throw new Error("CLI session is not alive");
    }

    if (this.isPersistentClaude) {
      const replay = (!this.proc || this.closed) && !this.sessionId;
      yield* this.sendViaPersistentClaude(userMessage, replay ? allMessages : allMessages.slice(-1), systemPrompt, signal);
    } else {
      const lifetime = this.antigravityLifetime?.signal;
      const requestSignal = lifetime && signal ? AbortSignal.any([lifetime, signal]) : lifetime ?? signal;
      yield* this.sendViaNewProcess(allMessages, systemPrompt, requestSignal);
    }
  }

  /**
   * Send a message to the persistent Claude CLI process.
   * Spawns the process lazily on first call.
   */
  private async *sendViaPersistentClaude(
    userMessage: string,
    messages: Message[],
    systemPrompt: string,
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk> {
    if (signal?.aborted) throw new Error("CLI session aborted");
    // Spawn process on first message, or restart if it died
    if (!this.proc || this.closed) {
      this.killProcess();
      this.spawnPersistentClaude(systemPrompt);
    }

    if (!this.proc?.stdin) {
      throw new Error("Claude CLI process stdin not available");
    }

    // Clear leftover chunks from any previous turn
    this.chunkQueue = [];

    // Write user message as stream-json input
    const inputMsg = JSON.stringify({
      type: "user",
      message: { role: "user", content: claudePrintContent(messages, userMessage) },
    });
    this.streamedBlocks.clear();
    this.streamMessageId = "";
    this.streamBlockIndex = -1;
    this.turnHasText = false;
    this.needsSeparator = false;
    const abort = () => this.killProcess();
    signal?.addEventListener("abort", abort, { once: true });
    try {
      this.proc.stdin.write(inputMsg + "\n");
      while (true) {
        const chunk = await this.nextChunk();
        if (signal?.aborted) throw new Error("CLI session aborted");
        if (!chunk) throw new Error(this.exitError || "Claude CLI process terminated unexpectedly");
        yield chunk;
        if (chunk.type === "done") break;
      }
    } finally {
      signal?.removeEventListener("abort", abort);
    }
  }

  /**
   * Send via per-message process spawn (Antigravity CLI / Codex CLI).
   */
  private async *sendViaNewProcess(
    allMessages: Message[],
    systemPrompt: string,
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk> {
    let provider: CliProviderInterface;
    if (this._providerType === "codex-cli") {
      provider = new CodexCliProvider(this.codexModel, this.customPath, this.codexVaultMcpUrl, this.codexReasoningEffort);
    } else {
      provider = new AntigravityCliProvider(this.customPath);
    }

    const sessionIdToUse = provider.supportsSessionResumption
      ? this.sessionId || undefined
      : undefined;

    for await (const chunk of provider.chatStream(
      allMessages, systemPrompt, this.workingDirectory, signal, sessionIdToUse
    )) {
      if (chunk.type === "session_id" && chunk.sessionId) {
        this.sessionId = chunk.sessionId;
      }
      yield chunk;
    }

    if (signal?.aborted) {
      throw new Error("CLI session aborted");
    }
  }

  // --- Lifecycle ---

  /** Kill the persistent process without clearing session state */
  private killProcess(): void {
    const proc = this.proc;
    if (proc && !proc.killed && proc.exitCode == null && proc.signalCode == null && this.claudeUsesWrapper && proc.pid) {
      // Keep cmd.exe alive until taskkill has located the descendants. Do not block the UI.
      getChildProcess().execFile(windowsSystemCommand("taskkill.exe"), [
        "/pid", String(proc.pid), "/t", "/f",
      ], { windowsHide: true, timeout: 3000 }, error => {
        proc.stdin?.end();
        if (error && proc.exitCode == null && proc.signalCode == null) proc.kill("SIGTERM");
      });
    } else if (proc) {
      proc.stdin?.end();
      if (!proc.killed && proc.exitCode == null && proc.signalCode == null) proc.kill("SIGTERM");
    }
    this.removePrompt?.();
    this.removePrompt = undefined;
    this.proc = null;
    this.closed = true;
    this.chunkQueue = [];
    this.resolveWaiter(null);
  }

  /** Terminate the entire session (process + state). */
  terminate(): void {
    this.antigravityLifetime?.abort();
    this.antigravityLifetime = undefined;
    this.killProcess();
    this._isAlive = false;
    this.sessionId = null;
    this.stdoutBuffer = "";
  }
}

/**
 * CLI Provider Manager
 * Manages provider instances and selection
 */
export class CliProviderManager {
  private providers: Map<ChatProvider, CliProviderInterface> = new Map();

  constructor() {
    this.providers.set("antigravity-cli", new AntigravityCliProvider());
    this.providers.set("claude-cli", new ClaudeCliProvider());
    this.providers.set("codex-cli", new CodexCliProvider());
  }

  getProvider(name: ChatProvider): CliProviderInterface | undefined {
    return this.providers.get(name);
  }

  async getAvailableProviders(): Promise<ChatProvider[]> {
    const available: ChatProvider[] = [];

    for (const [name, provider] of this.providers) {
      if (await provider.isAvailable()) {
        available.push(name);
      }
    }

    return available;
  }

  async isProviderAvailable(name: ChatProvider): Promise<boolean> {
    const provider = this.providers.get(name);
    if (!provider) return false;
    return provider.isAvailable();
  }
}

// Singleton instance
let cliProviderManager: CliProviderManager | null = null;

export function initCliProviderManager(): CliProviderManager {
  cliProviderManager = new CliProviderManager();
  return cliProviderManager;
}

export function getCliProviderManager(): CliProviderManager | null {
  return cliProviderManager;
}

/**
 * Check if we're using a CLI provider
 */
export function isCliProvider(provider: ChatProvider): boolean {
  return provider !== "api";
}

export interface CliVerifyResult {
  success: boolean;
  stage: "version" | "protocol" | "login";
  error?: string;
}

/**
 * Verify Antigravity CLI installation and login status
 * @param customPath - Optional custom path to the CLI script/executable
 */
export async function verifyCli(customPath?: string): Promise<CliVerifyResult> {
  if (Platform.isMobile) {
    return { success: false, stage: "version", error: "CLI not available on mobile" };
  }

  // The older Windows CLI also supports --print, but cannot run the chat protocol.
  try {
    const helpCheck = await new Promise<CliVerifyResult>((resolve) => {
      const proc = spawnAntigravity(resolveAntigravityCommand(["--help"], customPath));
      let output = "";
      const collect = (chunk: string) => { output += chunk; };
      proc.stdout?.setEncoding("utf8").on("data", collect);
      proc.stderr?.setEncoding("utf8").on("data", collect);
      const timeout = window.setTimeout(() => {
        proc.kill();
        resolve({ success: false, stage: "version", error: "agy --help timed out" });
      }, 30000);
      proc.once("error", error => {
        window.clearTimeout(timeout);
        resolve({ success: false, stage: "version", error: error.message });
      });
      proc.once("close", code => {
        window.clearTimeout(timeout);
        if (code !== 0) {
          resolve({ success: false, stage: "version", error: output.trim() || `agy --help exited with code ${code}` });
        } else {
          const supported = ["--input-format", "--output-format", "--disable-slash-commands"].every(flag => output.includes(flag));
          resolve({ success: supported, stage: "protocol" });
        }
      });
      proc.stdin?.end();
    });
    if (!helpCheck.success) return helpCheck;
  } catch (error) {
    return { success: false, stage: "version", error: String(error) };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30000);
  try {
    const provider = new AntigravityCliProvider(customPath);
    const messages: Message[] = [{ role: "user", content: "Hello", timestamp: Date.now() }];
    for await (const chunk of provider.chatStream(messages, "", "", controller.signal)) {
      if (chunk.type === "error") return { success: false, stage: "login", error: chunk.error };
    }
    return { success: true, stage: "login" };
  } catch (error) {
    return { success: false, stage: "login", error: controller.signal.aborted ? "Timeout - CLI may not be logged in" : String(error) };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Verify Claude CLI installation and login status
 * @param customPath - Optional custom path to the CLI script/executable
 */
export async function verifyClaudeCli(customPath?: string): Promise<CliVerifyResult> {
  if (Platform.isMobile) {
    return { success: false, stage: "version", error: "CLI not available on mobile" };
  }

  // Dynamically import child_process (not available on mobile)
  const { spawn } = getChildProcess();

  // Step 1: Check if CLI exists (--version)
  const versionCheck = await new Promise<{ success: boolean; error?: string }>((resolve) => {
    try {
      const { command, args, shell } = resolveClaudeCommand(["--version"], customPath);
      const proc = spawn(command, args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell,
        env: buildCliEnvironment(),
      });

      // Close stdin immediately to signal no more input
      proc.stdin?.end();

      let stderr = "";
      proc.stderr?.on("data", (data: Uint8Array) => {
        stderr += new TextDecoder().decode(data);
      });

      proc.on("close", (code: number | null) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: formatWindowsClaudeCliError(stderr) || `Exit code: ${code}` });
        }
      });

      proc.on("error", (err: Error) => {
        resolve({ success: false, error: formatWindowsClaudeCliError(err.message) });
      });

      window.setTimeout(() => {
        proc.kill();
        resolve({ success: false, error: formatWindowsClaudeCliError("Timeout") });
      }, 30000);
    } catch (err) {
      resolve({ success: false, error: formatWindowsClaudeCliError(String(err)) });
    }
  });

  if (!versionCheck.success) {
    return { success: false, stage: "version", error: versionCheck.error || "Claude CLI not found" };
  }

  // Step 2: Check if logged in (run a simple prompt)
  const loginCheck = await new Promise<{ success: boolean; error?: string }>((resolve) => {
    try {
      const { command, args, shell } = resolveClaudeCommand(["-p", "Hello", "--output-format", "text"], customPath);
      const proc = spawn(command, args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell,
        env: buildCliEnvironment(),
      });

      // Close stdin immediately to signal no more input
      proc.stdin?.end();

      let stderr = "";
      proc.stderr?.on("data", (data: Uint8Array) => {
        stderr += new TextDecoder().decode(data);
      });

      // Drain stdout to prevent buffer blocking
      proc.stdout?.on("data", () => {
        // Ignore stdout data, just drain the buffer
      });

      proc.on("close", (code: number | null) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: formatWindowsClaudeCliError(stderr) || `Exit code: ${code}` });
        }
      });

      proc.on("error", (err: Error) => {
        resolve({ success: false, error: formatWindowsClaudeCliError(err.message) });
      });

      window.setTimeout(() => {
        proc.kill();
        resolve({ success: false, error: formatWindowsClaudeCliError("Timeout - CLI may not be logged in") });
      }, 30000);
    } catch (err) {
      resolve({ success: false, error: formatWindowsClaudeCliError(String(err)) });
    }
  });

  if (!loginCheck.success) {
    return { success: false, stage: "login", error: loginCheck.error || "Please run 'claude' in terminal to log in" };
  }

  return { success: true, stage: "login" };
}

/**
 * Verify Codex CLI installation and login status
 * @param customPath - Optional custom path to the CLI script/executable
 */
export async function verifyCodexCli(customPath?: string): Promise<CliVerifyResult> {
  if (Platform.isMobile) {
    return { success: false, stage: "version", error: "CLI not available on mobile" };
  }

  // Dynamically import child_process (not available on mobile)
  const { spawn } = getChildProcess();

  // Step 1: Check if CLI exists (--version)
  const versionCheck = await new Promise<{ success: boolean; error?: string }>((resolve) => {
    try {
      const { command, args, shell } = resolveCodexCommand(["--version"], customPath);
      const proc = spawn(command, args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell,
        env: buildCliEnvironment(),
      });

      // Close stdin immediately to signal no more input
      proc.stdin?.end();

      let stderr = "";
      proc.stderr?.on("data", (data: Uint8Array) => {
        stderr += new TextDecoder().decode(data);
      });

      proc.on("close", (code: number | null) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: formatWindowsCodexCliError(stderr) || `Exit code: ${code}` });
        }
      });

      proc.on("error", (err: Error) => {
        resolve({ success: false, error: formatWindowsCodexCliError(err.message) });
      });

      window.setTimeout(() => {
        proc.kill();
        resolve({ success: false, error: formatWindowsCodexCliError("Timeout") });
      }, 30000);
    } catch (err) {
      resolve({ success: false, error: formatWindowsCodexCliError(String(err)) });
    }
  });

  if (!versionCheck.success) {
    return { success: false, stage: "version", error: versionCheck.error || "Codex CLI not found" };
  }

  // Step 2: Check if logged in (run a simple prompt)
  const loginCheck = await new Promise<{ success: boolean; error?: string }>((resolve) => {
    try {
      const { command, args, shell } = resolveCodexCommand(["exec", "Hello", "--json", "--skip-git-repo-check"], customPath);
      const proc = spawn(command, args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell,
        env: buildCliEnvironment(),
      });

      // Close stdin immediately to signal no more input
      proc.stdin?.end();

      let stderr = "";
      proc.stderr?.on("data", (data: Uint8Array) => {
        stderr += new TextDecoder().decode(data);
      });

      // Drain stdout to prevent buffer blocking
      proc.stdout?.on("data", () => {
        // Ignore stdout data, just drain the buffer
      });

      proc.on("close", (code: number | null) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: formatWindowsCodexCliError(stderr) || `Exit code: ${code}` });
        }
      });

      proc.on("error", (err: Error) => {
        resolve({ success: false, error: formatWindowsCodexCliError(err.message) });
      });

      window.setTimeout(() => {
        proc.kill();
        resolve({ success: false, error: formatWindowsCodexCliError("Timeout - CLI may not be logged in") });
      }, 60000);
    } catch (err) {
      resolve({ success: false, error: formatWindowsCodexCliError(String(err)) });
    }
  });

  if (!loginCheck.success) {
    return { success: false, stage: "login", error: loginCheck.error || "Please run 'codex' in terminal to log in" };
  }

  return { success: true, stage: "login" };
}
