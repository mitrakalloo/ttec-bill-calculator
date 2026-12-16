import React from 'react';
export function DataTable({ columns = [], rows = [], getRowId = r => r.id, selectable = false, selected = [], onSelectChange, sortKey, sortDir = 'asc', onSortChange, emptyState, footer, frozenFirstColumn = false }) {
  const allSelected = rows.length > 0 && selected.length === rows.length;
  const toggleAll = () => onSelectChange && onSelectChange(allSelected ? [] : rows.map(getRowId));
  const toggleRow = id => onSelectChange && onSelectChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  const sort = key => {
    if (!onSortChange) return;
    onSortChange(key, sortKey === key && sortDir === 'asc' ? 'desc' : 'asc');
  };
  if (rows.length === 0 && emptyState) {
    return <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)' }}>{emptyState}</div>;
  }
  const checkboxColWidth = 44;
  const frozenLeft = selectable ? checkboxColWidth : 0;
  const frozenShadow = { boxShadow: '2px 0 6px -2px rgb(0 0 0 / 0.15)' };
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', fontFamily: 'var(--font-sans)' }}>
      <div style={{ overflowX: frozenFirstColumn ? 'auto' : 'visible' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: frozenFirstColumn ? 'fixed' : 'auto' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
              {selectable && (
                <th style={{ width: checkboxColWidth, minWidth: checkboxColWidth, padding: 'var(--space-3)', ...(frozenFirstColumn ? { position: 'sticky', left: 0, zIndex: 2, backgroundColor: 'inherit' } : {}) }}>
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} style={{ width: 15, height: 15, accentColor: 'var(--sky-500)' }} />
                </th>
              )}
              {columns.map((col, ci) => (
                <th key={col.key} onClick={() => col.sortable && sort(col.key)}
                  style={{ textAlign: col.align || 'left', padding: '10px 16px', fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-secondary)', cursor: col.sortable ? 'pointer' : 'default', whiteSpace: 'nowrap',
                    minWidth: frozenFirstColumn ? (ci === 0 ? 160 : 140) : undefined,
                    ...(frozenFirstColumn && ci === 0 ? { position: 'sticky', left: frozenLeft, zIndex: 2, backgroundColor: 'inherit', ...frozenShadow } : {}) }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <img src={`https://unpkg.com/lucide-static@latest/icons/chevron-${sortDir === 'asc' ? 'up' : 'down'}.svg`} style={{ width: 12, height: 12 }} alt="" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const id = getRowId(row);
              return (
                <tr key={id} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-default)', background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  {selectable && (
                    <td style={{ padding: 'var(--space-3)', ...(frozenFirstColumn ? { position: 'sticky', left: 0, zIndex: 1, backgroundColor: 'inherit' } : {}) }}>
                      <input type="checkbox" checked={selected.includes(id)} onChange={() => toggleRow(id)} style={{ width: 15, height: 15, accentColor: 'var(--sky-500)' }} />
                    </td>
                  )}
                  {columns.map((col, ci) => (
                    <td key={col.key} style={{ textAlign: col.align || 'left', padding: '12px 16px', fontSize: 'var(--text-base)', color: 'var(--text-primary)', whiteSpace: frozenFirstColumn ? 'nowrap' : undefined,
                      ...(frozenFirstColumn && ci === 0 ? { position: 'sticky', left: frozenLeft, zIndex: 1, backgroundColor: 'inherit', ...frozenShadow } : {}) }}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footer && (
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)', fontSize: 'var(--text-base)', color: 'var(--text-secondary)' }}>
          {footer}
        </div>
      )}
    </div>
  );
}
