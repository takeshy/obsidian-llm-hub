---
type: Feature
title: Live Voice Conversation
description: Direct Gemini/OpenAI voice sessions with optional chat context, Vault reading, chat-approved writes, Google/Tavily/Brave search, RAG, and transcript history.
tags: [live, voice, audio, gemini, openai, rag]
timestamp: 2026-12-19T00:00:00Z
---

# Live voice conversation

Enable **Use current chat settings** in Call settings to use the current chat model for tasks while the Live model handles conversation. Check the displayed Vault permissions, auto-approval target, skills, MCP servers and search settings before starting. For example, ask “Run my weekly review workflow” with its skill enabled. Chat handles the request with its usual tools and approvals, and sends its text result back to the voice provider. Both models may incur charges. The chat and call share recent history. Leave the option off to use Live’s independent tool settings.

OpenAI defaults to `gpt-realtime-2.1`. Choose `gpt-realtime-2.1-mini` for lower cost. Both use `gpt-live-transcribe` for your speech. For simultaneous speaking and listening, choose `gpt-live-1.2` (billed by duration). With **Use current chat settings** on, GPT-Live sends spoken requests directly to the selected chat model. With it off, voice-only calls use no second model. Enabling standalone Vault, RAG, or web tools adds `gpt-6-luna` charges when GPT-Live delegates work. GPT-Live shares up to 7,600 UTF-8 bytes of prior text and reads a short excerpt of long chat replies. Open chat for the full reply.

Select a microphone and audio output, or keep System default. Use Allow microphone and refresh devices if devices or names are missing; this briefly opens the microphone locally without sending audio. Selections are saved on this device. Stop before changing devices. If output selection is unavailable, choose the output in system sound settings. If a saved device is disconnected, reconnect it or select another device. Check system microphone permission if access is denied.

Save a Gemini or OpenAI API key, then click the chat header microphone regardless of the normal chat model. Select the Live provider, model, and voice in the setup dialog. Starting a call closes setup and shows speech directly in the existing chat sidebar. The normal text composer is replaced by microphone mute, Stop, and End conversation controls; a draft in the composer is preserved. Text-model verification/enabling is not required. API charges apply; the voice is AI generated. Live connects only to official Gemini/OpenAI APIs. speech-popup is not required.

Gemini calls default to `gemini-4-live`. In Call settings, leave thinking at Minimal for fast replies or select Low, Medium, or High.

Speak naturally, interrupt, or mute. Stop releases the microphone and playback while keeping the transcript in chat. Use Call settings while stopped to change provider, model, voice, devices, or file/RAG access, then restart. End conversation or Return to chat restores the text composer so you can continue the same conversation by text. Starting or loading a different chat is disabled until you finish the call.

Editing notes, hiding the sidebar, or switching to the Search/Workflow tab keeps the call running. The Obsidian status bar shows the call state, a button to return to the chat, and Stop. Closing the LLM Hub view or unloading the plugin releases the call resources and flushes the transcript to history.

This option is off by default and requires a configured chat model. Live exposes only `run_agent` while linked. One task can run at a time. Stop cancels pending work, but does not undo completed actions. Each request has a five-minute timeout. The voice provider receives up to 16,000 characters of the reply. Open the chat for the full result.

In standalone mode, choose prior chat context (last 20 messages, up to 40,000 characters or 7,600 UTF-8 bytes for GPT-Live), Vault reading, Vault writing, and RAG independently. RAG works with Vault access off. Vault reads honor allowed folders and include unsaved editor text. RAG uses its own embedding key, or a saved Gemini key independently of voice/chat flags. Actual RAG counts/errors are shown. Index results ignore Vault tool folder limits. Enable **Write vault notes** to create notes, append dictation, or edit existing passages in allowed folders. Writing is off by default. In Call settings, set auto-approval and choose a target file or folder. Chat and Live share these settings. Other writes within the allowed folders open the chat diff dialog to apply, request changes, or cancel. For example, say “Change Friday to Monday in the first paragraph of this note”, “Append this to my current note” and dictate the text, or say “Save this as a new note in Meeting Notes” and give the note a title. Deletion, skills, scripts, and MCP are unavailable.

In **Web search**, choose Tavily or Brave Search for Gemini or OpenAI calls, or Google Search for Gemini. Search is off by default. Tavily and Brave use their saved keys from Settings → Web search and follow the normal transcript history settings. With Google Search, the transcript and search suggestions stay in the call.

Partial transcripts update existing chat messages rather than adding a new message for each fragment. History checkpoints are saved after a pause in transcription, and finishing or closing saves the final transcript after any pending write. History/encryption settings apply; automatic history off means no automatic disk save. Raw audio is not saved.

Session setup uses the HTTP proxy setting; realtime audio connects directly to the provider. Disconnects do not silently reconnect.
