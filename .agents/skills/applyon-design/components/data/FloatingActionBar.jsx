import React from 'react';
export function FloatingActionBar({ count = 0, itemLabel = 'selected', actions = [], onClear }) {
  if (!count) return null;
  return (
    <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 30, display: 'flex', alignItems: 'center', gap: 4, background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '8px 8px 8px 16px', boxShadow: 'var(--shadow-lg)', fontFamily: 'var(--font-sans)', animation: 'fabIn 180ms var(--ease-standard)', maxWidth: 'calc(100% - 32px)' }}>
      <style>{'@keyframes fabIn{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}'}</style>
      <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, whiteSpace: 'nowrap', paddingRight: 12, marginRight: 4, borderRight: '1px solid var(--border-default)' }}>
        {count} {itemLabel}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {actions.map(a => (
          <button key={a.label} onClick={a.onClick} type="button"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', whiteSpace: 'nowrap', border: 'none', background: 'transparent', cursor: 'pointer', padding: '10px 12px', minHeight: 44, boxSizing: 'border-box', borderRadius: 'var(--radius-full)', color: a.variant === 'danger' ? 'var(--status-danger)' : 'var(--text-primary)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {a.icon && <img src={`https://unpkg.com/lucide-static@latest/icons/${a.icon}.svg`} style={{ width: 14, height: 14, filter: a.variant === 'danger' ? 'invert(29%) sepia(54%) saturate(3271%) hue-rotate(340deg) brightness(97%) contrast(97%)' : 'none', opacity: a.variant === 'danger' ? 1 : 0.85 }} alt="" />}
            {a.label}
          </button>
        ))}
      </div>
      <button type="button" onClick={onClear} aria-label="Clear selection"
        style={{ width: 44, height: 44, flexShrink: 0, marginLeft: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', borderRadius: '50%', cursor: 'pointer' }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 14, height: 14, opacity: 0.6 }} alt="" />
      </button>
    </div>
  );
}
