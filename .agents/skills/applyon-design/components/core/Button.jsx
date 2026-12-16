import React from 'react';
/** @startingPoint section="Components" subtitle="Primary/secondary/ghost button" viewport="700x140" */
export function Button({ variant = 'primary', size = 'md', disabled = false, children, onClick, style }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`ds-btn ds-btn-${size} ds-btn-${variant}`}
      style={style}
    >{children}</button>
  );
}

export function ButtonIcon({ name, size = 15 }) {
  return <span aria-hidden="true" style={{ display: 'inline-block', flexShrink: 0, width: size, height: size, backgroundColor: 'currentColor', WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${name}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />;
}

export function IconButton({ icon, variant = 'outline', size = 'md', iconSize, disabled = false, onClick, label }) {
  const iconSizes = { sm: 14, md: 16, lg: 18 };
  const resolvedIconSize = iconSize || iconSizes[size];
  const [hover, setHover] = React.useState(false);
  const iconColor = variant === 'primary' ? 'var(--text-on-accent)' : variant === 'secondary' ? 'var(--text-on-inverse)' : (hover ? 'var(--slate-900)' : 'var(--text-primary)');
  return (
    <button title={label} aria-label={label} disabled={disabled} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className={`ds-icon-btn ds-icon-btn-${size} ds-icon-btn-${variant}`}>
      <div style={{ width: resolvedIconSize, height: resolvedIconSize, backgroundColor: iconColor, WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
    </button>
  );
}

export function DropdownButton({ label, items = [], variant = 'outline', size = 'md', onSelect }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <Button variant={variant} size={size} onClick={() => setOpen(o => !o)}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {label}
          <ButtonIcon name="chevron-down" size={13} />
        </span>
      </Button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 6, minWidth: 180, zIndex: 20 }}>
          {items.map(item => (
            <div key={item.label} onClick={() => { setOpen(false); item.onClick && item.onClick(); onSelect && onSelect(item.label); }}
              style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {item.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
