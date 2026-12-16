import React from 'react';
export function DilemmaCard({ icon, title, description }) {
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sky-600)' }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>{title}</div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{description}</div>
    </div>
  );
}
