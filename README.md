# LLM Hub for Obsidian

[![DeepWiki](https://img.shields.io/badge/DeepWiki-takeshy%2Fobsidian--llm--hub-blue.svg?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgMTloMTZhMiAyIDAgMCAwIDItMlY3YTIgMiAwIDAgMC0yLTJINWEyIDIgMCAwIDAtMiAydjEyYTIgMiAwIDAgMSAyLTJ6Ii8+PHBhdGggZD0iTTkgMTV2LTQiLz48cGF0aCBkPSJNMTIgMTV2LTIiLz48cGF0aCBkPSJNMTUgMTV2LTQiLz48L3N2Zz4=)](https://deepwiki.com/takeshy/obsidian-llm-hub)

**Free and open-source** AI assistant for Obsidian with **Chat**, **Workflow Automation**, and **Semantic Search (RAG)**. Supports multiple LLM providers — use whichever AI fits your needs.

> **Use any LLM provider:** [Gemini](https://ai.google.dev), [OpenAI](https://platform.openai.com), [Anthropic](https://console.anthropic.com), [OpenRouter](https://openrouter.ai), [Grok](https://console.x.ai), [OpenCode Zen / Go](https://opencode.ai), local LLMs ([Ollama](https://ollama.com), [LM Studio](https://lmstudio.ai), [vLLM](https://docs.vllm.ai), [OpenCode](https://opencode.ai)), or CLI tools ([Antigravity CLI](https://antigravity.google), [Claude Code](https://github.com/anthropics/claude-code), [Codex CLI](https://github.com/openai/codex)).

## Highlights

- **Multi-Provider LLM Chat** - Use Gemini, OpenAI, Anthropic, OpenRouter, Grok, OpenCode Zen/Go, local LLMs, or CLI backends
- **Live Voice Conversation** - Talk with Gemini or OpenAI, switch Live models independently of chat, and optionally read or write Vault notes and search a RAG index
- **Vault Operations** - AI reads, writes, searches, and edits your notes with function calling (Gemini, OpenAI, Anthropic, OpenCode Zen/Go, and tools-capable local LLMs via LM Studio / vLLM / AnythingLLM)
- **Workflow Builder** - Automate multi-step tasks with visual node editor and 27 node types
- **Dashboard Hub Integration** - Supply AI models, Chat, Base generation, and Workflow execution to the separate [Dashboard Hub](https://github.com/takeshy/obsidian-dashboard-hub) plugin
- **Semantic Search (RAG)** - Local vector search with dedicated search tab, PDF preview, and result-to-chat flow
- **[Ontologies](#ontologies)** - Check rules in chat or run saved tests locally, with or without an OKF bundle
- **Discussion Hub Integration** - Supply API, CLI, and local models to the separate multi-provider [Discussion Hub](https://github.com/takeshy/obsidian-discussion-hub) plugin
- **Edit History** - Track and restore AI-made changes with diff view
- **Web Search** - Access current information with source links through Tavily or Brave Search
- **Image Generation** - Create images with Gemini or DALL-E
- **LLM Connect Hub Integration** - Connect to Discord and [Kakeratta](https://kakeratta.net/lp/) and use LLM Hub models and RAG
- **Encryption** - Password-protect chat history and workflow execution logs

## Supported Providers

| Provider | Chat | Vault Tools | Web Search | Image Gen | RAG |
|----------|------|-------------|------------|-----------|-----|
| **Gemini** (API) | ✅ Streaming | ✅ Function calling | ✅ Google Search / Tavily / Brave Search | ✅ Gemini Image models | ✅ |
| **OpenAI** (API) | ✅ Streaming | ✅ Function calling | ✅ Native / Tavily / Brave Search | ✅ DALL-E | ✅ |
| **Anthropic** (API) | ✅ Streaming | ✅ Tool use | ✅ Native / Tavily / Brave Search | ❌ | ✅ |
| **OpenRouter** (API) | ✅ Streaming | ✅ Function calling | ✅ Tavily / Brave Search | ❌ | ✅ |
| **Grok** (API) | ✅ Streaming | ✅ Function calling | ✅ Native / Tavily / Brave Search | ❌ | ✅ |
| **OpenCode Zen / Go** (API) | ✅ Streaming | ✅ Function calling | ✅ Tavily / Brave Search | ❌ | ✅ |
| **Local LLM** (LM Studio, vLLM, AnythingLLM) | ✅ Streaming | ✅ Function calling (auto-fallback) | ❌ | ❌ | ✅ |
| **Local LLM** (Ollama, OpenCode) | ✅ Streaming | ❌ (marker mode) | ❌ | ❌ | ✅ |
| **CLI** (Antigravity, Claude, Codex) | ✅ Streaming | ❌ | ❌ | ❌ | ✅ |

Web search defaults to built-in search for supported Gemini text chats and official OpenAI, Anthropic, and Grok APIs. Select Tavily or Brave Search for external search, including compatible gateways. Enable Web search in the chat search menu to use it alongside RAG.

> [!TIP]
> **Multiple providers can be configured simultaneously.** Switch models freely during chat — each provider has its own API key and settings.

> [!TIP]
> **CLI Options** let you use flagship models with just an account - no API key needed!
> - **Antigravity CLI**: Install [Antigravity CLI](https://antigravity.google), run `agy` and authenticate
> - **Claude CLI**: Install [Claude Code](https://github.com/anthropics/claude-code) (`npm install -g @anthropic-ai/claude-code`), run `claude` and authenticate
> - **Codex CLI**: Install [Codex CLI](https://github.com/openai/codex) (`npm install -g @openai/codex`), run `codex` and authenticate

### Gemini Free API Key Tips

- **Rate limits** are per-model and reset daily. Switch models to continue working.
- **Gemma 4** temporarily disables Vault tools when RAG is active. Vault tools are also unavailable with Antigravity CLI, Claude CLI, and local models without tool support.

---

# AI Chat

The AI Chat feature provides an interactive conversation interface with your chosen LLM provider, integrated with your Obsidian vault.

![Chat Interface](docs/images/chat.png)

**Opening Chat:**
- Click chat icon in ribbon
- Command: "LLM Hub: Open chat"
- Toggle: "LLM Hub: Toggle chat / editor"

**Chat Controls:**
- **Enter** - Send message
- **Shift+Enter** - New line
- **Stop button** - Stop generation
- **+ button** - New chat
- **History button** - Load previous chats
- **Expand / shrink button** - Toggle the sidebar between normal and expanded widths
- **Save as note button** - Export compact Markdown; saving the same chat again overwrites its exported note
- **↑ / ↓ in the input** - Recall up to 100 sent prompts across chats and Obsidian restarts. Up recalls history only from the first line and Down advances only from the last line, preserving normal multiline cursor movement. Advancing past the newest entry restores the unsent draft.

## Per-message tool selection

In **Settings → RAG evaluation**, choose a **Decision model** and turn on **Select tools and skills per chat message** (off by default). Web search, Vault tools and RAG search follow your chat selections on every turn. For example, if Vault access is read-only, the chat model can use `read_note` whenever needed. Jev or Gemini keeps every skill, MCP server and OKF bundle you select, including a skill invoked with a slash command. For each message it can add other available skills, configured MCP servers and OKF bundles, and offer JavaScript execution or workflow specification lookup. It sends the indexes of optional OKF bundles to the decision service. Additions apply only to that reply. With a configured decision service, you can also toggle **Automatic tool selection** in the Vault tool menu. With Vault writes enabled, asking to create a skill can select the built-in `skill-creator` even in a new chat. It previews the files and asks for confirmation before saving them. Enable the new skill to apply its `SYSTEM.md` preferences on subsequent turns.

Turn on **Auto-approve note creation and edits** in that menu to skip write confirmations in chat. The initial target, **Any**, covers all locations allowed by the Vault tools. Select a file to limit approval to that file, or a folder to include its subfolders. The input shows the active target, and the selection carries over to the next chat. Deleting, moving, and renaming notes still require confirmation.

Turn off **Open file after applying** in the Vault tools menu to keep your current note in view during AI edits. The edit confirmation dialog shares this setting. It defaults to on.

<img src="docs/images/vault.png" width="501" alt="Vault menu with four access modes, automatic tool selection enabled, read-aloud and past message count">

Routing sends the message, short excerpts from up to two previous messages, attachment names and types, candidate descriptions and optional OKF indexes to the decision service. This also applies when chatting with a local model or CLI and may incur API charges. Typing directly in the Claude terminal bypasses the chat composer and its routing. CLI-native tools are managed by the CLI. If the decision service is unavailable, chat uses the enabled selection.

## Voice Input and Read-Aloud

**Read answers aloud** — Turn on *Read responses aloud* in the Vault tool menu. While it is on, a chip above the input says so and its ✕ switches it off. Each assistant bubble also has a speaker button to read that answer on demand, or stop one mid-sentence. Reading speed is adjustable right under the switch, and in Settings → Chat (0.5x to 5x; how fast a voice actually goes varies by voice - Windows voices typically stop speeding up past about 4x). While reading is on, the system prompt asks the model for a short spoken answer instead of Markdown, headings, lists, code or URLs.

**Send dictated text** — Turn on *Send dictated text automatically* in Settings to submit when pasted or dictated text ends with the send phrase (`send it` in English, editable per language). It works with OS dictation, Aqua Voice and similar tools.

**Voice conversation** — Install [speech-popup](https://github.com/takeshy/speech-popup) and a microphone button appears above the send button. It always just opens the popup, so a popup you closed is one click away. While a conversation runs:

- Speak, then send from the popup. speech-popup marks what it pastes with `⟦voice-chat⟧` (`show --append`), so the chat submits it as your message; an ordinary clipboard paste is left in the composer, and so is one that arrives while an answer is still being generated.
- The answer is read aloud (turned on with the conversation), and the popup reopens about 2.5 seconds after the reading stops, so your own speech is not recorded back.
- Turning read-aloud off with its chip keeps the conversation going: the popup still reopens after each answer, silently.
- **To finish**: say the send phrase without dictating anything else (`I'm done speaking` by default). speech-popup closes as it always does, the chat receives an empty turn and reads it as "I'm done", so nothing has to be clicked. Pressing Enter on an empty popup, the ✕ on the voice conversation chip, and opening another chat end it too.
- Finishing leaves the popup open. What it pastes afterwards keeps its words and loses the marker: the text lands in the composer without being sent, which is how you dictate a long message in several parts and send it yourself.
- If Obsidian's PATH does not find the app, set the full path in Settings → Chat → *speech-popup command*. Failures are reported with the command and its own error.
- On Flatpak Obsidian, allow the host portal once with `flatpak override --user --talk-name=org.freedesktop.Flatpak md.obsidian.Obsidian`, then set the binary's full host path (for example `/home/you/.local/bin/speech-popup`) as the command above; the plugin sends its commands through `flatpak-spawn --host`. Snap has no equivalent portal - use the AppImage or the Flatpak.

[Watch the voice conversation demo on YouTube](https://www.youtube.com/watch?v=w8uyateB-0s)

## Live Voice Conversation

Talk directly with **Gemini** or **OpenAI** by voice. Live has its own provider, model, and voice selection, so you can use it even when normal chat uses OpenRouter, a compatible gateway, a local model, or a CLI. No speech-popup installation is required.

![Live conversation with provider, model, voice, Vault access, RAG, and transcript controls](docs/images/live-conversation.png)

1. In provider settings, enter a **Gemini** or **OpenAI** API key and click **Save**. Verification, fetching models, and enabling text-chat models are optional for Live.
2. Click the **microphone in the chat header**, then choose the Live **Provider**, **Model**, and **Voice**.
3. Choose whether to turn on **Use current chat settings**. Leave it off to configure Live separately, or turn it on to use your chat model, skills, and tools.
4. Click **Start conversation**. Setup closes and the existing chat sidebar shows the transcript as you speak. Use the controls below the messages to **Mute** / **Unmute**, **Stop**, or **End conversation**.

OpenAI defaults to `gpt-realtime-2.1`. Choose `gpt-realtime-2.1-mini` for lower cost. Both use `gpt-live-transcribe` for your speech. For simultaneous speaking and listening, choose `gpt-live-1.2` (billed by duration). With **Use current chat settings** on, GPT-Live sends spoken requests directly to the selected chat model. With it off, voice-only calls use no second model. Enabling standalone Vault, RAG, or web tools adds `gpt-6-luna` charges when GPT-Live delegates work.

<img src="docs/images/llm_live.png" width="600" alt="OpenAI Live with Chat context enabled, Use current chat settings unchecked, and Vault access, Web search, and RAG off">

**Share recent messages only.** In the OpenAI example above, **Chat context** lets Live follow the conversation. Vault reading and writing, Web search, and RAG are all off. Chat skills and MCP servers stay unavailable in this mode.

**Run a skill by voice.** Select the skill in chat, then turn on **Use current chat settings** in **Call settings**. Review the chat model, Vault permissions, auto-approval target, skills, MCP servers, and search settings before starting. For example, with a weekly review skill enabled, say “Run my weekly review workflow.” Live handles the conversation and passes the task to chat, which uses its usual tools and approvals. The models share recent history, and chat sends the text result to the voice provider. Both models may incur charges.

**Show workflow progress** is off by default for each Live call. Turn it on to see the progress window when a skill runs a workflow. Required prompts and approvals still appear, and workflow history is saved either way.

With **Use current chat settings** off, you can choose each Live option independently.

| Option | What it enables |
|--------|-----------------|
| **Chat context** | Include up to 20 recent messages (40,000 characters, or 7,600 UTF-8 bytes for GPT-Live). |
| **Read vault notes** | Read and search notes within **LLM vault tool folders**, including unsaved text in the current Markdown editor. |
| **Write vault notes** | Create notes, append dictation, or edit existing passages in the allowed folders. Off by default. Set auto-approval and its target here or in chat. Other writes show the chat diff dialog. |
| **Web search** | Choose Tavily or Brave Search for either voice provider using the keys saved in Settings → Web search. Google Search is available for Gemini and keeps the transcript in the call. Search is off by default. |
| **RAG** | Search the selected index with its existing Top K and Jev settings. **Works even when Vault file access is off.** Choose **Do not use** to disable RAG. The Vault tool folder list does not filter indexed results. |

Use **Stop** to release the microphone and playback, then **Call settings** to change provider/model/voice, audio devices, or search options before restarting. **End conversation** / **Return to chat** restores the text composer with your draft intact so you can continue by text. Partial speech updates existing chat messages; history is checkpointed during the call and saved when it ends. Normal chat history and encryption settings apply; automatic history off means no automatic disk save. Finish the call before starting or loading a different chat.

You can edit notes, hide the sidebar, or switch to Search/Workflow while the call continues. Use the Obsidian status bar to return to the call or **Stop** it. Closing the LLM Hub view ends the call.

RAG embedding credentials are independent of the Live provider. For example, OpenAI Live can search an index created with Gemini Embedding 2 using the index's embedding key or a registered Gemini key, even if that Gemini provider is disabled for text chat. RAG evaluation uses the selected decision model: Jev with its own key or the configured OpenRouter key, or Gemini Decisions API (fixed to `gemini-decision-2`) with a registered provider key, independently of chat model selections. The call controls show whether RAG was called, its result count, and actual tool errors.

Live connects to the official Gemini/OpenAI APIs using the saved key for the provider selected in the dialog. API charges apply, and the response voice is AI generated. Session setup uses the configured HTTP proxy; realtime audio connects directly to the provider and may be unavailable on networks that require a proxy. Deletion, skills, scripts, and MCP are unavailable in standalone Live. Audio recordings are not saved. Stopping, disconnecting, or closing the view releases microphone and playback resources.

## Web Search

In **Settings → Web search**, choose **Built-in search (default)**, **Tavily**, or **Brave Search**. Existing Tavily/Brave selections are preserved; old empty settings default to built-in search. API keys are retained when switching and follow the credential storage preference. Gemini text chat supports built-in Google Search on Hydrogen, Neon, Argon, Carbon and supported earlier models. The first turn selected for Google Search asks permission to switch that conversation to manual saving. Search suggestions appear with the answer. Gemini workflows, Dashboard, Connect Hub and image generation use external search. Chat, Workflow command nodes (`ragSetting: __websearch__`), Dashboard and Connect Hub use the same selection. External search uses the `web_search` function tool and never falls back to built-in search. Gemini image generation with external search first retrieves references using a text model (up to three searches), including its token usage in the total. Tavily uses basic search; both external providers return up to five results.

API references: [Tavily](https://docs.tavily.com/documentation/api-reference/endpoint/search), [Brave Search](https://api-dashboard.search.brave.com/app/documentation/web-search).

Enable **Web search** in the search menu before sending a prompt. It can be combined with a RAG setting. When enabled for a supported model, Web search is available on every turn, including when per-message tool selection is on. Source links are retained in chat history. External search fees are billed by Tavily or Brave Search and are separate from AI token-cost estimates.

## Slash Commands

Create reusable prompt templates triggered by `/`:

- Define templates with `{selection}` (selected text) and `{content}` (active note)
- Optional model and search override per command
- Type `/` to see available commands

**Default:** `/infographic` - Converts content to HTML infographic

![Infographic Example](docs/images/chat_infographic.png)

## @ Mentions

Reference files and variables by typing `@`:

- `{selection}` - Selected text
- `{content}` - Active note content
- Vault notes and PDFs - Browse and insert as `[[vault-relative/path]]`

Select text in a note and focus an empty chat input to insert `{selection}` automatically. Type your request after it, or delete it to leave the selection out. Hover over the highlighted `{selection}` to preview the first 48 characters of the selected text.

> [!NOTE]
> **How `{selection}` and `{content}` work:** When you switch from Markdown View to Chat View, the selection would normally be cleared due to focus change. To preserve your selection, the plugin captures it when switching views and highlights the selected area with a background color in the Markdown View. The `{selection}` option only appears in @ suggestions when text was selected.
>
> Both `{selection}` and `{content}` are intentionally **not expanded** in the input area—since the chat input is compact, expanding long text would make typing difficult. The content is expanded when you send the message, which you can verify by checking your sent message in the chat.

> [!NOTE]
> Selecting a file with `@` inserts a visible wikilink. Sent chat messages retain the original references, including paths with spaces and multiple files. Only the model request adds type and byte size beside each tool-readable reference; file contents and reading instructions are not added to the displayed message. You can also type `[[Note]]`, `[[folder/Note.md]]`, or `@folder/Note.md` (full vault-relative path). On send, references are resolved to exact paths, with file type and byte size taken from vault metadata without reading the body. With Vault tools enabled, the model is instructed to fetch contents using `read_note`; this requires tool calling support. Avoiding automatic full-file expansion prevents large files from consuming excessive tokens and keeps chat history readable instead of filling messages with long file contents. The model can read text by line range (`startLine` / `endLine`) or PDFs by page range (`startPage` / `endPage`). When Vault tools are disabled or a CLI mode restricts vault tools, the text is included directly instead. Explicit references outside the allowed vault tool folders are also inlined. References do not appear as attachment chips. Use the attachment button to supply content directly regardless of Vault tool settings.

`read_note` accepts inclusive, 1-based `startLine` / `endLine` ranges for text files, for example `{"fileName":"Notes/Large Note.md","startLine":100,"endLine":150}`. Results include the selected range and total line count so the model can request additional lines as needed. Omitting `startLine` starts at line 1; omitting `endLine` reads to the end. Omitting both preserves full-text reads subject to the configured note character limit. PDFs use `startPage` / `endPage`; line and page ranges cannot be combined.

## File Attachments

Attach files directly: Images (PNG, JPEG, GIF, WebP), PDFs, Text files

Attaching a file or pasting an image inserts a reference such as `[Image 1]`, `[PDF 1]` or `[File 1]` at the cursor. For example, ask `Compare [Image 1] with [Image 2]`. Select an attachment chip to insert its reference again. Removing the chip also removes its references from the draft.

Gemini can use an earlier PDF or image through its conversation ID. When the plugin resends local history, it includes attachments from the messages within the replay limit. With Ollama, images are sent directly and PDFs use their extractable text.

## Function Calling (Vault Operations)

The AI can interact with your vault using these tools:

| Tool | Description |
|------|-------------|
| `read_note` | Read note content |
| `create_note` | Create new notes |
| `propose_edit` | Edit with confirmation dialog |
| `propose_delete` | Delete with confirmation dialog |
| `bulk_propose_edit` | Bulk edit multiple files with selection dialog |
| `bulk_propose_delete` | Bulk delete multiple files with selection dialog |
| `search_notes` | Search vault by name or content |
| `list_notes` | List notes in folder |
| `rename_note` | Rename/move notes |
| `create_folder` | Create new folders |
| `list_folders` | List folders in vault |
| `get_active_note_info` | Get info about active note |
| `bulk_propose_rename` | Bulk rename multiple files with selection dialog |

### Vault Tool Mode

When the AI handles notes in Chat, it uses Vault tools. Control which vault tools the AI can use via the Database icon (📦) below the attachment button:

| Mode | Description | Tools Available |
|------|-------------|-----------------|
| **Vault: All** | Full vault access | All tools |
| **Vault: No search** | Exclude search tools | All except `search_notes`, `list_notes` |
| **Vault: Read only** | Search and read without file changes | `read_note`, `read_timeline`, `search_notes`, `list_notes`, `list_folders`, `get_active_note_info` |
| **Vault: Off** | No vault access | None |

Chat remembers the last mode you chose in the Vault menu across new chats, model changes, reopening the view, and Obsidian restarts. The initial mode is **All**. Model restrictions and slash commands only override your choice temporarily.

In the Database icon menu, **Past messages to resend (0-99)** sets how many earlier messages the plugin includes when sending local history. At **0**, Gemini receives only the current message and its attachments, without a previous interaction ID. At **1–99**, Gemini Interactions uses the latest assistant response’s ID when available, even if the conversation exceeds the selected count. This also applies when a turn uses automatic tool and skill selection or native Google Search has disabled local autosave for the chat. The value is saved for the workspace.

**When to use each mode:**

- **Vault: All** - Default mode for general use. The AI can read, write, and search your vault.
- **Vault: No search** - Use when you already know the target file. This avoids redundant vault searches, saving tokens and improving response time.
- **Vault: Read only** - Search and read notes without creating, editing, deleting, or renaming files. External MCP and skill tools retain their own permissions.
- **Vault: Off** - Use when you don't need vault access at all.

**Vault mode by model**

| Condition | Effective mode |
| --- | --- |
| Antigravity CLI, Claude CLI, local models without tool support, image generation models | Off |
| Gemma 4 with RAG enabled | Off until you disable RAG |
| Other text models, including Codex CLI | Last manual choice |

If a local model rejects tool calls, LLM Hub remembers that restriction for the model. To retry after changing the model or server, choose **Settings → Local LLM → Re-enable tools**.

**LLM vault tool folders:**

In **Settings → Workspace → LLM vault tool folders**, you can limit which vault folders LLM-driven vault tools may access. This applies to API providers and tools-capable Local LLMs, including LLM-triggered skill workflows. Leave the list empty to allow the whole vault. CLI models are not restricted by this setting because they do not use these vault tools.

## Safe Editing

When AI uses `propose_edit`:
1. A confirmation dialog shows the proposed changes
2. Click **Apply** to write changes to the file
3. Click **Discard** to cancel without modifying the file

> Changes are NOT written until you confirm.

## Edit History

Track and restore changes made to your notes:

- **Automatic tracking** - All AI edits (chat, workflow) and manual changes are recorded
- **File menu access** - Right-click on a markdown file to access:
  - **Snapshot** - Save current state as a snapshot
  - **History** - Open edit history modal


- **Command palette** - Also available via "Show edit history" command
- **Diff view** - See exactly what changed with color-coded additions/deletions
- **Restore** - Revert to any previous version with one click
- **Copy** - Save a historical version as a new file (default name: `{filename}_{datetime}.md`)
- **Resizable modal** - Drag to move, resize from corners

**Diff display:**
- `+` lines existed in the older version
- `-` lines were added in the newer version

**How it works:**

Edit history uses a snapshot-based approach:

1. **Snapshot creation** - When a file is first opened or modified by AI, a snapshot of its content is saved
2. **Diff recording** - When the file is modified, the difference between the new content and the snapshot is recorded as a history entry
3. **Snapshot update** - The snapshot is updated to the new content after each modification
4. **Restore** - To restore to a previous version, diffs are applied in reverse from the snapshot

**When history is recorded:**
- AI chat edits (`propose_edit` tool)
- Workflow note modifications (`note` node)
- Manual saves via command
- Auto-detection when file differs from snapshot on open

**Storage:** Edit history is stored in memory and cleared on Obsidian restart. Obsidian's built-in file recovery covers persistent version tracking.

![Edit History Modal](docs/images/edit_history.png)

## MCP Servers

MCP (Model Context Protocol) servers provide additional tools that extend the AI's capabilities beyond vault operations.

**Two transport modes are supported:**

**HTTP (Streamable HTTP):**

1. Open plugin settings → **MCP Servers** section
2. Click **Add server** → select **HTTP**
3. Enter server name and URL
4. Configure optional headers (JSON format) for authentication
5. Click **Test connection** to verify and retrieve available tools
6. Save the server configuration

**Stdio (Local process):**

1. Open plugin settings → **MCP Servers** section
2. Click **Add server** → select **Stdio**
3. Enter server name and command (e.g., `npx -y @modelcontextprotocol/server-filesystem /path/to/dir`)
4. Configure optional environment variables (JSON format)
5. Click **Test connection** to verify and retrieve available tools
6. Save the server configuration

You can paste a full command line into **Command**; inline arguments are prepended to the **Arguments** field. Quote paths or arguments containing spaces, for example `"C:\Program Files\nodejs\node.exe" "C:\my app\server.js"`. Backslashes in Windows paths are preserved. During **Test connection**, editing and saving are disabled. Failed checks keep the dialog open with the launch or connection error; timeout errors include recent stderr output. Failed handshakes stop the child process.

> **Note:** Stdio transport launches a local process and is desktop-only. Test connection is required before saving.

![MCP Server Settings](docs/images/setting_mcp.png)

**Using MCP tools:**

- **In Chat:** Click **+** in the row with the sparkles icon to select skills and MCP servers. Filter the list by **All**, **Skills** or **MCP**. Changing the filter preserves your selections. Images returned by MCP tools appear in the chat as soon as they arrive and remain in saved chat history. With a vision-capable model, chat can analyze images returned by an MCP tool in the same turn.
- **In Workflows:** Set `saveImageTo: photo` on the HTTP `mcp` node and `attachments: photo` on the next `command` node to send the returned images to a vision model. Use `saveTo` for the returned text. To save files directly to the vault, set `saveFileTo: files` on the MCP node, followed by a `file-save` node with `source: files` and `path: Exports/`. This also reads resource links through the same MCP server.

<img src="docs/images/mcp_skills.png" width="491" alt="Skill and MCP selector with a search field and All, Skills and MCP filters">

**Tool approval:** By default, each call shows the server name, tool name, and arguments. Choose **Allow once**, **Always allow this tool**, or **Deny**; closing the dialog denies the call. In each server’s settings, enable **Always approve** to skip all confirmations, or remove a tool from the allowed list and save to require approval again. Unsaved servers only support one-time approval.

Workflow `mcp` and `command` nodes can set `confirm: "false"` to skip MCP approval for that node, including automatic execution. The node editor exposes this as **Confirm MCP tool calls**. Later interactive calls from MCP Apps still follow server approval settings. For `command` nodes, `vaultTools: "readOnly"` limits built-in Vault tools to search and reading; it does not control external MCP permissions.

**Tool hints:** After successful connection test, available tool names are saved and displayed in both settings and chat UI for easy reference.

### MCP Apps (Interactive UI)

Some MCP tools return interactive UI that allows you to interact with the tool results visually. This feature is based on the [MCP Apps specification](https://github.com/anthropics/anthropic-cookbook/tree/main/misc/mcp_apps).


**How it works:**

- When an MCP tool returns a `ui://` resource URI in its response metadata, the plugin fetches and renders the HTML content
- The UI is displayed in a sandboxed iframe for security (`sandbox="allow-scripts allow-forms"`)
- Interactive apps can call additional MCP tools and update context through a JSON-RPC bridge

**In Chat:**
- MCP Apps appear inline in assistant messages with an expand/collapse button
- Click ⊕ to expand the app to full screen, ⊖ to collapse

**In Workflows:**
- MCP Apps are displayed in a modal dialog during workflow execution
- The workflow pauses to allow user interaction, then continues when the modal is closed

> **Security:** All MCP App content runs in a sandboxed iframe with restricted permissions. The iframe cannot access the parent page's DOM, cookies, or local storage. Only `allow-scripts` and `allow-forms` are enabled.

## Agent Skills

Extend the AI with custom instructions, reference materials, and executable workflows. Skills follow the industry-standard agent skills pattern (e.g., [OpenAI Codex](https://github.com/openai/codex) `.codex/skills/`).

- **Built-in skills** - Obsidian-specific knowledge (Markdown, Canvas, Bases) included out of the box. Based on [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills)
- **Custom instructions** - Define domain-specific behavior via `SKILL.md` files
- **Reference materials** - Include style guides, templates, and checklists in `references/`
- **Workflow integration** - Skills can expose workflows as function calling tools
- **Script execution** - Skills can expose scripts (`.sh`, `.py`, `.js`, `.ts`, `.rb`) as function calling tools (desktop only)
- **Slash command** - Type `/folder-name` to instantly invoke a skill and send
- **CLI mode support** - Skills work with Antigravity CLI, Claude CLI, and Codex CLI backends
- **Selective activation** - Choose which skills are active per conversation

Create skills the same way as workflows — select **+ New (AI)**, check **"Create as agent skill"**, and describe what you want. The AI generates both the `SKILL.md` instructions and the workflow.

> **For setup instructions and examples, see [Agent Skills](docs/okf/llm-hub-help/features/agent-skills.md)**

## Ontologies

An ontology defines concepts and the rules that connect them. In the [member discount sample](docs/examples/member-discount.md), an order qualifies if it totals at least ¥3,000 and the buyer has an active membership and at least five purchases.

**Try the sample without AI**

1. Download the raw Markdown file from the link above and save it in the **Knowledge folder** (default `Knowledge/`) or a subfolder. Keep its `type: Ontology` frontmatter. The same folder is used for OKF bundles. You can select ontologies even with OKF disabled.
2. Click **+** next to **Knowledge** in chat, choose **Ontologies**, and select **Member discount**. You can select multiple notes.
3. Click the selected name below the chat input. The diagram shows the OWL rules in the note’s JSON-LD block (`jsonld`). Use **Edit comments** to add a note (`rdfs:comment`) to the whole ontology or to any concept. Comments do not affect the verdict.

<img src="docs/images/ontology-graph.png" alt="The discount rule links an eligible order to a preferred member and shows both sets of conditions" width="544">

The dialog automatically runs the tests (`individuals`) and compares them with the expected results (`expected`) on your device. All five checks in the sample match. Each `json` test block is independent, so cases can reuse IDs.

<img src="docs/images/ontology-tests.png" alt="Five matching results, including an ineligible order and an order with missing information" width="544">

Select the **Preferred member** row for `ren` to see that the purchase count is missing. Enter `5` and click **Try value** to see the result without changing the test data.

<img src="docs/images/ontology-reason.png" alt="Ren’s purchase count is missing, so membership in the preferred group is unknown." width="544">

In **Diagram**, click the order total condition `≥ 3000`, change it to `2999` and click **Apply**. Expected results stay fixed. Only `orderB` changes to **Applies** and shows ✗.

Under **Test cases**, select **Duplicate** and edit the inputs and expectations on a card. You can also edit the **JSON** directly. Check any expectations generated by **＋ Add boundary tests** against your requirements. Choose **Review changes** → **Overwrite file** to save diagram or card edits. Close without saving to discard them.

**Use or create rules in chat**

Use a chat model that supports tool calls. With the sample selected, ask “Aki has an active membership and five purchases. Does a ¥4,500 order qualify for the discount?”

- **Standalone note** — Under **Knowledge → + → Create an ontology**, choose **Draft with AI**. This enables the `ontology` skill. Describe your rules, send the message, then choose **Review and save** on the validation card and **Save and use in chat**.
- **OKF bundle** — Select the bundle under **Knowledge → + → OKF**, enable `okf-ontology`, and ask it to build rules from the bundle’s documents and cite the sources. Save the validated document as `ontology.md` beside the bundle’s `index.md`.
- **Update rules** — Select the ontology under **Knowledge** and ask for a revision. Click **Review and save** on the validation card, select the file under **Save to**, then click **Review changes**. Check the rules and tests before clicking **Overwrite file**.
- **Overview** — Choose **Show ontology overview** to see how concepts connect. **Export to Canvas** saves a new `.canvas` beside the source file. Choosing a result for color coding also includes its individuals and values in the export.
- **Right-click shortcuts** — Right-click a note in the File explorer to use, validate, test, view or generate an ontology. **Generate an ontology from this note** fills the chat input for you to review and send. In the Markdown editor, these actions appear only in notes with `type: Ontology` or a valid ontology definition in a code block.

Both skills ask the model to include boundary tests and expected results. Tests are optional, so check that the draft includes both blocks before saving. Here’s a prompt for a new standalone note.

> Orders of ¥5,000 or more qualify for free shipping. Create the ontology and include tests for ¥4,999, ¥5,000 and a missing total. The expected results are “Does not apply”, “Applies” and “Unknown”, in that order.

For the full illustrated walkthrough (rule diagrams, comments, local testing, and chat integration), see the [Ontology Guide](https://takeshy.github.io/obsidian-llm-hub-common/#/guides/ontology).

---

# Discord Integration

Connect your Obsidian vault's LLM to Discord as a chat bot. Users can chat with the AI, switch models, use RAG search, and activate slash commands — all from Discord.

## Setup

### 1. Create a Discord Bot

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** → enter a name → **Create**
3. Go to **Bot** in the left sidebar
4. Click **Reset Token** → copy the bot token (you'll need this later)
5. Under **Privileged Gateway Intents**, enable **Message Content Intent** (required to read message text)

### 2. Invite the Bot to Your Server

1. Go to **OAuth2** in the left sidebar
2. Under **OAuth2 URL Generator**, select the **bot** scope
3. Under **Bot Permissions**, select:
   - **Send Messages**
   - **Read Message History**
4. Copy the generated URL and open it in your browser
5. Select a server and authorize the bot

### 3. Configure in Obsidian

1. Open **LLM Connect Hub** settings → **Discord**
2. Paste the bot token and click **Verify token**
3. Enable the connection and click **Save and reconnect**

## Configuration Options

| Setting | Description | Default |
|---------|-------------|---------|
| **Enabled** | Toggle Discord bot on/off | Off |
| **Bot Token** | Discord bot token from Developer Portal | — |
| **Respond to DMs** | Whether the bot responds to direct messages | On |
| **Require @mention** | In server channels, only respond when @mentioned (DMs always respond) | On |
| **Allowed Channel IDs** | Comma-separated channel IDs to restrict (empty = all channels) | empty |
| **Allowed User IDs** | Comma-separated user IDs to restrict (empty = all users) | empty |
| **Model Override** | Specify which model to use for Discord (empty = current selected model) | empty |
| **System Prompt Override** | Custom system prompt for Discord conversations | empty |
| **Max Response Length** | Maximum characters per message (1–2000, Discord's limit) | 2000 |

> [!TIP]
> **Finding Channel/User IDs:** In Discord, enable **Developer Mode** (Settings → Advanced → Developer Mode). Then right-click a channel or user and select **Copy ID**.

## Bot Commands

Users can interact with the bot using these commands in Discord:

| Command | Description |
|---------|-------------|
| `!model` | List available models |
| `!model <name>` | Switch to a specific model for this channel |
| `!rag` | List available RAG settings |
| `!rag <name>` | Switch to a specific RAG setting for this channel |
| `!rag off` | Disable RAG for this channel |
| `!skill` | List available slash commands |
| `!skill <name>` | Activate a slash command (may require follow-up message) |
| `!research <query>` | Run Gemini Deep Research (background, may take several minutes) |
| `!discuss <theme>` | Start AI Discussion with configured participants (background) |
| `!reset` | Clear conversation history for this channel |
| `!help` | Show help message |

## Features

- **Multi-provider support** — Works with all configured LLM providers (Gemini, OpenAI, Anthropic, OpenRouter, Grok, CLI, Local LLM)
- **Per-channel state** — Each Discord channel maintains its own conversation history, model selection, and RAG setting
- **Vault tools** — AI can read, write, and search notes based on your plugin settings, including the Workspace LLM vault tool folder limit
- **RAG integration** — Semantic search can be enabled per channel via `!rag` command
- **Slash commands** — Activate plugin slash commands via `!skill`
- **Deep Research** — Run Gemini Deep Research via `!research` command. Runs in the background so you can continue chatting while it works. Results are posted to the channel when complete (requires Gemini API key)
- **Long message splitting** — Responses exceeding Discord's 2000-char limit are automatically split at natural break points
- **Conversation memory** — Per-channel history (max 20 messages, 30-minute TTL)
- **Auto-reconnect** — Recovers from connection drops with exponential backoff

> [!NOTE]
> Conversation history is kept in memory only and is cleared when the bot disconnects or Obsidian restarts.

---

# Workflow Builder

Build automated multi-step workflows directly in Markdown files. **No programming knowledge required** - just describe what you want in natural language, and the AI will create the workflow for you.

![Visual Workflow Editor](docs/images/visual_workflow.png)

## Branching with AI decisions

Choose **Boolean, Noul, Score, Choice, or Multiple questions**. Score/Noul preserve raw numbers and branch at a threshold; Choice routes each choice to its own node. Multiple questions share one API request and save named JSON results for later conditions such as `{{result.urgency}} >= 1.5`. See the [node reference](docs/okf/llm-hub-help/features/workflow-nodes.md#decision-branching) for configuration and examples.

A `decision` node evaluates `input` using its `prompt`, then follows `trueNext` or `falseNext`. Both fields support `{{variables}}`; for Boolean, optional `saveTo` stores `"true"` or `"false"`. Omit `model` to use the configured decision model, or choose a registered Jev/Gemini service in the node editor. Gemini always uses `gemini-decision-2`, independently of chat model selection. API failures, invalid responses, and cancellation stop execution without selecting a branch. Cloud API charges apply.

```hub-workflow
name: Decision routing
nodes:
  - id: input
    type: variable
    name: text
  - id: judge
    type: decision
    prompt: "Does this message request urgent action?"
    input: "{{text}}"
    saveTo: isUrgent
    trueNext: urgent
    falseNext: normal
  - id: urgent
    type: dialog
    message: "Urgent request"
    next: end
  - id: normal
    type: dialog
    message: "Normal request"
    next: end
```

## AI-Powered Workflow & Skill Creation

**You don't need to learn YAML syntax or node types.** Simply describe your workflow in plain language:

1. Open the **Workflow** tab in the plugin sidebar
2. Select **+ New (AI)** from the dropdown
3. Describe what you want: *"Create a workflow that summarizes the selected note and saves it to a summaries folder"*
4. Check **"Create as agent skill"** if you want to create an agent skill instead of a standalone workflow
5. Click **Generate** - the AI creates the complete workflow

![Create Workflow with AI](docs/images/create_workflow_with_ai.png)

**Modify existing workflows the same way:**
1. Load any workflow
2. Click the **AI Modify** button
3. Describe changes: *"Add a step to translate the summary to Japanese"*
4. Review and apply


## Available Node Types

27 node types are available for building workflows:

| Category | Nodes |
|----------|-------|
| Variables | `variable`, `set` |
| Control | `if`, `decision`, `ontology`, `while` |
| LLM | `command` |
| Data | `http`, `json`, `script`, `shell` |
| Notes | `note`, `note-read`, `note-search`, `note-list`, `folder-list`, `open` |
| Files | `file-explorer`, `file-save` |
| Prompts | `prompt-file`, `prompt-selection`, `dialog` |
| Composition | `workflow` |
| External | `mcp`, `obsidian-command` |
| RAG | `rag-sync` |
| Utility | `sleep` |

The `ontology` node evaluates a vault ontology locally with onto-ts. It can branch on entailed, refuted or unknown and choose a single matching action from a list.

> **For detailed node specifications and examples, see [Workflow Nodes](docs/okf/llm-hub-help/features/workflow-nodes.md)**

## Hotkey Mode

Assign keyboard shortcuts to run workflows instantly:

1. Open the workflow file (the filename becomes the hotkey's display name)
2. Click the keyboard icon (⌨️) in the Workflow panel footer
3. Go to Settings → Hotkeys → search "Workflow: [filename]"
4. Assign a hotkey (e.g., `Ctrl+Shift+T`)

When triggered by hotkey:
- `prompt-file` uses the active file automatically (no dialog)
- `prompt-selection` uses the current selection, or full file content if no selection

## Event Triggers

Workflows can be automatically triggered by Obsidian events:

![Event Trigger Settings](docs/images/event_setting.png)

| Event | Description |
|-------|-------------|
| Startup | Triggered once when the Obsidian workspace is ready |
| File Created | Triggered when a new file is created |
| File Modified | Triggered when a file is saved (debounced 5s) |
| File Deleted | Triggered when a file is deleted |
| File Renamed | Triggered when a file is renamed |
| File Opened | Triggered when a file is opened |

**Event trigger setup:**
1. Open the workflow file (the filename is used as the trigger's display name)
2. Click the zap icon (⚡) in the Workflow panel footer
3. Select which events should trigger the workflow
4. Optionally add a file pattern filter

**File pattern examples:**
- `**/*.md` - All Markdown files in any folder
- `journal/*.md` - Markdown files in journal folder only
- `*.md` - Markdown files in root folder only
- `**/{daily,weekly}/*.md` - Files in daily or weekly folders
- `projects/[a-z]*.md` - Files starting with lowercase letter

**Event variables:** When triggered by an event, these variables are set automatically:

| Variable | Description |
|----------|-------------|
| `_eventType` | Event type: `startup`, `create`, `modify`, `delete`, `rename`, `file-open` |
| `_eventFilePath` | Path of the affected file |
| `_eventFile` | JSON with file info (path, basename, name, extension) |
| `_eventFileContent` | File content (for create/modify/file-open events) |
| `_eventOldPath` | Previous path (for rename events only) |

> **Note:** `prompt-file` and `prompt-selection` nodes automatically use the event file when triggered by events. `prompt-selection` uses the entire file content as the selection.

Startup triggers have no event file, and their optional file pattern is ignored.

### Example: Sync Local RAG on Startup

Use a `rag-sync` node with a Startup event trigger to refresh a Local RAG index automatically whenever the Obsidian workspace becomes ready. The node performs a full incremental sync using the target folders, exclusion patterns, and embedding configuration from the selected RAG setting.

1. Create a workflow containing a `rag-sync` node and select the RAG setting to sync.
2. Open the event trigger settings from the zap icon (⚡), enable **Startup**, and save.
3. Restart or reload Obsidian. Open the workflow history to confirm the sync result, including embedded, skipped, removed, and failed files.

![Local RAG sync workflow](docs/images/rag_workflow.png)

![Startup event trigger for Local RAG sync](docs/images/rag_event.png)

![Local RAG sync execution result](docs/images/rag_workflow_execution_log.png)

---

# LLM Connect Hub (Discord and Kakeratta)

Discord integration has been separated from LLM Hub into the [LLM Connect Hub Obsidian plugin](https://community.obsidian.md/plugins/llm-connect-hub). LLM Connect Hub connects to [Discord](https://discord.com/) and [Kakeratta](https://kakeratta.net/lp/), using the models, RAG, skills, and Vault tools exposed by LLM Hub. Enable both plugins.

On first connection, LLM Connect Hub copies any legacy Discord and Kakeratta settings and credentials, saves them, then stops the old connections. Review the migrated values in LLM Connect Hub settings.

For Kakeratta, each persona ID can select an answer model, Vault folders to read, a RAG setting, and folder skills. Vault tools are limited to the selected folders and disabled when the list is empty. Scoped Vault research requires an API model. RAG searches the selected index independently of the Vault folder list. Skill scripts and workflows are disabled for Kakeratta. See the [LLM Connect Hub setup guide](https://github.com/takeshy/obsidian-llm-connect-hub/blob/main/README.md).

---

# Dashboard Hub Integration

Dashboard functionality is provided by the separate [Dashboard Hub](https://github.com/takeshy/obsidian-dashboard-hub) plugin. When both plugins are enabled, LLM Hub supplies Dashboard Hub with its configured AI models, Chat handoff, Base generation, text rewriting, and Workflow generation/execution. Dashboard Hub also contributes its `dashboard` Agent Skill to LLM Hub at runtime.

See the [Dashboard Hub documentation](https://github.com/takeshy/obsidian-dashboard-hub/blob/main/docs/dashboard.md) for dashboard features, widgets, storage, and schema details.

---

# Accounting integration

Configure Gemini Decision 2, Jev via OpenRouter or Jev via TypeSafe in LLM Hub. In Accounting, open **Settings → Accounting → Decisions API**, choose the model and account, then save. The plugin can classify manual entries, receipt items and CSV descriptions. LLM Hub handles the API request and keeps the key. Classification may incur charges. You can use this integration without installing Discussion Hub.

# Discussion Hub Integration

AI Discussion is provided by the separate [Discussion Hub](https://github.com/takeshy/obsidian-discussion-hub) plugin. When both plugins are enabled, LLM Hub supplies Discussion Hub with its configured API, CLI, and local text models. Models contributed by Gemini Helper and Local LLM Hub can participate in the same discussion.

See the [Discussion Hub documentation](https://github.com/takeshy/obsidian-discussion-hub) for discussion features, configuration, and usage details.

---

# Common

## Supported Models

### Gemini

| Model | Description |
|-------|-------------|
| Gemini 3.1 Pro Preview | Latest flagship model, 1M context (recommended) |
| Gemini 3.1 Pro Preview (Custom Tools) | Optimized for agentic workflows with custom tools and bash |
| Gemini 3.8 Flash | Latest fast model, 1M context (recommended) |
| Gemini 3.5 Flash Lite | Latest fast, low-cost model with 1M context |
| Gemini 3 Pro (Image) | Pro image generation, 4K |
| Gemini 3.1 Flash (Image) | Fast, low-cost image generation |
| Gemma 4 | Free, function calling and RAG are mutually exclusive |

> **Thinking mode:** For supported OpenAI and Gemini API models, choose the reasoning effort beside the model picker. `default` leaves the choice to the provider, while `none` is available when the model can disable reasoning. Gemini models that cannot fully disable thinking expose their lowest supported effort instead. Prompts no longer change the effort automatically.

### OpenAI

| Model | Description |
|-------|-------------|
| GPT-6 Astra | Most capable model for complex end-to-end work |
| GPT-5.6 Sol | Highest-quality GPT-5.6 tier; web search live-tested |
| GPT-5.6 Terra | Balanced GPT-5.6 tier |
| GPT-5.6 Luna | Fast, economical GPT-5.6 tier |
| GPT-5.4 | Earlier flagship model |
| GPT-5.4-mini | Cost-effective mid-tier model |
| GPT-5.4-nano | Lightweight, fast model |
| O3 | Reasoning model |
| DALL-E 3 / DALL-E 2 | Image generation |

### Anthropic

| Model | Description |
|-------|-------------|
| Claude Opus 5 | Complex agentic coding and enterprise work; adaptive thinking |
| Claude Opus 4.8 | Advanced reasoning and agentic work; web search live-tested |
| Claude Sonnet 5 | Balanced frontier model; web search live-tested |
| Claude Fable 5 | Advanced model; web search live-tested |
| Claude Opus 4.6 | Most capable model, extended thinking |
| Claude Sonnet 4.6 | Balanced performance and cost |
| Claude Haiku 4.5 | Fast, lightweight model; web search live-tested |

### OpenRouter / Grok / Custom

Configure any OpenAI-compatible endpoint with custom base URL and models. OpenRouter provides access to hundreds of models from various providers.

### OpenCode Zen / Go

OpenCode offers two hosted gateways from the same account, both selectable from the provider dropdown:

- **OpenCode Zen** (`https://opencode.ai/zen`) — pay-per-use, includes several free models (Big Pickle, MiniMax M2.5 Free, etc.) and a broad model catalog (Claude, GPT-5.x, and more). Exposes OpenAI-compatible `/v1/models` + `/v1/chat/completions`, so models are listed automatically.
- **OpenCode Go** (`https://opencode.ai/zen/go`) — $5/first month, $10/month subscription with curated coding models (Grok, GLM, Kimi, DeepSeek, MiMo, MiniMax, Qwen, and more). The plugin fetches its live `/v1/models` catalog during Verify, so newly added and retired models are reflected automatically.

### Local LLM

Connect to locally running models via Ollama, LM Studio, vLLM, AnythingLLM, or the OpenCode local server. Models are auto-detected from the running server.

## Installation

### Community Plugins (Recommended)

1. Open **Settings → Community plugins** in Obsidian
2. Select **Browse** and search for **LLM Hub**
3. Select **Install**, then **Enable**

### Manual
1. Download `main.js`, `manifest.json`, `styles.css` from releases
2. Create `llm-hub` folder in `.obsidian/plugins/`
3. Copy files and enable in Obsidian settings

### From Source
```bash
git clone https://github.com/takeshy/obsidian-llm-hub
cd obsidian-llm-hub
npm install
npm run build
```

## Configuration

### API Providers

Add one or more API providers in plugin settings. Each provider has its own API key and model selection.

Click **Verify** to refresh the model list, or use **Add model manually** to enter an exact model ID, including provider suffixes such as `:nitro` or `:floor`. Added models are enabled automatically and kept when you verify again. Uncheck a model to disable it, or use its trash icon to remove a manual entry. Click **Save** to keep your changes.

Built-in model suggestions appear after a successful model fetch. Before that, the settings show a connection verification prompt. Changing the provider type clears the previous provider's model selection and requires verification again.

| Provider | Get API Key |
|----------|-------------|
| Gemini | [ai.google.dev](https://ai.google.dev) |
| OpenAI | [platform.openai.com](https://platform.openai.com) |
| Anthropic | [console.anthropic.com](https://console.anthropic.com) |
| OpenRouter | [openrouter.ai](https://openrouter.ai) |
| Grok | [console.x.ai](https://console.x.ai) |
| OpenCode Zen | [opencode.ai](https://opencode.ai) |
| OpenCode Go | [opencode.ai](https://opencode.ai) |

You can also add custom OpenAI-compatible endpoints.

![Basic Settings](docs/images/setting_basic.png)

### Proxy

Route all API requests through an HTTP CONNECT proxy for corporate gateway environments. See [Proxy Settings](docs/okf/llm-hub-help/operations/proxy.md) for details.

### Local LLM

Connect to locally running LLM servers:

1. Start your local server (Ollama, LM Studio, vLLM, AnythingLLM, or OpenCode)
2. Enter the server URL in plugin settings
3. Click "Verify" to detect available models

> [!NOTE]
> **LM Studio / vLLM / AnythingLLM** local LLMs use OpenAI-style function calling for vault tools — enabled by default for tools-capable models. If a model rejects the first tools request it is auto-flagged and downgraded to marker-based skill mode for subsequent turns; clear the flag in **Settings → Local LLM → Re-enable tools** to retry.
>
> These tools follow **Settings → Workspace → LLM vault tool folders**, the same folder limit used for API providers and LLM-triggered skill workflows.
>
> **Ollama** and **OpenCode (Local)** still use marker mode only. Use workflows or RAG for note operations with those frameworks.

#### OpenCode Local Server

The OpenCode framework connects to a local `opencode serve` instance, which exposes its own HTTP API instead of the OpenAI-compatible `/v1/chat/completions` shape. Streaming uses the server's `/global/event` SSE endpoint.

##### macOS / Linux

1. Install the OpenCode CLI:
   ```bash
   curl -fsSL https://opencode.ai/install | bash
   ```
2. Start the server:
   ```bash
   opencode serve
   ```
   It listens on `http://localhost:4096` by default.
3. In plugin settings → **Local LLM**, select **OpenCode (Local)**, keep the default URL (`http://localhost:4096`), and click **Fetch models**.
4. Models are listed as `<providerID>/<modelID>` (e.g. `google/gemini-flash-lite-latest`). Pick one and save.

##### Windows (WSL)

OpenCode [recommends WSL](https://opencode.ai/docs/ja/windows-wsl) on Windows for file-system performance and tool compatibility. Since Obsidian runs on the Windows host, the server must be bound to a reachable interface and — because it becomes accessible from outside WSL — **protected with a password**.

1. Install WSL (Microsoft's [official guide](https://learn.microsoft.com/windows/wsl/install)) and open a WSL terminal.
2. Inside WSL, install OpenCode:
   ```bash
   curl -fsSL https://opencode.ai/install | bash
   ```
3. Start the server bound to all interfaces, with a password:
   ```bash
   OPENCODE_SERVER_PASSWORD='your-password' opencode serve --hostname 0.0.0.0 --port 4096
   ```
   WSL2 forwards `localhost` to the Windows host automatically, so from Obsidian the URL is `http://localhost:4096`. If that doesn't resolve, run `hostname -I` in WSL and use `http://<wsl-ip>:4096` instead.
4. In plugin settings → **Local LLM** → **OpenCode (Local)**:
   - **Base URL**: `http://localhost:4096` (or the WSL IP)
   - **Username**: `opencode` (default; override with `OPENCODE_SERVER_USERNAME` if you set one)
   - **Password**: the value of `OPENCODE_SERVER_PASSWORD`

   Click **Fetch models**, pick a `<providerID>/<modelID>` model, and save.

### CLI Mode (Antigravity / Claude / Codex)

**Antigravity CLI:**
1. Install [Antigravity CLI](https://antigravity.google)
2. Authenticate with `agy`
3. Click "Verify" in Antigravity CLI section

Chat requires an `agy` version that supports `--input-format stream-json`. The first turn sends the selected number of previous messages. While Antigravity answered the last turn, the next one resumes its own conversation and sends only the new message with the current instructions. After another provider's reply, a failed turn, or with chat routing on, it starts a new conversation from the history instead. In chats with automatic saving disabled after Google Search, the earlier conversation is not sent, because the CLI keeps its own transcripts. Text attachments are included inline. Other files are copied to a temporary workspace that the CLI can read for that request, and removed afterwards. The CLI and model determine which file formats they can interpret. Earlier attachments share a 16 MiB base64 budget, newest first.

**Claude CLI:**
1. Install [Claude Code](https://github.com/anthropics/claude-code): `npm install -g @anthropic-ai/claude-code`
2. Authenticate with `claude`
3. Click "Verify" in Claude CLI section
4. Select **Claude CLI** in the chat model picker. Messages use `claude -p` and replies appear in the regular chat.

Print chat uses the vault as its working directory. LLM Hub pre-approves reads under the vault. Additional working directories explicitly configured in Claude Code follow its permission settings. Current attachments are sent in full. Earlier images, PDFs and text files share a 16 MiB base64 replay budget, with the newest files considered first.

**Codex CLI:**
1. Install [Codex CLI](https://github.com/openai/codex): `npm install -g @openai/codex`
2. Authenticate with `codex`
3. Click "Verify" in Codex CLI section

**CLI Limitations:** No vault tool support, no web search, desktop only

**Interactive Claude terminal:** Open **LLM Hub: Open CLI terminal** from the command palette for a separate Claude Code session in the vault directory.

> [!NOTE]
> **CLI-only usage:** You can use CLI mode without any API key. Just install and verify a CLI tool.

**Custom CLI Path:** If automatic CLI detection fails, click the gear icon (⚙️) next to the Verify button to manually specify the CLI path. The plugin searches common installation paths automatically, including version managers (nodenv, nvm, volta, fnm, asdf, mise).

<details>
<summary><b>Windows: How to find the CLI path</b></summary>

Leave the CLI path empty and click **Verify** — the plugin looks for `agy` on PATH. Claude's standalone installer at `%LOCALAPPDATA%\Programs\claude\claude.exe` is also picked up automatically.

Only set a custom CLI path if auto-detection fails. Any of the following works, listed from safest to most permissive:

1. **`.exe` executable** — e.g. `C:\Users\YourName\AppData\Local\Programs\Antigravity\agy.exe`. Runs directly.
2. **`.cmd` / `.bat` wrapper** — e.g. an `agy.cmd` wrapper on PATH. Must go through `cmd.exe`, so prompts containing `&`, `|`, `>`, `^`, or `%VAR%` may misbehave.

Use `Get-Command agy` / `Get-Command claude` / `Get-Command codex` in PowerShell to find the wrapper path; then either enter it directly or navigate to the sibling `.exe` when available.
</details>

<details>
<summary><b>macOS / Linux: How to find the CLI path</b></summary>

1. Open a terminal and run:
   ```bash
   which agy
   ```
2. Enter the displayed path (e.g., `/home/user/.local/bin/agy`) in the CLI path settings

For Claude CLI, use `which claude`. For Codex CLI, use `which codex`.

If detection fails, specify the CLI executable path directly (e.g., `~/.local/bin/agy`).
</details>

> [!TIP]
> **Claude CLI history:** Print chat keeps the current turn in memory. Use LLM Hub’s chat history to reopen conversations saved by the plugin.

### Workspace Settings
- **Workspace Folder** - Chat history and settings location
- **Automatically save chat history** - Keep restorable histories in the workspace folder
- **Maximum saved chat histories** - Oldest automatic histories are deleted above the limit; `0` is unlimited
- **System Prompt** - Additional AI instructions
- **Tool Limits** - Control function call limits
- **Edit History** - Track and restore AI-made changes

![Tool Limits & Edit History](docs/images/setting_tool_history.png)

### Chat Settings
- **Manual chat save folder** - Vault-relative destination for the **Save as note** button; blank uses the vault root
- Exports use `YYYYMMDD-HHmmss_Chat title.md` and omit frontmatter and restoration metadata

### Encryption

Password-protect your chat history and workflow execution logs separately.

**Setup:**

1. Set a password in plugin settings (stored securely using public-key cryptography)

![Initial Encryption Setup](docs/images/setting_initial_encryption.png)

2. After setup, toggle encryption for each log type:
   - **Encrypt AI chat history** - Encrypt chat conversation files
   - **Encrypt workflow execution logs** - Encrypt workflow history files. Runs that read encrypted files are saved only while this is on. Otherwise a notice asks you to turn it on.

![Encryption Settings](docs/images/setting_encryption.png)

Each setting can be enabled/disabled independently.

**Features:**
- **Separate controls** - Choose which logs to encrypt (chat, workflow, or both)
- **Automatic encryption** - New files are encrypted when saved based on settings
- **Password caching** - Enter password once per session
- **Dedicated viewer** - Encrypted files open in a secure editor with preview
- **Decrypt option** - Remove encryption from individual files when needed

**How it works:**

```
[Setup - once when setting password]
Password → Generate key pair (RSA) → Encrypt private key → Store in settings

[Encryption - for each file]
File content → Encrypt with new AES key → Encrypt AES key with public key
→ Save to file: encrypted data + encrypted private key (from settings) + salt

[Decryption]
Password + salt → Restore private key → Decrypt AES key → Decrypt file content
```

- Key pair is generated once (RSA generation is slow), AES key is generated per file
- Each file stores: encrypted content + encrypted private key (copied from settings) + salt
- Files are self-contained — decryptable with just the password, no plugin dependency

<details>
<summary>Python decryption script (click to expand)</summary>

```python
#!/usr/bin/env python3
"""Decrypt LLM Hub encrypted files without the plugin."""
import base64, sys, re, getpass
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.asymmetric import padding

def decrypt_file(filepath: str, password: str) -> str:
    with open(filepath, 'r') as f:
        content = f.read()

    # Parse YAML frontmatter
    match = re.match(r'^---\n([\s\S]*?)\n---\n([\s\S]*)$', content)
    if not match:
        raise ValueError("Invalid encrypted file format")

    frontmatter, encrypted_data = match.groups()
    key_match = re.search(r'key:\s*(.+)', frontmatter)
    salt_match = re.search(r'salt:\s*(.+)', frontmatter)
    if not key_match or not salt_match:
        raise ValueError("Missing key or salt in frontmatter")

    enc_private_key = base64.b64decode(key_match.group(1).strip())
    salt = base64.b64decode(salt_match.group(1).strip())
    data = base64.b64decode(encrypted_data.strip())

    # Derive key from password
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=100000)
    derived_key = kdf.derive(password.encode())

    # Decrypt private key
    iv, enc_priv = enc_private_key[:12], enc_private_key[12:]
    private_key_pem = AESGCM(derived_key).decrypt(iv, enc_priv, None)
    private_key = serialization.load_der_private_key(base64.b64decode(private_key_pem), None)

    # Parse encrypted data: key_length(2) + enc_aes_key + iv(12) + enc_content
    key_len = (data[0] << 8) | data[1]
    enc_aes_key = data[2:2+key_len]
    content_iv = data[2+key_len:2+key_len+12]
    enc_content = data[2+key_len+12:]

    # Decrypt AES key with RSA private key
    aes_key = private_key.decrypt(enc_aes_key, padding.OAEP(
        mgf=padding.MGF1(algorithm=hashes.SHA256()), algorithm=hashes.SHA256(), label=None))

    # Decrypt content
    return AESGCM(aes_key).decrypt(content_iv, enc_content, None).decode('utf-8')

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(f"Usage: {sys.argv[0]} <encrypted_file>")
        sys.exit(1)
    password = getpass.getpass("Password: ")
    print(decrypt_file(sys.argv[1], password))
```

Requires: `pip install cryptography`

</details>

> **Warning:** If you forget your password, encrypted files cannot be recovered. Keep your password safe.

> **Tip:** To encrypt all files in a directory at once, use a workflow. See the "Encrypt all files in a directory" example in [Workflow Nodes](docs/okf/llm-hub-help/features/workflow-nodes.md#obsidian-command).

![File Encryption Workflow](docs/images/enc.png)

**Security benefits:**
- **Protected from AI chat** - Encrypted files cannot be read by AI vault operations (`read_note` tool). This keeps sensitive data like API keys safe from accidental exposure during chat.
- **Workflow access with password** - Workflows can read encrypted files using the `note-read` node. When accessed, a password dialog appears, and the password is cached for the session.
- **Store secrets safely** - Instead of writing API keys directly in workflows, store them in encrypted files. The workflow reads the key at runtime after password verification.

### Semantic Search (RAG)

Local vector-based search that injects relevant vault content into LLM conversations. No external RAG server required — embeddings are generated and stored locally.

**Setup:**

1. Go to Settings → RAG section
2. Create a new RAG setting (click `+`)
3. Configure embedding:
   - **Default (Gemini):** Leave Embedding Base URL empty — uses Gemini Embedding API with your Gemini API key
   - **Custom server (Ollama etc.):** Set Embedding Base URL and select a model
4. Click **Sync** to build the vector index from your vault
5. Select the RAG setting in the search menu to activate it; Web Search can remain checked at the same time

Text indexing supports Markdown (`md`), HTML (`html`, `htm`), and plain text (`txt`), including uppercase extensions, with either embedding provider. HTML is converted to Markdown before chunking. These formats do not require multimodal indexing. Sync again after upgrading to include existing HTML and text files.

| Setting | Description | Default |
|---------|-------------|---------|
| **Embedding Base URL** | Custom embedding server URL (empty = Gemini API) | empty |
| **Embedding API Key** | Leave empty to use the Gemini key only for `https://generativelanguage.googleapis.com`. Other servers receive no key unless you supply one here. | empty |
| **Embedding Model** | Model name for embedding generation | `gemini-embedding-2-preview` |
| **Chunk Size** | Characters per chunk | 500 |
| **Chunk Overlap** | Overlap between chunks | 100 |
| **PDF Chunk Pages** | Number of PDF pages per embedding chunk (1–6) | 6 |
| **Top K** | Max chunks to retrieve per query | 5 |
| **Score Threshold** | Minimum similarity score (0.0–1.0) to include in results | 0.5 |
| **Target Folders** | Limit indexing to specific folders (empty = all) | empty |
| **Exclude Patterns** | Regex patterns to exclude files from indexing | empty |

> **Multimodal indexing** (images, PDFs, audio, video) is automatically enabled when using Gemini native embedding models (`gemini-embedding-*`). No manual configuration needed.

**Large vaults and multiple indexes:**

For large vaults, create multiple RAG settings for separate folders, sync each one, then create another RAG setting and choose **Combine internal**. Select the synced source settings to search them together from one chat/search selector. Combined settings use the embedding server, API key, and model from the first selected source setting.

During sync, changed files are processed and saved in small file batches. This is separate from the RAG chunk size setting. If Obsidian crashes during a large first-time sync, the next sync can continue from the saved index state instead of starting from scratch.

If PDF text extraction fails, the failed PDF paths are listed after sync, their checksums are saved, and they appear in the indexed file list with `0 chunks`. They will not be retried on later syncs unless the PDF file changes. To force re-import, rename the PDF, modify the file, or clear/rebuild the RAG index.

**External Index:**

Use a pre-built index instead of syncing from the vault:

1. Set **Index mode** to **External**
2. Enter one absolute index directory per line. Each directory must contain `index.json` and `vectors.bin`
3. Optionally set Embedding Base URL for query embedding (empty = Gemini API)
4. The embedding model is auto-detected from the index file

**How it works:** When RAG is active, each chat message triggers a local vector search. Relevant chunks are injected into the system prompt as context. Sources are shown in the chat UI — click to open the referenced note.

#### Hybrid search (BM25 + vector + RRF)

Enable **Hybrid search** separately for each RAG setting (off by default). In the RAG search tab, select an index and open the gear beside its name to change this setting. It combines keyword and vector rankings using reciprocal rank fusion, then applies Top K. **Candidates per search** defaults to 30 per channel; RRF k defaults to 60. The cosine threshold applies only to vector candidates, so exact keyword matches can still appear below it. Fused scores are RRF scores, not cosine similarities.

The first hybrid search or enabled sync automatically creates `bm25.json` beside the existing index files using their stored text, without re-embedding. Subsequent syncs update added, changed, and deleted chunks. Combined and external indexes build their keyword index in memory and do not write to external directories. Disabling hybrid search keeps vector-only retrieval and skips BM25 cache I/O.

Japanese and other CJK text use word segmentation with `Intl.Segmenter`; older runtimes fall back to overlapping two-character tokens. Identifiers such as `PRJ-123` and `snake_case` are retained whole and split into components. Bigrams use more memory and may match partial words. A query embedding is still required. Gemini-native PDF chunks contain labels rather than extracted text, so keyword retrieval is limited for them. Existing keyword filters/search are unchanged.

#### Reranking RAG results with Jev or Gemini

Choose **Decision model** in **Settings → RAG evaluation**. The list includes Jev when its direct or selected OpenRouter credentials are configured, and Gemini Decisions API (`gemini-decision-2`) when a Gemini provider API key is saved. Gemini evaluation is independent of provider enablement, chat verification, and selected chat models. The choice applies across Chat, RAG Search, Workflows, Discord, and Live RAG searches. Existing Gemini Decision 1 selections use Decision 2 with the same account. Jev selections stay unchanged. If the selected provider or key is removed, evaluation is inactive until you choose an available model.

Use the **Rerank RAG results with the decision model** ON/OFF toggle per index. Settings keep the same toggle and **Search until an answer is found** checkbox; there is no separate filter/rerank mode selector or candidate-count input. Existing enabled filter settings remain enabled and now use Score reranking. New indexes default to OFF. Older global preferences are used only when the index has no per-index choice.

The selected model scores relevance from 0 to 3: 0 unrelated, 1 keyword overlap only, 2 partly useful, 3 directly answers the query. Scores may be fractional. Candidates are sorted by score, ties keep retrieval order, and Top K limits the returned results. Confidence is not used for ranking. Search results display the relevance score out of 3 next to the original retrieval score.

With **Search until an answer is found** ON, the selected model checks consecutive candidate batches until a batch contains a score **greater than or equal to 2**. It returns only those results scoring at least 2 from that first qualifying batch, in score order, up to Top K. If no candidates qualify, it returns no results. With the checkbox OFF, the model scores one batch and returns the highest-scoring Top K, including scores below 2. The internal batch size defaults to 40 and is at least Top K; it is not an additional UI setting.

The toggle, Top K, and search-until-found preference apply in Chat, RAG Search, Workflows, and Discord. Chat exposes the checkbox beside RAG Top K. Workflow command nodes can override the saved preference with `ragSearchUntilFound: true` or `false`; omitted values follow the index preference. The RAG Search gear uses the same reranking toggle.

Text candidates share one request per batch. Native PDFs use matched-page text where possible; scanned PDFs and images use individual bounded image requests. If scoring or media preparation fails, the search stops and returns the original retrieval Top K rather than treating unscored candidates as low scores. Each scoring batch has a 20-second deadline including `Retry-After` retries. Successful scores are cached in memory for ten minutes.

Evaluation uses the selected cloud API; more candidates or repeated batches increase latency and cost. OpenRouter Decisions is alpha. Configure Jev credentials in Settings → RAG evaluation:

- Enter a TypeSafe API key from the [TypeSafe console](https://console.typesafe.ai/). Direct requests use the [official System One endpoint](https://docs.typesafe.ai/api/system-one).
- Or select **Use the OpenRouter key** when an OpenRouter provider key is configured.

Gemini evaluation uses the dedicated `https://generativelanguage.googleapis.com/v1beta/decisions` endpoint with `gemini-decision-2`, `input`, and Score `questions`. It reads `answers` with the same relevance rubric, timeout, caching, media handling, and fallback behavior as Jev.

![Jev RAG settings](docs/images/jev_setting.png)

### RAG Search Tab

The **RAG Search** tab provides a dedicated interface for searching, filtering, editing, and sending RAG results to Chat or Discussion.

![RAG Search](docs/images/rag-search.png)

- **Semantic search** with adjustable Top K and score threshold
- **Keyword filter** to narrow results after search
- **Chunk editor** with adjacent chunk loading (prev/next) and overlap removal
- **Send to Chat or Discussion** — selected results become editable attachments
- **Index settings** (gear icon) — configure chunk size, overlap, target folders, sync, and more

> For full details, see [RAG Search Documentation](docs/okf/llm-hub-help/features/rag-search.md)

### Slash Commands
- Define custom prompt templates triggered by `/`
- Optional model and search override per command

![Slash Commands](docs/images/setting_slash_command.png)

## Requirements

- Obsidian 1.13.0 or later on desktop, iOS, or Android.
- For chat, configure an API provider. Desktop users can also use a local LLM or CLI.

### Mobile support (experimental)

On **iOS and Android**, you can chat with an API model, search your Vault with RAG, and edit or run workflows.

| Chat on iPhone | Workflow editor on iPhone |
| :---: | :---: |
| <img src="docs/images/mobile-chat.png" width="280" alt="Chat with an OpenAI model selected and controls for attachments, Vault tools, search, and skills"> | <img src="docs/images/mobile-workflow.png" width="280" alt="Calendar workflow with a generate_html script node and Run and History buttons"> |

In **Settings → LLM Hub → API providers**, add a provider, verify the key, and enable a model. Gemini, OpenAI, Anthropic, OpenRouter, Grok, and compatible endpoints use Obsidian's HTTP client. If you use SecretStorage, enter the key on each device.

- Tap the diagonal arrows next to Send to expand just the message editor above the keyboard. Tap the inward arrows to return to the conversation without losing your draft. In the normal view, model and skill controls hide while you type. The down arrow folds the input area for reading.
- Chat displays replies after the full response arrives. Stopping a reply stops waiting locally. The provider may continue processing the request.
- Vault RAG loads indexes on demand and caches one at a time. Start with a small folder, especially for combined indexes or media files.
- Workflows can use API models, HTTP MCP, and sandboxed JavaScript in `script` nodes. CLI providers, the terminal, local LLM profiles, stdio MCP, external skill scripts, `shell` nodes, and external RAG indexes require desktop Obsidian.
- Mobile requests go directly to the configured endpoints. The desktop proxy setting does not apply on mobile.

## Privacy

**Data stored locally:**
- API keys (stored in Obsidian settings)
- Chat history (as Markdown files, optionally encrypted)
- Workflow execution history (optionally encrypted)
- RAG vector index (stored in workspace folder)
- Encryption keys (private key encrypted with your password)

**Data sent to LLM providers:**
- Chat messages and file attachments are sent to the configured API provider (Gemini, OpenAI, Anthropic, OpenRouter, Grok, or custom endpoint)
- Web search uses the selected model provider for built-in search. With Tavily or Brave Search selected, queries go to that service and results are sent to the model as tool context. In Gemini text chat, built-in search sends queries to Google.
- Local LLM providers send data only to your local server

**Data sent to third-party services:**
- Workflow `http` nodes can send data to any URL specified in the workflow

**Desktop file access and command execution**
- External RAG uses Node.js `fs` to read indexes and source files outside the vault. CLI integrations also use it to locate executables and create temporary files for prompts, settings, or attachments.
- CLI providers, the terminal, stdio MCP servers, skill scripts, and workflow `shell` nodes can launch local programs through `child_process`. These programs run with your account's permissions. Review commands and scripts before enabling or running them.

**Discord bot (optional):**
- When enabled, the plugin connects to Discord via WebSocket Gateway and sends user messages to the configured LLM provider
- Bot token is stored in Obsidian settings
- Message content from Discord channels is processed by the LLM — configure allowed channels/users to restrict access

**MCP servers (optional):**
- Workflow `mcp` nodes use the URL specified on the node. A `command` node can select servers from plugin settings with `mcpServers`.
- MCP servers are external services that provide additional tools and capabilities

**Security notes:**
- Review workflows before running - `http` nodes can transmit vault data to external endpoints
- Workflow `note` nodes show a confirmation dialog before writing files (default behavior)
- Slash commands with `confirmEdits: false` will auto-apply file edits without showing Apply/Discard buttons
- Sensitive credentials: Do not store API keys or tokens directly in workflow YAML (`http` headers, `mcp` settings, etc.). Instead, store them in encrypted files and use `note-read` node to retrieve them at runtime. Workflows can read encrypted files with password prompt.

See each provider's terms of service for data retention policies.

## License

MIT

## Links

- [Gemini API Docs](https://ai.google.dev/docs)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Anthropic API Docs](https://docs.anthropic.com)
- [OpenRouter Docs](https://openrouter.ai/docs)
- [Ollama](https://ollama.com)
- [Obsidian Plugin Docs](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)

## Support

If you find this plugin useful, consider buying me a coffee!

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-yellow?logo=buymeacoffee)](https://buymeacoffee.com/takeshy)

Web search usage: the selected external provider has a usage row in Settings → Web search. Tavily fetches plan, API-key and pay-as-you-go credits only when **Show remaining credits** is clicked. Brave displays the last observed request quota and timestamp from real searches, without sending an extra search. Values are kept in memory, isolated by API key; they are cleared on plugin reload. Brave quota is a request allowance, not a monetary balance.
