import React from 'react';
import { Timeline, TimelineActivity } from './TimelineActivity.jsx';
import { EmptyState } from '../data/EmptyState.jsx';

export function AuditTrailCard({ title = 'Audit Trail', entries = [], maxItems = 3, onViewAll }) {
  const sorted = React.useMemo(() => {
    if (!entries.some(e => e.date)) return entries;
    return [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [entries]);
  const shown = sorted.slice(0, maxItems);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontWeight: 700, textTransform: 'uppercase', color: 'var(--slate-600)', fontSize: 'var(--text-base)' }}>{title}</div>
        {onViewAll && (
          <a href="#" onClick={e => { e.preventDefault(); onViewAll(); }}
            style={{ display: 'flex', alignItems: 'center', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--sky-500)', textDecoration: 'none' }}
            onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}>
            View All
            <div style={{ width: 14, height: 14, background: 'currentColor', WebkitMask: 'url(https://unpkg.com/lucide-static@latest/icons/arrow-right.svg) no-repeat center/contain', mask: 'url(https://unpkg.com/lucide-static@latest/icons/arrow-right.svg) no-repeat center/contain' }} />
          </a>
        )}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon="file-search" title="No activity yet" description="Changes to this record will show up here." />
      ) : (
        <Timeline>
          {shown.map((e, i) => (
            <TimelineActivity key={e.id} icon={e.icon || 'pencil'} category={e.actor} user={e.role} description={e.description} timestamp={e.timestamp} isLast={i === shown.length - 1} />
          ))}
        </Timeline>
      )}
    </div>
  );
}

