import React from 'react';
export function ProgressBar({ label, value = 0, total = 100, status = 'active', showPercent = true }) {
  const pct = Math.max(0, Math.min(100, (value / total) * 100));
  const colors = { active: 'var(--sky-500)', success: 'var(--status-success)', error: 'var(--status-danger)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      {(label || showPercent) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
          {label && <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>}
          {showPercent && <span style={{ color: 'var(--text-tertiary)' }}>{Math.round(pct)}%</span>}
        </div>
      )}
      <div style={{ height: 8, borderRadius: 'var(--radius-full)', background: 'var(--slate-100)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, borderRadius: 'var(--radius-full)', background: colors[status] || colors.active, transition: 'width var(--duration-standard) var(--ease-standard)' }} />
      </div>
    </div>
  );
}
