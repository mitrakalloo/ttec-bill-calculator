import React from 'react';
export function SearchField({ value, onChange, placeholder = 'Search…' }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--radius-md)',
      border: `1px solid ${focus ? 'var(--border-accent)' : 'var(--border-default)'}`,
      outline: 'none',
      ...(focus ? { boxShadow: '0 0 0 3px color-mix(in oklch, var(--focus-ring) 25%, transparent)' } : {}),
      background: 'var(--bg-surface)', flex: '1 1 220px', minWidth: 180, flexGrow: 0 }}>
      <img src="https://unpkg.com/lucide-static@latest/icons/search.svg" style={{ width: 15, height: 15, opacity: 0.6, flexShrink: 0 }} alt="" />
      <input value={value} onChange={e => onChange && onChange(e.target.value)} placeholder={placeholder}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }} />
    </div>
  );
}
