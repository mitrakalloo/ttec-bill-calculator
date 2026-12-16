import React from 'react';
export function Tag({ children, onRemove }) {
  const [popping, setPopping] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { const id = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(id); }, []);
  const handleRemove = () => {
    setPopping(true);
    setTimeout(() => onRemove && onRemove(), 160);
  };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', background: 'var(--bg-surface-sunken)', border: '1px solid var(--border-default)', padding: '4px 10px', borderRadius: 'var(--radius-full)', transform: popping ? 'scale(0.5)' : mounted ? 'scale(1)' : 'scale(0.5)', opacity: popping ? 0 : mounted ? 1 : 0, transition: 'transform 160ms cubic-bezier(0.34,1.56,0.64,1), opacity 160ms var(--ease-standard)' }}>
      {children}
      {onRemove && <span onClick={handleRemove} style={{ cursor: 'pointer', color: 'var(--text-tertiary)' }}>×</span>}
    </span>
  );
}
