import React from 'react';
const KEYFRAMES = '@keyframes askaiPanelIn{0%{opacity:0;transform:translateY(10px) scale(0.98)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes askaiDot{0%,80%,100%{opacity:.25}40%{opacity:1}}';
function Avatar() {
  return (
    <div style={{ width: 26, height: 26, borderRadius: 'var(--radius-sm)', background: 'var(--sky-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <img src="https://unpkg.com/lucide-static@latest/icons/sparkles.svg" style={{ width: 13, height: 13, filter: 'invert(40%) sepia(95%) saturate(1000%) hue-rotate(175deg) brightness(90%) contrast(101%)' }} alt="" />
    </div>
  );
}
export function FloatingAskAI({
  position = 'bottom-right',
  title = 'Ask Cara AI',
  placeholder = 'Ask anything…',
  suggestions = ['Summarise this application', 'Draft an email for a status update', 'Send a request for missing documents'],
  defaultOpen = false,
  open,
  onOpenChange,
  initialMessages = [],
  onSend
}) {
  const controlled = open !== undefined;
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const isOpen = controlled ? open : innerOpen;
  const setOpen = v => { if (!controlled) setInnerOpen(v); onOpenChange && onOpenChange(v); };
  const [messages, setMessages] = React.useState(initialMessages);
  const [value, setValue] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [fabHover, setFabHover] = React.useState(false);
  const listRef = React.useRef(null);
  const taRef = React.useRef(null);
  React.useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [messages, loading, isOpen]);
  React.useEffect(() => { if (taRef.current) { taRef.current.style.height = 'auto'; taRef.current.style.height = Math.min(taRef.current.scrollHeight, 120) + 'px'; } }, [value]);
  React.useEffect(() => { if (isOpen && taRef.current) taRef.current.focus(); }, [isOpen]);

  const respond = text => { setLoading(false); setMessages(m => [...m, { role: 'assistant', text }]); };
  const submit = text => {
    const v = (text !== undefined ? text : value).trim();
    if (!v || loading) return;
    setMessages(m => [...m, { role: 'user', text: v }]);
    setValue('');
    setLoading(true);
    if (onSend) onSend(v, respond);
    else setTimeout(() => respond(`This is a simulated response — connect ${title} to a live model to answer: "${v}"`), 1100);
  };

  const corner = position === 'bottom-left' ? { left: 24 } : { right: 24 };

  return (
    <div style={{ position: 'fixed', bottom: 24, ...corner, zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: position === 'bottom-left' ? 'flex-start' : 'flex-end', gap: 12, fontFamily: 'var(--font-sans)' }}>
      <style>{KEYFRAMES}</style>
      {isOpen && (
        <div style={{ width: 380, height: 520, maxHeight: '70vh', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', boxShadow: '0 24px 48px -12px rgba(10,27,46,0.35), 0 8px 24px -4px rgba(10,27,46,0.2)', display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'askaiPanelIn 180ms var(--ease-standard)', transformOrigin: position === 'bottom-left' ? 'bottom left' : 'bottom right' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, height: 52, padding: '0 12px 0 16px', borderBottom: '1px solid var(--border-default)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar />
              <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 16, height: 16 }} alt="" />
            </button>
          </div>
          <div ref={listRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: 'var(--bg-page)', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {messages.length === 0 && !loading ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center', padding: '0 12px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--sky-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/sparkles.svg" style={{ width: 20, height: 20, filter: 'invert(40%) sepia(95%) saturate(1000%) hue-rotate(175deg) brightness(90%) contrast(101%)' }} alt="" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>How can I help?</span>
                  <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>Ask a question or try a suggestion below.</span>
                </div>
                {suggestions.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                    {suggestions.map(s => (
                      <button key={s} type="button" onClick={() => submit(s)}
                        style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 400, color: 'var(--slate-600)', textAlign: 'left', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', cursor: 'pointer' }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-accent)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-default)'}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <React.Fragment>
                {messages.map((m, i) => m.role === 'user' ? (
                  <div key={i} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ maxWidth: '85%', background: 'var(--bg-inverse)', color: 'var(--text-on-inverse)', borderRadius: 'var(--radius-lg)', padding: '9px 14px', fontSize: 'var(--text-base)', lineHeight: 1.5 }}>{m.text}</div>
                  </div>
                ) : (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <Avatar />
                    <div style={{ maxWidth: '85%', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', borderRadius: 'var(--radius-lg)', padding: '9px 14px', fontSize: 'var(--text-base)', lineHeight: 1.5 }}>{m.text}</div>
                  </div>
                ))}
                {loading && (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Avatar />
                    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center', padding: '9px 4px' }}>
                      {[0, 1, 2].map(i => (
                        <span key={i} style={{ width: 5, height: 5, borderRadius: 'var(--radius-full)', background: 'var(--text-tertiary)', animation: 'askaiDot 1.2s ease-in-out infinite', animationDelay: `${i * 0.18}s` }} />
                      ))}
                    </span>
                  </div>
                )}
              </React.Fragment>
            )}
          </div>
          <div style={{ padding: 12, borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, border: `1px solid ${focused ? 'var(--border-accent)' : 'var(--border-default)'}`, borderRadius: 'var(--radius-lg)', padding: '6px 6px 6px 14px', transition: 'border-color var(--duration-fast) var(--ease-standard)' }}>
              <textarea
                ref={taRef} rows={1} value={value} placeholder={placeholder}
                onChange={e => setValue(e.target.value)}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
                style={{ flex: 1, width: '100%', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', border: 'none', outline: 'none', resize: 'none', background: 'transparent', lineHeight: 1.5, maxHeight: 120, padding: '4px 0' }}
              />
              <button type="button" onClick={() => submit()} disabled={loading || !value.trim()}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, flexShrink: 0, borderRadius: '50%', border: 'none', cursor: loading || !value.trim() ? 'not-allowed' : 'pointer', background: loading || !value.trim() ? 'var(--slate-200)' : 'var(--bg-accent)' }}>
                <img src="https://unpkg.com/lucide-static@latest/icons/arrow-up.svg" style={{ width: 15, height: 15, filter: loading || !value.trim() ? 'none' : 'invert(1)' }} alt="" />
              </button>
            </div>
          </div>
        </div>
      )}
      <div style={{ position: 'relative' }}>
        {!isOpen && fabHover && (
          <span style={{ position: 'absolute', bottom: '125%', ...(position === 'bottom-left' ? { left: 0 } : { right: 0 }), marginBottom: 8, background: 'var(--navy-900)', color: 'var(--text-on-inverse)', fontSize: 'var(--text-xs)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)' }}>
            {title}
          </span>
        )}
        <button type="button" onClick={() => setOpen(!isOpen)} aria-label={isOpen ? `Close ${title}` : title}
          onMouseEnter={() => setFabHover(true)} onMouseLeave={() => setFabHover(false)}
          style={{ width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'var(--gradient-accent)', boxShadow: '0 12px 24px -4px rgba(15,163,150,0.45), 0 4px 12px rgba(10,27,46,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-standard)', transform: fabHover ? 'scale(1.05)' : 'scale(1)' }}
          onMouseDown={e => e.currentTarget.style.background = 'var(--bg-accent-hover)'} onMouseUp={e => e.currentTarget.style.background = 'var(--bg-accent)'}>
          <img src={`https://unpkg.com/lucide-static@latest/icons/${isOpen ? 'x' : 'sparkles'}.svg`} style={{ width: 22, height: 22, filter: 'invert(1)' }} alt="" />
        </button>
      </div>
    </div>
  );
}
