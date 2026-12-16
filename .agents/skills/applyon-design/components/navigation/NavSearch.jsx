import React from 'react';
import { ContactSearch } from '../patterns/ContactSearch.jsx';
export function NavSearch({ placeholder = 'Search contacts', onOpen, onSelect }) {
  const [mac, setMac] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef(null);

  React.useEffect(() => {
    setMac(/Mac|iPhone|iPod|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
        onOpen && onOpen();
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onOpen]);

  React.useEffect(() => {
    const close = e => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pick = c => { setOpen(false); onSelect && onSelect(c); };

  return (
    <div ref={rootRef} style={{ position: 'relative', width: '100%', maxWidth: 320, fontFamily: 'var(--font-sans)' }}>
      {open ? (
        <ContactSearch autoFocus placeholder={placeholder} onSelect={pick} onClear={() => setOpen(false)} />
      ) : (
        <div onClick={() => { setOpen(true); onOpen && onOpen(); }}
          style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40, padding: '0 10px', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-default)', boxSizing: 'border-box', background: '#FFFFFF', cursor: 'text' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/search.svg" style={{ width: 16, height: 16, flexShrink: 0, opacity: 0.6 }} alt="" />
          <span style={{ flex: 1, fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>{placeholder}</span>
          <span style={{ display: 'flex', gap: 3, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: '2px 6px' }}>
            {mac ? '⌘' : 'Ctrl'}K
          </span>
        </div>
      )}
    </div>
  );
}
