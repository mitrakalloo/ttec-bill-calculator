import React from 'react';
export function BadgeFilter({ options = [], value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontFamily: 'var(--font-sans)' }}>
      {options.map(opt => {
        const active = opt === value;
        return (
          <button key={opt} onClick={() => onChange && onChange(opt)}
            style={{
              padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-base)',
              cursor: 'pointer', border: active ? '1px solid var(--sky-500)' : '1px solid var(--border-default)',
              background: active ? 'var(--sky-50)' : 'var(--bg-surface)', color: active ? 'var(--sky-600)' : 'var(--text-secondary)',
              transition: 'background var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              ...(active ? { fontWeight: 'bold' } : {})
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'var(--bg-surface)'; }}>
            {opt}
          </button>
        );
      })}
    </div>
  );
}
