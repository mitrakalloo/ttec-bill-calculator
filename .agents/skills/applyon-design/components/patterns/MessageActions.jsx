import React from 'react';
const ACTIONS = { copy: 'copy', retry: 'refresh-cw', like: 'thumbs-up', dislike: 'thumbs-down', share: 'share-2' };
export function MessageActions({ actions = ['copy', 'retry', 'like', 'dislike'], onAction, text = '' }) {
  const [copied, setCopied] = React.useState(false);
  const [active, setActive] = React.useState(null);
  const fire = key => {
    if (key === 'copy') {
      if (text && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
    if (key === 'like' || key === 'dislike') setActive(a => a === key ? null : key);
    onAction && onAction(key);
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 2, fontFamily: 'var(--font-sans)' }}>
      {actions.map(key => (
        <button key={key} type="button" onClick={() => fire(key)} aria-label={key}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: active === key ? 'var(--text-accent)' : 'var(--text-tertiary)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <img src={`https://unpkg.com/lucide-static@latest/icons/${key === 'copy' && copied ? 'check' : ACTIONS[key]}.svg`} style={{ width: 14, height: 14 }} alt="" />
        </button>
      ))}
    </div>
  );
}
