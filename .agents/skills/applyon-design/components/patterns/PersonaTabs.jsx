import React from 'react';
export function PersonaTabs({ personas = [] }) {
  const [active, setActive] = React.useState(0);
  const p = personas[active] || {};
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {personas.map((per, i) => (
          <button key={per.label} onClick={() => setActive(i)}
            style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, padding: '10px 18px', borderRadius: 'var(--radius-full)', cursor: 'pointer',
              border: i === active ? '1px solid var(--sky-500)' : '1px solid var(--border-default)',
              background: i === active ? 'var(--sky-50)' : 'var(--bg-surface)',
              color: i === active ? 'var(--sky-600)' : 'var(--text-secondary)' }}>{per.label}</button>
        ))}
      </div>
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', padding: 28 }}>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-2xl)', color: 'var(--text-primary)', marginBottom: 10 }}>{p.headline}</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.body}</div>
      </div>
    </div>
  );
}
