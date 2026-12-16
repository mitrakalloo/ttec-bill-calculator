import React from 'react';
export function Suggestions({ items = [], onSelect }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontFamily: 'var(--font-sans)' }}>
      {items.map(label => (
        <button key={label} type="button" onClick={() => onSelect && onSelect(label)}
          style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '8px 16px', cursor: 'pointer', whiteSpace: 'nowrap' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-surface)'}>
          {label}
        </button>
      ))}
    </div>
  );
}
