import React from 'react';
function NavIcon({ name, size, color }) {
  const s = size || 17;
  if (color) return <div style={{ width: s, height: s, flexShrink: 0, backgroundColor: color, WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />;
  return <img src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`} style={{ width: s, height: s, flexShrink: 0 }} alt="" />;
}
function NavRow({ icon, label, badge, active, collapsed, onClick, expandable, expanded, onToggleExpand }) {
  const [hover, setHover] = React.useState(false);
  return (
    <div onClick={expandable ? onToggleExpand : onClick}
      onMouseEnter={e => { setHover(true); if (!active) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
      onMouseLeave={e => { setHover(false); if (!active) e.currentTarget.style.background = 'transparent'; }}
      style={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: 10, padding: collapsed ? '10px' : '9px 12px',
        justifyContent: collapsed ? 'center' : 'flex-start', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
        background: active ? 'var(--slate-100)' : 'transparent',
        fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: active ? 700 : 400,
        color: active ? 'var(--slate-700)' : 'var(--text-secondary)'
      }}>
      <NavIcon name={icon} color={active ? 'var(--green-500)' : undefined} />
      {!collapsed && <span style={{ flex: 1 }}>{label}</span>}
      {!collapsed && badge != null && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--slate-500)', background: '#FFFFFF', borderRadius: 'var(--radius-full)', padding: '1px 8px' }}>{badge}</span>}
      {!collapsed && expandable && <NavIcon name={expanded ? 'chevron-down' : 'chevron-right'} size={13} />}
      {collapsed && hover && (
        <span style={{ position: 'absolute', left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: 8, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 600, padding: '6px 10px', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)', zIndex: 20 }}>
          {label}
        </span>
      )}
    </div>
  );
}
function SubNavRow({ label, active, onClick }) {
  return (
    <div onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', padding: '8px 12px 8px 30px', marginLeft: 10, borderLeft: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: active ? 600 : 400,
        color: active ? 'var(--green-600)' : 'var(--text-secondary)', background: active ? 'var(--bg-surface-sunken)' : 'transparent'
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}>
      {label}
    </div>
  );
}
export function PageSidebar({
  primaryItems = [
    { id: 'search-tasks', icon: 'search', label: 'Search Tasks' },
    { id: 'contacts', icon: 'user-round', label: 'Contacts' },
    { id: 'requests', icon: 'inbox', label: 'Requests', badge: 4 },
    { id: 'compliance', icon: 'shield', label: 'Compliance', group: 'Modules', children: [
      { id: 'lending', label: 'Lending' },
      { id: 'onboarding', label: 'Onboarding' },
      { id: 'kyc', label: 'KYC' }
    ] },
    { id: 'service', icon: 'headphones', label: 'Service', group: 'Modules', children: [
      { id: 'calls', label: 'Calls' },
      { id: 'loan-changes', label: 'Loan Changes' },
      { id: 'account-changes', label: 'Account Changes' },
      { id: 'data-requests', label: 'Data Requests' },
      { id: 'support-queries', label: 'Support Queries' }
    ] },
    { id: 'loans', icon: 'file-text', label: 'Loans', group: 'Modules' }
  ],
  secondaryLabel = 'Administration',
  secondaryItems = [
    { id: 'team', icon: 'users', label: 'Team' },
    { id: 'audit-ledger', icon: 'scroll-text', label: 'Audit Ledger' },
    { id: 'settings', icon: 'settings', label: 'Settings' }
  ],
  activeItem = 'requests',
  quotaUsed = 312, quotaTotal = 500, quotaResetDays = 11,
  forceCollapsed = false,
  onNavigate
}) {
  const [viewport, setViewport] = React.useState('desktop');
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [expandedIds, setExpandedIds] = React.useState(() => new Set(primaryItems.filter(i => i.children && i.children.some(c => c.id === activeItem)).map(i => i.id)));
  const toggleExpand = id => setExpandedIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  React.useEffect(() => {
    const mqTablet = window.matchMedia('(max-width: 1024px)');
    const mqMobile = window.matchMedia('(max-width: 680px)');
    const update = () => setViewport(mqMobile.matches ? 'mobile' : mqTablet.matches ? 'tablet' : 'desktop');
    update();
    mqTablet.addEventListener('change', update);
    mqMobile.addEventListener('change', update);
    return () => { mqTablet.removeEventListener('change', update); mqMobile.removeEventListener('change', update); };
  }, []);
  const collapsed = forceCollapsed || viewport === 'tablet';
  const pct = Math.round((quotaUsed / quotaTotal) * 100);
  const nearLimit = pct >= 90;
  const navigate = id => { onNavigate && onNavigate(id); setMobileOpen(false); };

  const body = (
    <div style={{ width: collapsed ? 72 : 240, background: 'var(--bg-surface)', borderRight: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', height: '100%', padding: 12, gap: 16, fontFamily: 'var(--font-sans)', flexShrink: 0, transition: 'width var(--duration-standard) var(--ease-standard)' }}>
      <button style={{
        display: 'flex', alignItems: 'center', gap: 8, justifyContent: collapsed ? 'center' : 'flex-start',
        padding: collapsed ? '10px' : '10px 14px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
        background: 'var(--slate-800)', color: 'var(--text-on-inverse)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600
      }} title={collapsed ? 'New Task' : undefined}>
        <NavIcon name="plus" size={16} color="var(--green-400)" />
        {!collapsed && 'New Task'}
      </button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {(() => { let lastGroup = null; return primaryItems.map(item => {
          const showHeader = item.group && item.group !== lastGroup;
          lastGroup = item.group || lastGroup;
          return (
            <React.Fragment key={item.id}>
              {showHeader && !collapsed && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-tertiary)', padding: '10px 12px 4px' }}>{item.group}</div>}
              <NavRow icon={item.icon} label={item.label} badge={item.badge} collapsed={collapsed}
                active={item.id === activeItem} onClick={() => navigate(item.id)}
                expandable={!!item.children} expanded={expandedIds.has(item.id)} onToggleExpand={() => toggleExpand(item.id)} />
              {!collapsed && item.children && expandedIds.has(item.id) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {item.children.map(child => (
                    <SubNavRow key={child.id} label={child.label} active={child.id === activeItem} onClick={() => navigate(child.id)} />
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        }); })()}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {!collapsed && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-tertiary)', padding: '4px 12px 6px' }}>{secondaryLabel}</div>}
        {secondaryItems.map(item => (
          <NavRow key={item.id} icon={item.icon} label={item.label} collapsed={collapsed} active={item.id === activeItem} onClick={() => navigate(item.id)} />
        ))}
      </div>
      <div style={{ paddingTop: collapsed ? 10 : 14, borderTop: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: collapsed ? 6 : 8, alignItems: collapsed ? 'center' : 'stretch', marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--slate-500)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
          <NavIcon name="gauge" size={14} color="var(--slate-500)" />{!collapsed && 'Token Usage'}
        </div>
        {!collapsed && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', color: nearLimit ? 'var(--status-danger)' : 'var(--green-500)' }}>{quotaUsed}k / {quotaTotal}k</div>}
        <div style={{ height: 6, borderRadius: 3, background: 'var(--slate-200)', width: collapsed ? 32 : 'auto' }}>
          <div style={{ height: 6, borderRadius: 3, width: pct + '%', background: nearLimit ? 'var(--status-danger)' : 'var(--green-400)' }} />
        </div>
        {!collapsed && <div style={{ fontSize: 'var(--text-base)', fontWeight: nearLimit ? 700 : 400, color: nearLimit ? 'var(--status-danger)' : 'var(--slate-400)' }}>{nearLimit ? `Limit reached · resets in ${quotaResetDays}d` : `${pct}% used · resets in ${quotaResetDays}d`}</div>}
        {!collapsed && (
          <button onClick={() => navigate('token-usage')} style={{
            marginTop: 4, padding: '7px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)',
            background: 'transparent', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, cursor: 'pointer'
          }}>
            Manage
          </button>
        )}
      </div>
    </div>
  );

  if (viewport === 'mobile') {
    return (
      <React.Fragment>
        <button onClick={() => setMobileOpen(true)} style={{ position: 'fixed', top: 12, left: 12, zIndex: 30, width: 40, height: 40, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <NavIcon name="menu" size={18} />
        </button>
        {mobileOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,27,46,0.4)', zIndex: 40, display: 'flex' }} onClick={() => setMobileOpen(false)}>
            <div onClick={e => e.stopPropagation()} style={{ height: '100%', boxShadow: 'var(--shadow-lg)' }}>
              {React.cloneElement(body, { style: { ...body.props.style, width: 260 } })}
            </div>
          </div>
        )}
      </React.Fragment>
    );
  }
  return body;
}
