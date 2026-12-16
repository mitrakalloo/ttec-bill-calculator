import React from 'react';
const WIDTHS = { narrow: 320, medium: 480, wide: 640 };
export function Drawer({ open, title, children, onClose, showDismiss = true, position = 'right', size = 'medium', actions = [], footer }) {
  const [mounted, setMounted] = React.useState(open);
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') onClose && onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  React.useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => cancelAnimationFrame(id);
    } else {
      setEntered(false);
      const t = setTimeout(() => setMounted(false), 220);
      return () => clearTimeout(t);
    }
  }, [open]);
  if (!mounted) return null;
  const width = WIDTHS[size] || WIDTHS.medium;
  const side = position === 'left' ? 'left' : 'right';
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', justifyContent: side === 'left' ? 'flex-start' : 'flex-end', zIndex: 50, opacity: entered ? 1 : 0, transition: 'opacity 220ms ease' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-surface)', width, maxWidth: '100%', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: side === 'left' ? '12px 0 32px -8px rgba(10,27,46,0.25)' : '-12px 0 32px -8px rgba(10,27,46,0.25)', transform: entered ? 'translateX(0)' : `translateX(${side === 'left' ? '-100%' : '100%'})`, transition: 'transform 240ms cubic-bezier(0.32,0.72,0,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', padding: 'var(--space-4)', borderBottom: '1px solid var(--border-default)', minHeight: 45, flexShrink: 0 }}>
          {title && <h3 style={{ fontSize: 'var(--text-lg)' }}>{title}</h3>}
          {showDismiss && (
            <button onClick={onClose} aria-label="Close" style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 16, height: 16 }} alt="" />
            </button>
          )}
        </div>
        <div style={{ padding: 'var(--space-2) var(--space-4)', lineHeight: 1.6, overflowY: 'auto', flex: 1, minHeight: 0 }}>{children}</div>
        {footer && (
          <div style={{ padding: 'var(--space-3) var(--space-4)', borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)', flexShrink: 0 }}>{footer}</div>
        )}
        {actions.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', padding: 'var(--space-2) var(--space-3)', borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)', flexShrink: 0 }}>
            {actions.map(a => (
              <button key={a.label} onClick={a.onClick}
                style={{
                  fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer',
                  border: a.variant === 'primary' || a.variant === 'danger' ? 'none' : '1px solid var(--border-strong)',
                  background: a.variant === 'primary' ? 'var(--bg-accent)' : a.variant === 'danger' ? 'var(--status-danger)' : 'transparent',
                  color: a.variant === 'primary' || a.variant === 'danger' ? 'var(--text-on-accent)' : 'var(--text-primary)'
                }}>{a.label}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
