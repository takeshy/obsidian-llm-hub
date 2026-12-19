import { Platform } from "obsidian";
import { useLayoutEffect, useState, type RefObject } from "preact/compat";

/** Fit the chat to the part of its own tab above the keyboard. Some WebViews
 * resize the pane, others only change the visual viewport (or both). */
export function useMobileChatViewport(messagesRef: RefObject<HTMLDivElement>, ready: boolean) {
  const [editing, setEditing] = useState(false);

  useLayoutEffect(() => {
    if (!Platform.isMobile || !ready) return;
    const messages = messagesRef.current;
    const panel = messages?.closest<HTMLElement>(".llm-hub-tab-panel");
    const win = panel?.ownerDocument.defaultView;
    if (!messages || !panel || !win) return;
    const viewport = win.visualViewport;
    const fit = () => {
      const rect = panel.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? win.innerHeight);
      panel.setCssProps({
        "--llm-hub-chat-top": `${rect.top}px`,
        "--llm-hub-visible-height": `${Math.max(0, Math.min(rect.bottom, bottom) - rect.top)}px`,
        "--llm-hub-visible-inset": `${Math.max(0, top - rect.top)}px`,
      });
    };

    // Keep the latest reply visible when the input grows, without pulling
    // readers back to the end if they have scrolled up.
    let pinned = true;
    const trackScroll = () => {
      pinned = messages.scrollHeight - messages.scrollTop - messages.clientHeight < 24;
    };
    const follow = new ResizeObserver(() => {
      if (pinned && messages.clientHeight) messages.scrollTop = messages.scrollHeight;
    });
    const resize = new ResizeObserver(fit);
    resize.observe(panel);
    follow.observe(messages);
    messages.addEventListener("scroll", trackScroll);
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    win.addEventListener("resize", fit);
    fit();

    // Delay restoring the footer until a tap on Send or Expand has completed.
    let blurTimer: number | undefined;
    const syncFocus = () => {
      win.clearTimeout(blurTimer);
      const active = panel.ownerDocument.activeElement;
      if (active?.tagName === "TEXTAREA" && panel.contains(active) && active.closest(".llm-hub-input-container")) {
        setEditing(true);
      } else {
        blurTimer = win.setTimeout(() => setEditing(false), 150);
      }
    };
    panel.addEventListener("focusin", syncFocus);
    panel.addEventListener("focusout", syncFocus);
    syncFocus();
    return () => {
      win.clearTimeout(blurTimer);
      panel.removeEventListener("focusin", syncFocus);
      panel.removeEventListener("focusout", syncFocus);
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      win.removeEventListener("resize", fit);
      messages.removeEventListener("scroll", trackScroll);
      resize.disconnect();
      follow.disconnect();
      panel.style.removeProperty("--llm-hub-chat-top");
      panel.style.removeProperty("--llm-hub-visible-height");
      panel.style.removeProperty("--llm-hub-visible-inset");
    };
  }, [messagesRef, ready]);

  return editing && ready;
}
