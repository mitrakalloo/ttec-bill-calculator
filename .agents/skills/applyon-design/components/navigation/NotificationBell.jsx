import React from 'react';
export function NotificationBell({ notifications = [], onMarkAllRead, onSelect }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const unread = notifications.filter(n => !n.read).length;
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', fontFamily: 'var(--font-sans)' }}>
      <button type="button" onClick={() => setOpen(o => !o)} aria-label="Notifications"
        style={{ position: 'relative', width: 36, height: 36, borderRadius: '50%', border: 'none', background: open ? 'var(--bg-surface-sunken)' : 'var(--bg-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src="https://unpkg.com/lucide-static@latest/icons/bell.svg" style={{ width: 16, height: 16 }} alt="" />
        {unread > 0 && (
          <span style={{ position: 'absolute', top: 5, right: 6, width: 8, height: 8, borderRadius: '50%', background: 'var(--status-danger)', border: '2px solid var(--bg-surface)' }} />
        )}
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 340, maxHeight: 400, overflowY: 'auto', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', zIndex: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '1px solid var(--border-default)' }}>
            <span style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
            {unread > 0 && (
              <button type="button" onClick={onMarkAllRead} style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-link)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: '32px 14px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--text-base)' }}>No notifications</div>
          ) : notifications.map(n => (
            <div key={n.id} onClick={() => onSelect && onSelect(n)}
              style={{ display: 'flex', gap: 10, padding: '12px 14px', borderBottom: '1px solid var(--border-default)', cursor: 'pointer', background: n.read ? 'transparent' : 'var(--sky-50)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
              onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'var(--sky-50)'}>
              <img src={`https://unpkg.com/lucide-static@latest/icons/${n.icon || 'bell'}.svg`} style={{ width: 15, height: 15, flexShrink: 0, opacity: 0.7, marginTop: 2 }} alt="" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: n.read ? 500 : 700, color: 'var(--text-primary)' }}>{n.title}</span>
                {n.description && <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{n.description}</span>}
                <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>{n.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
