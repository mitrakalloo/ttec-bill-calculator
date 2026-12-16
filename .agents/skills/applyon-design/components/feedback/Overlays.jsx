import React from 'react';
export function Modal({ open, title, children, onClose, showDismiss = true, actions = [] }) {
  if (!open) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', boxShadow: '0 24px 48px -12px rgba(10,27,46,0.35), 0 8px 24px -4px rgba(10,27,46,0.2)', width: 420, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-default)', minHeight: 45 }}>
          {title && <h3 style={{ fontSize: 'var(--text-lg)' }}>{title}</h3>}
          {showDismiss && (
            <button onClick={onClose} aria-label="Close" style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 16, height: 16 }} alt="" />
            </button>
          )}
        </div>
        <div style={{ padding: 'var(--space-6) var(--space-4)', lineHeight: 1.6 }}>{children}</div>
        {actions.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', padding: 'var(--space-2) var(--space-3)', borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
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
export function ConfirmDialog({ open, title = 'Are you sure?', description, confirmLabel = 'Delete', cancelLabel = 'Cancel', onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} showDismiss={false}
      actions={[
        { label: cancelLabel, onClick: onCancel },
        { label: confirmLabel, variant: 'danger', onClick: onConfirm }
      ]}>
      {description}
    </Modal>
  );
}
export const Overlays = { Modal, ConfirmDialog };
