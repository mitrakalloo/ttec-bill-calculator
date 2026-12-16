import React from 'react';
import { Drawer } from '../feedback/Drawer.jsx';
import { FilterOptions } from '../data/FilterOptions.jsx';
import { EmptyState } from '../data/EmptyState.jsx';
import { Pagination } from '../navigation/Pagination.jsx';
import { DatePicker } from '../forms/DatePicker.jsx';
import { Timeline, TimelineActivity } from './TimelineActivity.jsx';

function inRange(date, range) {
  if (!range || (!range.start && !range.end)) return true;
  const d = new Date(date);
  if (range.start && d < range.start) return false;
  if (range.end) {
    const end = new Date(range.end);
    end.setHours(23, 59, 59, 999);
    if (d > end) return false;
  }
  return true;
}

export function AuditTrailDrawer({
  open,
  onClose,
  title = 'Audit Trail',
  record,
  position = 'right',
  size = 'medium',
  entries = [],
  pageSize = 10,
  onExport
}) {
  const [actor, setActor] = React.useState(null);
  const [dateRange, setDateRange] = React.useState({ start: null, end: null });
  const [page, setPage] = React.useState(1);

  const actors = React.useMemo(() => [...new Set(entries.map(e => e.actor).filter(Boolean))], [entries]);

  const sorted = React.useMemo(() => {
    if (!entries.some(e => e.date)) return entries;
    return [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [entries]);

  const filtered = React.useMemo(() => {
    return sorted.filter(e => {
      if (actor && e.actor !== actor) return false;
      if (e.date && !inRange(e.date, dateRange)) return false;
      return true;
    });
  }, [sorted, actor, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  React.useEffect(() => { if (page > totalPages) setPage(totalPages); }, [totalPages, page]);
  React.useEffect(() => { setPage(1); }, [actor, dateRange]);

  const start = (page - 1) * pageSize;
  const pageEntries = filtered.slice(start, start + pageSize);

  return (
    <Drawer open={open} onClose={onClose} title={`${title} (${filtered.length})`} position={position} size={size}
      actions={onExport ? [{ label: 'Export CSV', variant: 'default', onClick: onExport }] : []}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {record && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>{record}</div>}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 320px', minWidth: 280 }}>
              <FilterOptions
                filters={actors.length > 0 ? [{ label: 'User', options: actors, value: actor, onChange: setActor }] : []}
                onClearAll={() => { setActor(null); setDateRange({ start: null, end: null }); }} />
            </div>
            <DatePicker range placeholder="Any date" rangePresets value={dateRange} onChange={v => setDateRange(v || { start: null, end: null })} />
          </div>
          {pageEntries.length === 0 ? (
            <EmptyState icon="file-search" title="No matching records" description="Adjust your search or filters to see more of the change history." />
          ) : (
            <Timeline>
              {pageEntries.map((e, i) => (
                <TimelineActivity key={e.id} icon={e.icon || 'pencil'} category={e.actor} user={e.role} description={e.description} timestamp={e.timestamp} isLast={i === pageEntries.length - 1} />
              ))}
            </Timeline>
          )}
        </div>
        {totalPages > 1 && (
          <div style={{ flexShrink: 0, marginTop: 'var(--space-2)' }}>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
          </div>
        )}
      </div>
    </Drawer>
  );
}
