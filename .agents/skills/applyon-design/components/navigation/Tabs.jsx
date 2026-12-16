import React from 'react';
function TabIcon({ name, size }) {
  const s = size || 15;
  return <img src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`} style={{ width: s, height: s, flexShrink: 0, opacity: 0.75 }} alt="" />;
}
export function Tabs({ tabs = [], defaultIndex = 0, showIcons = false, showBadges = false }) {
  const [active, setActive] = React.useState(defaultIndex);
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', gap: 4, borderBottom: '2px solid var(--border-default)', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        {tabs.map((t, i) => (
          <button key={t.label} onClick={() => setActive(i)}
            style={{
              fontFamily: 'var(--font-sans)', fontWeight: 600, padding: 'var(--space-2) var(--space-3)', cursor: 'pointer',
              background: 'none', border: 'none', borderBottom: i === active ? '2px solid var(--sky-500)' : '2px solid transparent',
              color: i === active ? 'var(--text-primary)' : 'var(--slate-400)', marginBottom: -2, flex: '1 1 0%', fontSize: 'var(--text-base)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, whiteSpace: 'nowrap', boxSizing: 'border-box'
            }}>
            {showIcons && t.icon && <TabIcon name={t.icon} />}
            {t.label}
            {showBadges && t.badge != null && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', background: 'var(--slate-100)', borderRadius: 'var(--radius-full)', padding: '1px 8px' }}>{t.badge}</span>}
          </button>
        ))}
      </div>
      <div style={{ padding: '20px 4px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {tabs[active] && tabs[active].content}
      </div>
    </div>
  );
}
