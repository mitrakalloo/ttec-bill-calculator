import React from 'react';
export function DataFlowDiagram({ steps = [] }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, background: 'var(--bg-inverse)', padding: '40px 24px', borderRadius: 'var(--radius-lg)' }}>
      {steps.map((s, i) => (
        <React.Fragment key={s.label}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
            <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-on-inverse)', background: 'var(--bg-inverse-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sky-300)' }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-on-inverse)', textAlign: 'center' }}>{s.label}</div>
          </div>
          {i < steps.length - 1 && <div style={{ flex: '0 0 40px', height: 1, background: 'var(--border-on-inverse)' }} />}
        </React.Fragment>
      ))}
    </div>
  );
}
