import React from 'react';
function MenuIcon({ name, size }) {
  const s = size || 15;
  return <img src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`} style={{ width: s, height: s, flexShrink: 0, opacity: 0.75 }} alt="" />;
}
export function Menu({ items = [], orientation = 'vertical', activeId }) {
  const isVertical = orientation === 'vertical';
  const [openIds, setOpenIds] = React.useState(() => new Set(items.filter(i => i.children && i.defaultOpen !== false).map(i => i.id)));
  const rootRef = React.useRef(null);
  const toggle = id => setOpenIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  React.useEffect(() => {
    if (isVertical) return;
    const close = e => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpenIds(new Set()); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [isVertical]);
  return (
    <div ref={rootRef} style={{
      display: 'flex', flexDirection: isVertical ? 'column' : 'row', gap: 2,
      background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
      padding: 6, fontFamily: 'var(--font-sans)', boxShadow: 'var(--shadow-sm)',
      width: isVertical ? 220 : 'fit-content'
    }}>
      {items.map((item, i) => item.divider ? (
        <div key={'div' + i} style={isVertical
          ? { height: 1, background: 'var(--border-default)', margin: '6px 8px' }
          : { width: 1, background: 'var(--border-default)', margin: '4px 6px' }} />
      ) : item.children ? (
        <div key={item.id || item.label} style={{ position: isVertical ? 'static' : 'relative' }}>
          <div onClick={() => toggle(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
              padding: isVertical ? '9px 10px' : '8px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontSize: 'var(--text-base)', fontWeight: 500, color: 'var(--text-primary)', background: !isVertical && openIds.has(item.id) ? 'var(--bg-surface-sunken)' : 'transparent',
              transition: 'background var(--duration-fast) var(--ease-standard)'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
            onMouseLeave={e => { if (isVertical || !openIds.has(item.id)) e.currentTarget.style.background = 'transparent'; }}>
            {item.icon && <MenuIcon name={item.icon} />}
            <span style={{ flex: isVertical ? 1 : 'initial' }}>{item.label}</span>
            <MenuIcon name={isVertical ? (openIds.has(item.id) ? 'chevron-down' : 'chevron-right') : 'chevron-down'} size={13} />
          </div>
          {isVertical && openIds.has(item.id) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {item.children.map(child => (
                <div key={child.id || child.label} onClick={child.onClick}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
                    padding: '9px 10px 9px 30px', marginLeft: 10, borderLeft: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: 'var(--text-base)', fontWeight: 500,
                    color: child.id === activeId ? 'var(--sky-600)' : 'var(--text-secondary)',
                    background: child.id === activeId ? 'var(--sky-50)' : 'transparent',
                    transition: 'background var(--duration-fast) var(--ease-standard)'
                  }}
                  onMouseEnter={e => { if (child.id !== activeId) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
                  onMouseLeave={e => { if (child.id !== activeId) e.currentTarget.style.background = 'transparent'; }}>
                  {child.icon && <MenuIcon name={child.icon} size={14} />}
                  <span style={{ flex: 1 }}>{child.label}</span>
                  {child.badge != null && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', background: 'var(--slate-100)', borderRadius: 'var(--radius-full)', padding: '1px 8px' }}>{child.badge}</span>}
                </div>
              ))}
            </div>
          )}
          {!isVertical && openIds.has(item.id) && (
            <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 6, display: 'flex', flexDirection: 'column', minWidth: 180, zIndex: 10 }}>
              {item.children.map(child => (
                <div key={child.id || child.label} onClick={() => { toggle(item.id); child.onClick && child.onClick(); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
                    padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: 'var(--text-base)', fontWeight: 500,
                    color: child.id === activeId ? 'var(--sky-600)' : 'var(--text-primary)',
                    background: child.id === activeId ? 'var(--sky-50)' : 'transparent'
                  }}
                  onMouseEnter={e => { if (child.id !== activeId) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
                  onMouseLeave={e => { if (child.id !== activeId) e.currentTarget.style.background = 'transparent'; }}>
                  {child.icon && <MenuIcon name={child.icon} size={14} />}
                  <span style={{ flex: 1 }}>{child.label}</span>
                  {child.badge != null && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', background: 'var(--slate-100)', borderRadius: 'var(--radius-full)', padding: '1px 8px' }}>{child.badge}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div key={item.id || item.label} onClick={item.onClick}
          style={{
            display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
            padding: isVertical ? '9px 10px' : '8px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            fontSize: 'var(--text-base)', fontWeight: 500, color: item.id === activeId ? 'var(--sky-600)' : 'var(--text-primary)',
            background: item.id === activeId ? 'var(--sky-50)' : 'transparent',
            transition: 'background var(--duration-fast) var(--ease-standard)'
          }}
          onMouseEnter={e => { if (item.id !== activeId) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
          onMouseLeave={e => { if (item.id !== activeId) e.currentTarget.style.background = 'transparent'; }}>
          {item.icon && <MenuIcon name={item.icon} />}
          <span style={{ flex: isVertical ? 1 : 'initial' }}>{item.label}</span>
          {item.badge != null && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', background: 'var(--slate-100)', borderRadius: 'var(--radius-full)', padding: '1px 8px' }}>{item.badge}</span>}
        </div>
      ))}
    </div>
  );
}
