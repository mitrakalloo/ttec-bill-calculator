import React from 'react';
export function FilterDropdown({ label, options, value, onChange, showAll = true, multiSelect = false, colorizeSelected = true }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const selectedList = Array.isArray(value) ? value : (value ? [value] : []);
  const hasSelection = selectedList.length > 0;
  const display = multiSelect
    ? (selectedList.length ? (selectedList.length === 1 ? selectedList[0] : `${selectedList.length} selected`) : 'All')
    : (value || 'All');
  const isChecked = o => selectedList.includes(o);
  function selectOption(o) {
    if (multiSelect) {
      const next = isChecked(o) ? selectedList.filter(x => x !== o) : [...selectedList, o];
      onChange(next);
    } else {
      onChange(o === value ? null : o);
      setOpen(false);
    }
  }
  function selectAll() {
    onChange(multiSelect ? [] : null);
    if (!multiSelect) setOpen(false);
  }
  const active = colorizeSelected && hasSelection;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen(o => !o)} className="ds-filter-pill-btn"
        style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, padding: '7px 12px', boxSizing: 'border-box', borderRadius: 'var(--radius-full)', border: `1px solid ${active ? 'var(--sky-500)' : 'var(--border-default)'}`, background: active ? 'var(--sky-50)' : 'var(--bg-surface)', color: active ? 'var(--sky-600)' : 'var(--text-secondary)', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
        {label}: {display}
        <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" style={{ width: 12, height: 12, opacity: 0.7 }} alt="" />
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 4, minWidth: 180, zIndex: 10 }}>
          {showAll && (
            <React.Fragment>
              <div key="__all" onClick={selectAll}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                All
                {!hasSelection && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" style={{ width: 14, height: 14 }} alt="" />}
              </div>
              <div style={{ height: 1, background: 'var(--border-default)', margin: '4px 0' }} />
            </React.Fragment>
          )}
          {options.map(o => (
            <div key={o} onClick={() => selectOption(o)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', background: 'transparent', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {o}
              {isChecked(o) && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" style={{ width: 14, height: 14 }} alt="" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
