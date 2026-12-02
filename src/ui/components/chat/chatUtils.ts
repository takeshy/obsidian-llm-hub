import { limitConversationHistory, messagesForModel } from "obsidian-llm-hub-common/chat";
import type { ChatProvider, Message } from "src/types";

export * from "obsidian-llm-hub-common/chat";

export function prepareCliChatHistory(
  provider: ChatProvider, history: Message[], current: Message, maxPreviousMessages: number,
  grounded: boolean, routed: boolean,
) {
  // agy stores its own transcripts. Keep Google-grounded history out of that store.
  const limit = provider === "antigravity-cli" && grounded ? 0 : maxPreviousMessages;
  // Codex and Antigravity can resume their own transcripts. Routed turns change
  // the capabilities per message, so they replay the history instead.
  const freshSession = (provider !== "codex-cli" && provider !== "antigravity-cli") || routed;
  const lastAssistant = [...history].reverse().find(message => message.role === "assistant");
  return {
    messages: messagesForModel(limitConversationHistory([...history, current], limit)),
    omittedGroundedHistory: limit < maxPreviousMessages && history.length > 0,
    freshSession,
    // A stored transcript holds the chat only while this CLI answered the last
    // turn. After another provider's reply or a failed turn (saved without a
    // model), it lacks a turn: start a new transcript from the history instead.
    continuesTranscript: !freshSession && lastAssistant?.model === provider,
  };
}

export function prepareGeminiChatHistory(history: Message[], current: Message, maxPreviousMessages: number) {
  const messages = messagesForModel(limitConversationHistory([...history, current], maxPreviousMessages));
  let previousInteractionId: string | undefined;
  if (maxPreviousMessages > 0) {
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === "assistant") {
        previousInteractionId = history[i].interactionId;
        break;
      }
    }
  }
  return { messages, previousInteractionId };
}
