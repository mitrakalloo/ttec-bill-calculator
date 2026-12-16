import React from 'react';
import { FilterDropdown } from './FilterDropdown.jsx';
// Layout contract: each FilterDropdown button is ~90-140px wide depending on label/value length.
// FilterOptions wraps its own buttons onto additional rows rather than forcing the whole
// filter block below the search field — budget roughly (num filters * 110px) of flexible
// width per row when sizing a parent container.


function MoreFiltersMenu({ filters }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const activeCount = filters.filter(f => f.value && (!Array.isArray(f.value) || f.value.length)).length;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen(o => !o)} className="ds-filter-pill-btn"
        style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, padding: '7px 12px', boxSizing: 'border-box', borderRadius: 'var(--radius-full)', border: `1px solid ${activeCount ? 'var(--sky-500)' : 'var(--border-default)'}`, background: activeCount ? 'var(--sky-50)' : 'var(--bg-surface)', color: activeCount ? 'var(--sky-600)' : 'var(--text-secondary)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
        More Filters
        {activeCount > 0 && (
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 16, height: 16, padding: '0 4px', borderRadius: 'var(--radius-full)', background: 'var(--sky-600)', fontSize: 11, fontWeight: 700, lineHeight: 1, color: 'white' }}>
            {activeCount}
          </span>
        )}
        <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" style={{ width: 12, height: 12, opacity: 0.7 }} alt="" />
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 8, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {filters.map(f => <FilterDropdown key={f.label} label={f.label} options={f.options} value={f.value} onChange={v => f.onChange && f.onChange(v)} />)}
        </div>
      )}
    </div>
  );
}

export function FilterOptions({ filters = [], visibleCount = 2, onClearAll }) {
  const activeCount = filters.filter(f => f.value).length;
  const visible = filters.slice(0, visibleCount);
  const overflow = filters.slice(visibleCount);
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)', fontFamily: 'var(--font-sans)', flex: '1 1 240px', minWidth: 0, justifyContent: 'flex-end' }}>
      {visible.map(f => <FilterDropdown key={f.label} label={f.label} options={f.options} value={f.value} onChange={v => f.onChange && f.onChange(v)} />)}
      {overflow.length > 0 && <MoreFiltersMenu filters={overflow} />}
      {activeCount > 0 && (
        <button type="button" onClick={onClearAll} className="ds-filter-pill-btn" style={{ display: 'flex', alignItems: 'center', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-link)', background: 'none', border: 'none', cursor: 'pointer', padding: '0 4px', boxSizing: 'border-box', whiteSpace: 'nowrap', flexShrink: 0 }}>
          Clear All
        </button>
      )}
    </div>
  );
}
