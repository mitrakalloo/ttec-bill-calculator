import React from 'react';
const ConversationContext = React.createContext({ isAtBottom: true, scrollToBottom: () => {} });
export function useConversation() { return React.useContext(ConversationContext); }
export function Conversation({ children, autoScroll = true }) {
  const ref = React.useRef(null);
  const stickToBottom = React.useRef(true);
  const [isAtBottom, setIsAtBottom] = React.useState(true);
  const scrollToBottom = React.useCallback((smooth = true) => {
    const el = ref.current;
    if (!el) return;
    stickToBottom.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
      stickToBottom.current = atBottom;
      setIsAtBottom(atBottom);
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !autoScroll) return;
    if (stickToBottom.current) el.scrollTop = el.scrollHeight;
  });
  return (
    <ConversationContext.Provider value={{ isAtBottom, scrollToBottom }}>
      <div style={{ position: 'relative', height: '100%' }}>
        <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', height: '100%', fontFamily: 'var(--font-sans)' }}>
          {children}
        </div>
      </div>
    </ConversationContext.Provider>
  );
}
