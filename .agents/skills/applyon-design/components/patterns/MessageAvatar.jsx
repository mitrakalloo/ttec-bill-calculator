import React from 'react';
export function MessageAvatar({ role = 'assistant', name = '', icon = 'sparkles' }) {
  if (role === 'user') {
    const initials = name ? name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() : '';
    return (
      <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-full)', background: 'var(--slate-200)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 700 }}>
        {initials || <img src="https://unpkg.com/lucide-static@latest/icons/user-round.svg" style={{ width: 13, height: 13, opacity: 0.7 }} alt="" />}
      </div>
    );
  }
  return (
    <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'var(--sky-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <img src={`https://unpkg.com/lucide-static@latest/icons/${icon}.svg`} style={{ width: 14, height: 14, filter: 'invert(40%) sepia(95%) saturate(1000%) hue-rotate(175deg) brightness(90%) contrast(101%)' }} alt="" />
    </div>
  );
}
