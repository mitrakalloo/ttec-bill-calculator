import React from 'react';
export function Dialog({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', padding: 'var(--space-5)', width: 380 }}>
        {title && <h3 style={{ marginBottom: 12, color: 'var(--text-primary)' }}>{title}</h3>}
        <div style={{ lineHeight: 1.6 }}>{children}</div>
      </div>
    </div>
  );
}
