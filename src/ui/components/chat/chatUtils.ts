import { limitConversationHistory, messagesForModel } from "obsidian-llm-hub-common/chat";
import type { ChatProvider, Message } from "src/types";

export * from "obsidian-llm-hub-common/chat";

export function prepareCliChatHistory(
  provider: ChatProvider, history: Message[], current: Message, maxPreviousMessages: number,
  grounded: boolean, routed: boolean,
) {
  // agy stores its own transcripts. Keep Google-grounded history out of that store.
  const limit = provider === "antigravity-cli" && grounded ? 0 : maxPreviousMessages;
  return {
    messages: messagesForModel(limitConversationHistory([...history, current], limit)),
    omittedGroundedHistory: limit < maxPreviousMessages && history.length > 0,
    freshSession: provider !== "codex-cli" || routed,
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
