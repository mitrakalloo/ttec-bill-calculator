import React from 'react';
function AvatarIcon({ name, size }) {
  const s = size || 15;
  return <img src={`https://unpkg.com/lucide-static@latest/icons/${name}.svg`} style={{ width: s, height: s, flexShrink: 0, opacity: 0.75 }} alt="" />;
}
export function UserAvatar({ name = '', email = '', size, variant = 'default', items }) {
  const small = variant === 'small';
  const avatarSize = size || (small ? 26 : 36);
  const avatarDim = size ? size : (small ? 'var(--space-6)' : 'var(--space-8)');
  const avatarFontSize = size ? avatarSize * 0.38 : (small ? 'var(--text-sm)' : undefined);
  const menuFontSize = small ? 'var(--text-sm)' : 'var(--text-base)';
  const menuPad = small ? '6px 8px' : '9px 10px';
  const menuMinWidth = small ? 168 : 200;
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const initials = name.trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
  const defaultItems = [
    { icon: 'settings', label: 'Settings' },
    { divider: true },
    { icon: 'log-out', label: 'Sign out' }
  ];
  const menuItems = items || defaultItems;
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block', fontFamily: 'var(--font-sans)' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: avatarDim, height: avatarDim, borderRadius: '50%', border: 'none', cursor: 'pointer',
        background: 'var(--navy-900)', color: 'var(--text-on-inverse)', ...(avatarFontSize ? { fontSize: avatarFontSize } : {}), fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        outline: open ? '2px solid var(--focus-ring)' : 'none', outlineOffset: 2
      }}>{initials}</button>
      {open && (
        <div style={{ position: 'absolute', top: '125%', right: 0, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 6, minWidth: menuMinWidth, zIndex: 20 }}>
          {(name || email) && (
            <div style={{ padding: '8px 10px', marginBottom: 4, borderBottom: '1px solid var(--border-default)' }}>
              {name && <div style={{ fontSize: menuFontSize, fontWeight: 600, color: 'var(--text-primary)' }}>{name}</div>}
              {email && <div style={{ fontSize: menuFontSize, color: 'var(--text-tertiary)' }}>{email}</div>}
            </div>
          )}
          {menuItems.map((item, i) => item.divider ? (
            <div key={'div' + i} style={{ height: 1, background: 'var(--border-default)', margin: '6px 8px' }} />
          ) : (
            <div key={item.label} onClick={() => { setOpen(false); item.onClick && item.onClick(); }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: menuPad, borderRadius: 'var(--radius-sm)', fontSize: menuFontSize, fontWeight: 500, color: item.danger ? 'var(--status-danger)' : 'var(--text-primary)', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {item.icon && <AvatarIcon name={item.icon} />}{item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
