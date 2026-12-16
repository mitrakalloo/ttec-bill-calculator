import React from 'react';
function pageList(current, total) {
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  let prev;
  sorted.forEach(p => {
    if (prev !== undefined && p - prev > 1) out.push('…');
    out.push(p);
    prev = p;
  });
  return out;
}
export function Pagination({ page = 1, totalPages = 1, onChange, totalItems, pageSize, pageSizeOptions, onPageSizeChange }) {
  const go = p => { if (p >= 1 && p <= totalPages && p !== page) onChange && onChange(p); };
  const btnStyle = active => ({
    minWidth: 44, height: 44, padding: '0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
    borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600,
    background: active ? 'var(--navy-900)' : 'transparent', color: active ? 'var(--text-on-inverse)' : 'var(--text-secondary)'
  });
  const showRange = totalItems !== undefined && pageSize !== undefined;
  const rangeStart = showRange ? Math.min((page - 1) * pageSize + 1, totalItems) : 0;
  const rangeEnd = showRange ? Math.min(page * pageSize, totalItems) : 0;
  const showPageSize = Array.isArray(pageSizeOptions) && pageSizeOptions.length > 0 && onPageSizeChange;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-sans)', gap: 'var(--space-4)', flexWrap: 'wrap', rowGap: 'var(--space-2)' }}>
      {showRange && (
        <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)' }}>
          Showing {rangeStart}–{rangeEnd} of {totalItems}
        </span>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto', flexGrow: 1, justifyContent: 'center' }}>
        <button onClick={() => go(1)} disabled={page <= 1} aria-label="First page"
          style={{ ...btnStyle(false), opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/chevrons-left.svg" style={{ width: 15, height: 15 }} alt="" />
        </button>
        <button onClick={() => go(page - 1)} disabled={page <= 1} aria-label="Previous page"
          style={{ ...btnStyle(false), opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-left.svg" style={{ width: 15, height: 15 }} alt="" />
        </button>
        <span style={{ padding: '0 8px', fontSize: 'var(--text-base)', color: 'var(--text-secondary)' }}>Page {page} of {totalPages}</span>
        <button onClick={() => go(page + 1)} disabled={page >= totalPages} aria-label="Next page"
          style={{ ...btnStyle(false), opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-right.svg" style={{ width: 15, height: 15 }} alt="" />
        </button>
        <button onClick={() => go(totalPages)} disabled={page >= totalPages} aria-label="Last page"
          style={{ ...btnStyle(false), opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/chevrons-right.svg" style={{ width: 15, height: 15 }} alt="" />
        </button>
      </div>
      {showPageSize && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--text-secondary)' }}>
          Items per page
          <select
            value={pageSize}
            onChange={e => onPageSizeChange(Number(e.target.value))}
            style={{
              height: 44, minWidth: 44, boxSizing: 'border-box', padding: '0 var(--space-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)',
              background: 'var(--bg-page)', color: 'var(--text-primary)', cursor: 'pointer'
            }}
          >
            {pageSizeOptions.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
