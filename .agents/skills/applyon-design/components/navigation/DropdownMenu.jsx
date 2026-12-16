import React from 'react';
const ReactDOM = window.ReactDOM;
export function DropdownMenu({ trigger, items = [], header, align = 'left', searchable = false, searchPlaceholder = 'Search…', nullOption, open: openProp, onOpenChange }) {
  const [openState, setOpenState] = React.useState(false);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = v => { setOpenState(v); onOpenChange && onOpenChange(v); if (!v) setQuery(''); };
  const [query, setQuery] = React.useState('');
  const ref = React.useRef(null);
  const panelRef = React.useRef(null);
  const searchRef = React.useRef(null);
  const [coords, setCoords] = React.useState(null);
  React.useEffect(() => {
    const close = e => {
      if (ref.current && ref.current.contains(e.target)) return;
      if (panelRef.current && panelRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const updateCoords = React.useCallback(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCoords(align === 'right'
      ? { top: rect.bottom + 6, right: window.innerWidth - rect.right }
      : { top: rect.bottom + 6, left: rect.left });
  }, [align]);
  React.useEffect(() => {
    if (!open) return;
    updateCoords();
    const onScrollResize = () => updateCoords();
    window.addEventListener('scroll', onScrollResize, true);
    window.addEventListener('resize', onScrollResize);
    return () => {
      window.removeEventListener('scroll', onScrollResize, true);
      window.removeEventListener('resize', onScrollResize);
    };
  }, [open, updateCoords]);
  React.useEffect(() => { if (open && searchable && searchRef.current) searchRef.current.focus(); }, [open, searchable]);
  const q = query.trim().toLowerCase();
  const visibleItems = searchable && q
    ? items.filter(item => item.divider || item.label.toLowerCase().includes(q))
    : items;
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', fontFamily: 'var(--font-sans)' }}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && coords && ReactDOM.createPortal(
        <div ref={panelRef} style={{ position: 'fixed', top: coords.top, left: coords.left, right: coords.right, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 6, minWidth: 220, zIndex: 1000 }}>
          {header && (
            <div style={{ padding: '8px 10px', marginBottom: 4, borderBottom: '1px solid var(--border-default)' }}>
              <span style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-primary)' }}>{header}</span>
            </div>
          )}
          {searchable && (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <img src="https://unpkg.com/lucide-static@latest/icons/search.svg" alt="" style={{ position: 'absolute', left: 8, width: 14, height: 14, opacity: 0.5, pointerEvents: 'none' }} />
              <input ref={searchRef} type="text" value={query} placeholder={searchPlaceholder}
                onChange={e => setQuery(e.target.value)} onClick={e => e.stopPropagation()}
                onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); if (query) setQuery(''); else setOpen(false); } }}
                style={{ width: '100%', boxSizing: 'border-box', height: 30, padding: '0 8px 0 28px', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: '#FFFFFF', color: 'var(--text-primary)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-sans)', outline: 'none' }} />
            </div>
          )}
          {searchable && visibleItems.length === 0 && (
            <div style={{ padding: '10px 10px', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', textAlign: 'center' }}>No matches found</div>
          )}
          {nullOption && (
            <React.Fragment>
              <div onClick={() => { setOpen(false); nullOption.onClick && nullOption.onClick(); }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-base)', fontWeight: 500, color: 'var(--text-tertiary)', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, flexShrink: 0 }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/user.svg" style={{ width: 15, height: 15, opacity: 0.6 }} alt="" />
                </div>
                <span style={{ flex: 1, fontStyle: 'normal', color: 'var(--text-primary)' }}>{nullOption.label}</span>
                {nullOption.selected && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" style={{ width: 16, height: 16, flexShrink: 0 }} alt="" />}
              </div>
              <div style={{ height: 1, background: 'var(--border-default)', margin: '4px 0' }} />
            </React.Fragment>
          )}
          {visibleItems.map((item, i) => item.divider ? (
            <div key={`div${i}`} style={{ height: 1, background: 'var(--border-default)', margin: '4px 0' }} />
          ) : (
            <div key={item.label} onClick={() => { if (!item.disabled) { setOpen(false); item.onClick && item.onClick(); } }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-base)', fontWeight: 500,
                color: item.destructive ? 'var(--status-danger)' : item.disabled ? 'var(--text-tertiary)' : 'var(--text-primary)',
                cursor: item.disabled ? 'not-allowed' : 'pointer', opacity: item.disabled ? 0.6 : 1 }}
              onMouseEnter={e => { if (!item.disabled) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {item.avatar && (
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--slate-400)', color: 'var(--text-on-inverse)', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.avatar}</div>
              )}
              {item.icon && <img src={`https://unpkg.com/lucide-static@latest/icons/${item.icon}.svg`} style={{ width: 15, height: 15, flexShrink: 0, opacity: item.destructive ? 1 : 0.7, filter: item.destructive ? 'invert(24%) sepia(89%) saturate(3000%) hue-rotate(340deg) brightness(90%) contrast(96%)' : 'none' }} alt="" />}
              {item.avatar ? (
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-base)' }}>{item.label}</span>
                  {item.role && <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', fontWeight: 400 }}>{item.role}</span>}
                </span>
              ) : (
                <span style={{ flex: 1, fontWeight: 400, color: item.destructive ? 'var(--status-danger)' : item.disabled ? 'var(--text-tertiary)' : 'var(--text-primary)' }}>{item.label}</span>
              )}
              {item.shortcut && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>{item.shortcut}</span>}
              {item.selected && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" style={{ width: 16, height: 16, flexShrink: 0 }} alt="" />}
            </div>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}
