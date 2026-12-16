import React from 'react';
export function TimelineActivity({ icon = 'circle', description, category, user, role, timestamp, isLast = false }) {
  return (
    <div style={{ display: 'flex', gap: 'var(--space-3)', fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-full)', backgroundColor: 'var(--slate-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <div style={{ width: 14, height: 14, background: 'var(--text-primary)', WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
        </div>
        {!isLast && <div style={{ width: 1, flex: 1, background: 'var(--border-default)', marginTop: 'var(--space-1)' }} />}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: isLast ? 0 : 'var(--space-5)', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>{category && <b style={{ color: 'var(--text-primary)' }}>{category}</b>}{category && timestamp ? ' — ' : ''}{timestamp}</span>
        </div>
        <div style={{ color: 'var(--text-primary)', lineHeight: 'var(--leading-body)' }}>{description}</div>
        {user && <div style={{ color: 'var(--text-secondary)' }}>{user}{role ? ` · ${role}` : ''}</div>}
      </div>
    </div>
  );
}
export function Timeline({ children }) {
  return <div style={{ display: 'flex', flexDirection: 'column' }}>{children}</div>;
}
