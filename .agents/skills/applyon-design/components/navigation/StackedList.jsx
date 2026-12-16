import React from 'react';
function ListIcon({ name, size, color }) {
  const s = size || 15;
  if (color) return <span style={{ display: 'inline-block', width: s, height: s, flexShrink: 0, backgroundColor: color, WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />;
  return <img src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`} style={{ width: s, height: s, flexShrink: 0 }} alt="" />;
}
export function StackedList({ items = [], showBadges = true, showIcons = true, selectedId, getId = item => item.id, onSelect, bare = false }) {
  return (
    <div style={{ background: 'var(--bg-surface)', border: bare ? 'none' : '1px solid var(--border-default)', borderRadius: bare ? 0 : 'var(--radius-md)', overflow: 'hidden', fontFamily: 'var(--font-sans)' }}>
      {items.map((item, i) => (
        <div key={item.refNumber || item.title} onClick={() => onSelect && onSelect(item)}
          style={{ padding: 'var(--space-3) var(--space-4)', cursor: onSelect ? 'pointer' : 'default', borderTop: i === 0 ? 'none' : '1px solid var(--border-default)', background: selectedId !== undefined && getId(item) === selectedId ? 'color-mix(in srgb, var(--green-100) 25%, transparent)' : 'transparent' }}
          onMouseEnter={e => { if (getId(item) !== selectedId) e.currentTarget.style.background = 'var(--slate-50)'; }}
          onMouseLeave={e => { if (getId(item) !== selectedId) e.currentTarget.style.background = 'transparent'; }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 0, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
              {showIcons && item.icon && <ListIcon name={item.icon} />}
              <span style={{ fontSize: 'var(--text-body)', fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</span>
              {item.refNumber && <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>{item.refNumber}</span>}
              {showBadges && item.badges && item.badges.length > 0 && item.badges.map(b => (
                <span key={b.label} style={{
                  fontWeight: 600, padding: '2px 9px', borderRadius: 'var(--radius-full)',
                  background: b.tone === 'warning' ? 'var(--status-warning-bg)' : b.tone === 'danger' ? 'var(--status-danger-bg)' : b.tone === 'success' ? 'var(--status-success-bg)' : b.tone === 'info' ? 'var(--status-info-bg)' : 'var(--slate-100)',
                  color: b.tone === 'warning' ? 'var(--status-warning)' : b.tone === 'danger' ? 'var(--status-danger)' : b.tone === 'success' ? 'var(--status-success)' : b.tone === 'info' ? 'var(--status-info)' : 'var(--slate-700)'
                }}>{b.label}</span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              {item.timestamp && <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>{item.timestamp}</span>}
              {selectedId !== undefined && getId(item) === selectedId && <ListIcon name="check" size={16} color="var(--green-600)" />}
            </div>
          </div>
          {(item.phone || item.subinfo) && (
            <div style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-1)', marginLeft: showIcons && item.icon ? 23 : 0 }}>
              {[item.phone, item.subinfo].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
