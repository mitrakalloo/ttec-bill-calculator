import React from 'react';
import { useConversation } from './Conversation.jsx';
export function ConversationScrollButton() {
  const { isAtBottom, scrollToBottom } = useConversation();
  if (isAtBottom) return null;
  return (
    <button type="button" onClick={() => scrollToBottom(true)} aria-label="Scroll to latest message"
      style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', boxShadow: 'var(--shadow-md)', cursor: 'pointer', zIndex: 5 }}>
      <img src="https://unpkg.com/lucide-static@latest/icons/arrow-down.svg" style={{ width: 15, height: 15 }} alt="" />
    </button>
  );
}
