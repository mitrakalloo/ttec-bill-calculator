import React from 'react';
import { Button } from '../core/Button.jsx';
export function EmptyState({ icon = 'inbox', title, description, actionLabel, onAction }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-3)', padding: '48px 24px', fontFamily: 'var(--font-sans)' }}>
      <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--bg-surface-sunken)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src={`https://unpkg.com/lucide-static@latest/icons/${icon}.svg`} style={{ width: 20, height: 20, opacity: 0.6 }} alt="" />
      </div>
      <div style={{ boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {title && <div style={{ fontSize: 'var(--text-body-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>}
        {description && <div style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', maxWidth: 320, lineHeight: 1.5 }}>{description}</div>}
      </div>
      {actionLabel && (
        <div style={{ marginTop: 8 }}><Button variant="primary" size="md" onClick={onAction} style={{ background: 'var(--bg-accent)' }}>{actionLabel}</Button></div>
      )}
    </div>
  );
}
