import React from 'react';
function hostFrom(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }
export function Sources({ items = [] }) {
  const [expanded, setExpanded] = React.useState(false);
  if (!items.length) return null;
  return (
    <div style={{ fontFamily: 'var(--font-sans)', maxWidth: 480 }}>
      <button onClick={() => setExpanded(e => !e)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit' }}>
        <img src="https://unpkg.com/lucide-static@latest/icons/link.svg" style={{ width: 13, height: 13, opacity: 0.6 }} alt="" />
        <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-secondary)' }}>{items.length} source{items.length > 1 ? 's' : ''}</span>
        <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" style={{ width: 12, height: 12, opacity: 0.5, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} alt="" />
      </button>
      {expanded && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((s, i) => (
            <a key={i} href={s.url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'var(--text-primary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <img src={`https://www.google.com/s2/favicons?domain=${hostFrom(s.url)}&sz=32`} style={{ width: 14, height: 14, borderRadius: 3, flexShrink: 0 }} alt="" />
              <span style={{ fontSize: 'var(--text-body-lg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title || hostFrom(s.url)}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
