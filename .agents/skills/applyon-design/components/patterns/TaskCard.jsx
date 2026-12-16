import React from 'react';
export function TaskCard({ tool, onClick, disabled = false, selected = false, orientation = 'horizontal', showDescription = true }) {
  const [hover, setHover] = React.useState(false);
  const active = (hover || selected) && !disabled;
  const portrait = orientation === 'portrait';
  return (
    <button type="button" disabled={disabled} onClick={disabled ? undefined : onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: portrait ? 'center' : 'center', textAlign: portrait ? 'center' : 'left', gap: 'var(--space-2)', padding: 'var(--space-2)', borderRadius: 'var(--radius-lg)', cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'var(--font-sans)',
        border: `1px solid ${selected ? 'var(--green-500)' : active ? 'var(--sky-500)' : 'var(--border-default)'}`, background: selected ? 'var(--green-50)' : 'var(--bg-surface)',
        boxShadow: selected ? (hover ? '0 2px 16px -2px color-mix(in srgb, var(--green-500) 50%, transparent)' : 'none') : active ? '0 2px 16px -2px color-mix(in srgb, var(--sky-500) 50%, transparent)' : 'var(--shadow-sm)', transform: active ? 'translateY(-1px)' : 'none',
        opacity: disabled ? 0.5 : 1, transition: 'all var(--duration-fast) ease-in-out', width: '100%' }}>
      <div style={{ width: 32, height: 32, flexShrink: 0, borderRadius: 'var(--radius-md)', background: active ? 'var(--gradient-accent)' : 'var(--slate-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background var(--duration-fast) var(--ease-standard)' }}>
        <div style={{ width: 19, height: 19, flexShrink: 0, background: active ? '#FFFFFF' : 'var(--gradient-accent)', WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${tool.icon}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${tool.icon}.svg)`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
      </div>
      <div style={{ boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', justifyContent: portrait ? 'center' : 'normal', alignItems: portrait ? 'center' : 'stretch' }}>
        <span style={{ fontSize: 'var(--text-body)', fontWeight: 600, color: selected ? 'var(--slate-700)' : 'var(--slate-600)' }}>{tool.label}</span>
        {showDescription && tool.subheading && (
          <span style={{ fontSize: 'var(--text-sm)', color: selected ? 'var(--slate-500)' : 'var(--slate-400)' }}>{tool.subheading}</span>
        )}
      </div>
    </button>
  );
}
const MIN_COL = 220;
const GRID_GAP = 12;
function bestColumnCount(maxCols, count) {
  if (maxCols <= 1 || count <= maxCols) return Math.max(1, Math.min(maxCols, count));
  for (let cols = maxCols; cols >= 2; cols--) {
    if (count % cols !== 1) return cols;
  }
  return maxCols;
}
export function TaskGrid({ items, onSelect, selectedLabel = null }) {
  const ref = React.useRef(null);
  const [cols, setCols] = React.useState(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      if (!width) return;
      const maxFit = Math.max(1, Math.floor((width + GRID_GAP) / (MIN_COL + GRID_GAP)));
      setCols(bestColumnCount(maxFit, items.length));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);
  return (
    <div ref={ref} style={{ display: 'grid', gridTemplateColumns: cols ? `repeat(${cols}, 1fr)` : 'repeat(auto-fit, minmax(220px, 1fr))', gap: GRID_GAP }}>
      {items.map(tool => <TaskCard key={tool.label} tool={tool} selected={tool.label === selectedLabel} onClick={() => onSelect(tool)} />)}
    </div>
  );
}
