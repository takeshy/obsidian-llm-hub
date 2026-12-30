---
type: Feature
title: AI Chat
description: Chat provides multi-provider LLM conversations with streaming, attachments, mentions, slash commands, vault operations, MCP tools, web search, RAG, image generation, and safe editing.
tags: [chat, tools, editing]
timestamp: 2026-07-05T00:00:00Z
---

# AI Chat

Open chat from the ribbon, the command "LLM Hub: Open chat", or "LLM Hub: Toggle chat / editor". Enter sends a message, Shift+Enter inserts a newline, the stop button aborts generation, the plus button starts a new chat, and the history button loads previous chats.

Attach files or paste images to insert highlighted references such as `[Image 1]`, `[PDF 1]` and `[File 1]` at the cursor. Select a chip to reuse its reference. Removing a chip clears its references and keeps the other numbers unchanged.

The input remembers up to 100 sent user prompts in workspace state, so recall works across chats and Obsidian restarts. Up recalls an older prompt when the caret is on the first line, and Down advances when the caret is on the last line. This preserves normal Up/Down cursor movement within multiline text. Moving past the newest recalled prompt restores the unsent draft.

Chat works with multiple backends: the Gemini API, OpenAI-compatible APIs (OpenAI, OpenRouter, Grok), the Anthropic API, CLI providers (Gemini CLI, Claude CLI, Codex CLI), and local LLM servers (Ollama, LM Studio, vLLM). Local servers using LM Studio, AnythingLLM, or vLLM endpoints support function-calling vault tools; the native Ollama API mode does not, so point Ollama at its OpenAI-compatible endpoint via the LM Studio framework to use tools.

Slash commands are reusable prompt templates. They can insert `{selection}` and `{content}`, override the model, the search setting, the vault tool mode, the enabled MCP servers, and whether edits require confirmation, and are triggered by typing `/`. The default `/infographic` command turns selected or active-note content into an HTML infographic.

Mentions are inserted by typing `@`. `{selection}` expands to the captured editor selection when sent, `{content}` expands to the active note content when sent, and file mentions insert vault paths that the AI can read through tools.

Attachments can include images, PDFs, text files, audio, and video. Files are converted to Base64 and sent in each provider's multimodal format where the model supports it.

Image generation models are supported in chat: selecting an image model (or asking for an image, which can auto-switch to one) generates images in the response.

Vault tools let the AI read, create, search, rename, edit, and delete notes and folders. Editing, renaming, and deletion use proposal tools by default: the user must approve changes before they are applied. Tool mode controls are:

- Vault: all - all vault tools.
- Vault: no search - disables `search_notes` and `list_notes`; other tools, including `list_folders`, stay available.
- Vault: read only - allows Vault search and reading, but blocks note/folder creation, editing, deletion, and renaming. External MCP and skill tools retain their own permissions.
- Vault: off - no vault tools.

Each of your messages has a fork button (shown on hover). It starts a new chat that carries over the conversation before that message and puts the message, with its attachments, back in the input so you can edit it and send it again. The original chat stays unchanged.

Each chat request ends its system prompt with the current local date and time, for example `2026-11-29 (Sunday) 09:40 (UTC+09:00)`, so the model can answer questions about today and resolve relative dates. It is recalculated for every request, so a chat that continues past midnight uses the new date. Before it come the base system prompt from settings and then the `systemPrompt` files of active skills. CLI providers that resume a session receive the system prompt only when the session starts.

# Live Voice Conversation

The microphone in the chat header is available whenever an official Gemini or OpenAI API key is saved, independently of the normal chat model and text-model verification/enabled flags. Choose the Live provider, model, and voice in the dialog. Stop to switch and restart; earlier transcripts are retained. This is separate from the speech-popup voice-input loop. Before starting, choose whether to include the last 20 messages (at most 40,000 characters), read-only Vault access, and an optional RAG index. RAG can be used even with Vault access off. The user can interrupt the AI, mute, or finish the call.

Live may read unsaved text in the current Markdown editor. Vault reads and searches respect the configured allowed folders; RAG uses the selected index and its existing Top K/Jev settings, independently of the Vault tool folder list. Enable Use current chat settings to delegate work to the chat model with its skills, MCP servers, search settings and write approvals. Standalone calls have separate note writing and search options. The transcript is appended to the same chat on finish or view close and saved according to normal history/encryption settings. When automatic history is disabled, it stays in the current chat without an automatic disk save. Audio recordings are not saved.

Audio goes directly to the selected provider; API charges apply and the output voice is AI generated. Only session setup HTTP requests use the configured HTTP proxy; realtime connections may be blocked on proxy-only networks. Disconnects do not silently reconnect. Finish, close, cancellation, and fatal errors release microphone, connection, and playback resources.

# Conversation Context Limit

In the Database icon menu, **Past messages to resend (0-99)** sets how many earlier messages the plugin includes when sending local history. At **0**, Gemini receives only the current message and its attachments, without a previous interaction ID. At **1–99**, Gemini Interactions uses the latest assistant response’s ID when available, even if the conversation exceeds the selected count.

# Web Search

In Settings → Web search, choose built-in search or configure a Tavily or Brave Search key. Supported Gemini text chats, including Hydrogen and Neon, use Google Search in built-in mode. The first turn selected for Google Search asks permission to switch the conversation to manual saving. Google search suggestions appear with the answer. With external search, API models use the web_search function tool, including compatible gateways. Enable Web search in the search menu before sending a prompt; the model decides whether to call it. A RAG setting can remain active alongside external search. Search results are untrusted reference material and retain source URLs. CLI and local-model search capabilities are unchanged.

Web and RAG preferences are saved per workspace. An unsupported capability remains remembered but inactive across model switches and automatically returns when a compatible model is selected. Combined RAG settings remain the way to search several underlying indexes from Chat.

External Web search works alongside vault and MCP function tools, including on OpenRouter and compatible API gateways. OpenAI image generation, Grok image/video generation, local LLMs, and CLI providers do not expose this option. Gemini image generation retrieves Web references with a text model before generating an image; its additional token usage is included in the total.

Sources returned by the external search tool are deduplicated and displayed beneath the Used web search badge. The model is instructed to cite source URLs with Markdown links. Source metadata and function-call results are retained in chat history. Tavily and Brave Search fees are separate from AI token-cost estimates.

Chat can also use selected RAG stores, MCP servers, a sandboxed `execute_javascript` tool, active skills (via `run_skill_workflow` and `run_skill_script`), and active OKF knowledge.

The expand/shrink control toggles a desktop chat sidebar between normal and expanded widths.

Chat history is stored as Markdown files under the configured workspace folder when history saving is enabled. History files can optionally be encrypted with the chat history encryption setting. A configurable maximum removes the oldest automatic histories above the limit; zero is unlimited. Existing installations default to unlimited, while new installations default to 100. The saved chat remains complete even when the conversation context limit sends only a subset of its messages to the model.

Save as note exports a non-empty conversation separately as compact Markdown named `YYYYMMDD-HHmmss_Chat title.md`. It omits frontmatter and restoration metadata, and re-saving the same chat during the session overwrites that note. Chat settings control the vault-relative destination; blank uses the vault root.

# Related

- [RAG Semantic Search](./rag.md) explains semantic retrieval.
- [OKF Knowledge Sources](./okf.md) explains curated prompt context.
- [MCP](./mcp.md) explains external tools.
- [Security and Privacy](../operations/security-privacy.md) explains confirmations and folder limits.
