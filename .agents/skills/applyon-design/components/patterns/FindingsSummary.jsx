import React from 'react';
import { Badge } from '../feedback/Badge.jsx';
const statusTone = { verified: 'success', 'needs-review': 'warning', flagged: 'danger' };
const toneIcon = { positive: 'check-circle-2', warning: 'alert-triangle', negative: 'x-circle', neutral: 'circle' };
const toneColor = { positive: 'var(--status-success)', warning: 'var(--status-warning)', negative: 'var(--status-danger)', neutral: 'var(--text-tertiary)' };
export function FindingsSummary({ title = 'Key Findings', summary, items = [], source, status, collapsible = false, defaultExpanded = true }) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const showItems = items.length > 0 && (!collapsible || expanded);
  return (
    <div style={{ width: '100%', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: showItems ? 'var(--space-2)' : 0 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{title}</span>
            {status && <Badge tone={statusTone[status.tone] || 'neutral'}>{status.label}</Badge>}
          </div>
          {summary && <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{summary}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {source && (
            <button onClick={source.onClick} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface-sunken)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '4px 10px 4px 8px', cursor: source.onClick ? 'pointer' : 'default', font: 'inherit' }}>
              <img src="https://unpkg.com/lucide-static@latest/icons/paperclip.svg" style={{ width: 12, height: 12, opacity: 0.6 }} alt="" />
              <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{source.name}</span>
            </button>
          )}
          {collapsible && (
            <button onClick={() => setExpanded(e => !e)} aria-label={expanded ? 'Collapse' : 'Expand'} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, backgroundColor: '#FFFFFF', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', cursor: 'pointer' }}>
              <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" style={{ width: 13, height: 13, opacity: 0.6, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} alt="" />
            </button>
          )}
        </div>
      </div>
      {showItems && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: it.detail ? 'var(--space-2)' : 10 }}>
              <div style={{ width: 18, height: 16, marginTop: 2, flexShrink: 0, backgroundColor: toneColor[it.tone || 'neutral'], WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${toneIcon[it.tone || 'neutral']}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${toneIcon[it.tone || 'neutral']}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ fontWeight: 600 }}>{it.label}</span>
                {it.detail && <span style={{ fontSize: 'var(--text-base)', color: 'var(--slate-400)' }}>{it.detail}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
