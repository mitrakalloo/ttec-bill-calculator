import React from 'react';
import { IconButton } from '../core/Button.jsx';
import { NavSearch } from './NavSearch.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { UserAvatar } from './UserAvatar.jsx';
function useIsMobile(ref, breakpoint = 640) {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      setIsMobile(w < breakpoint);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [breakpoint]);
  return isMobile;
}

export function Navbar({ sidebarCollapsed = false, onToggleSidebar, tenantName = 'Meridian Federal', logoSrc, notifications = [], onMarkAllRead, onSelectNotification, userName = '', userEmail = '', userMenuItems }) {
  const rootRef = React.useRef(null);
  const isMobile = useIsMobile(rootRef);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  const logo = logoSrc
    ? <img src={logoSrc} alt="" style={{ width: 24, height: 24, borderRadius: 'var(--radius-sm)', objectFit: 'cover', flexShrink: 0 }} />
    : <div style={{ width: 24, height: 24, borderRadius: 'var(--radius-sm)', background: 'var(--sky-500)', flexShrink: 0 }} />;

  return (
    <div ref={rootRef} style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-default)', fontFamily: 'var(--font-sans)' }}>
      {!isMobile ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 20px' }}>
          <IconButton icon={sidebarCollapsed ? 'panel-left-open' : 'panel-left-close'} variant="ghost" onClick={onToggleSidebar} label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingRight: 16, marginRight: 4, color: 'var(--text-secondary)', fontWeight: 600, fontSize: 'var(--text-base)', whiteSpace: 'nowrap' }}>
            {logo}
            {tenantName}
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <NavSearch />
          </div>
          <NotificationBell notifications={notifications} onMarkAllRead={onMarkAllRead} onSelect={onSelectNotification} />
          <UserAvatar name={userName} email={userEmail} items={userMenuItems} />
        </div>
      ) : mobileSearchOpen ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <NavSearch />
          </div>
          <IconButton icon="x" variant="ghost" size="sm" onClick={() => setMobileSearchOpen(false)} label="Close search" />
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
          <IconButton icon={sidebarCollapsed ? 'panel-left-open' : 'panel-left-close'} variant="ghost" size="sm" iconSize={16} onClick={onToggleSidebar} label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0, color: 'var(--text-secondary)', fontWeight: 600, fontSize: 'var(--text-base)', overflow: 'hidden' }}>
            {logo}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tenantName}</span>
          </div>
          <IconButton icon="search" variant="ghost" size="sm" iconSize={16} onClick={() => setMobileSearchOpen(true)} label="Search" />
          <NotificationBell notifications={notifications} onMarkAllRead={onMarkAllRead} onSelect={onSelectNotification} />
          <UserAvatar name={userName} email={userEmail} items={userMenuItems} />
        </div>
      )}
    </div>
  );
}
