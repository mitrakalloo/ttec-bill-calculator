import React from 'react';
export function ComparisonTable({ columns = [], rows = [] }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', padding: '14px 18px', color: 'var(--text-tertiary)', fontWeight: 600, fontSize: 'var(--text-sm)', borderBottom: '1px solid var(--border-default)' }}></th>
          {columns.map(c => (
            <th key={c.label} style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700, fontSize: 'var(--text-sm)', letterSpacing: '0.04em', textTransform: 'uppercase',
              color: c.highlight ? 'var(--sky-600)' : 'var(--text-secondary)', background: c.highlight ? 'var(--sky-50)' : 'transparent', borderBottom: '1px solid var(--border-default)' }}>{c.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.label}>
            <td style={{ padding: '12px 18px', color: 'var(--text-primary)', fontWeight: 600, borderBottom: '1px solid var(--border-default)' }}>{r.label}</td>
            {r.values.map((v, i) => (
              <td key={i} style={{ padding: '12px 18px', color: 'var(--text-secondary)', background: columns[i] && columns[i].highlight ? 'var(--sky-50)' : 'transparent', borderBottom: '1px solid var(--border-default)' }}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
