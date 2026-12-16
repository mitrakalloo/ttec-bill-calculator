import React from 'react';
export function StepProgress({ steps = [], currentIndex = 0 }) {
  const n = steps.length;
  const colorFor = i => {
    if (i <= currentIndex) return 'var(--slate-400)';
    if (i === currentIndex + 1) return 'var(--slate-300)';
    return 'var(--slate-200)';
  };
  const textColorFor = i => {
    if (i <= currentIndex) return 'var(--slate-900)';
    return 'var(--slate-600)';
  };
  return (
    <div style={{ display: 'flex', width: '100%', fontFamily: 'var(--font-sans)' }}>
      {steps.map((label, i) => (
        <div key={label} style={{
          position: 'relative', flex: 1, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
          background: colorFor(i),
          clipPath: i === 0
            ? 'polygon(100% 50%, 95% 100%, 0% 100%, 0% 0%, 95% 0%)'
            : i === n - 1
            ? 'polygon(100% 100%, 0% 100%, 5% 50%, 0% 0%, 100% 0%)'
            : 'polygon(100% 50%, 95% 100%, 0% 100%, 5% 50%, 0% 0%, 95% 0%)',
          userSelect: 'none',
          borderRadius: (i === 0 || i === n - 1) ? 'var(--radius-sm)' : undefined,
          marginLeft: i === 0 ? undefined : -5,
          marginRight: i === n - 1 ? undefined : -5
        }}>
          <span style={{
            fontWeight: 700,
            color: textColorFor(i),
            userSelect: 'none',
            textAlign: 'center', width: '100%'
          }}>{label}</span>
        </div>
      ))}
    </div>
  );
}
