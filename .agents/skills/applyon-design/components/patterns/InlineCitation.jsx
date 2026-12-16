import React from 'react';
function DocIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
      <path d="M3.5 1.5h6l3 3v9.5a.5.5 0 0 1-.5.5h-8.5a.5.5 0 0 1-.5-.5v-12a.5.5 0 0 1 .5-.5z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M9.5 1.5v3h3" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );
}
function clampToViewport(left, top, width, height) {
  const pad = 8;
  const maxLeft = Math.max(pad, window.innerWidth - width - pad);
  const maxTop = Math.max(pad, window.innerHeight - height - pad);
  return { left: Math.min(Math.max(left, pad), maxLeft), top: Math.min(Math.max(top, pad), maxTop) };
}
export function InlineCitation({ citations = [], variant = 'label', index }) {
  const [open, setOpen] = React.useState(false);
  const [coords, setCoords] = React.useState(null);
  const triggerRef = React.useRef(null);
  const cardRef = React.useRef(null);
  const closeTimer = React.useRef(null);
  const clearCloseTimer = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { clearCloseTimer(); closeTimer.current = setTimeout(() => setOpen(false), 120); };
  const list = citations.filter(Boolean);
  if (!list.length) return null;
  const first = list[0];
  const extra = list.length - 1;

  const recompute = React.useCallback(() => {
    const trigger = triggerRef.current;
    const card = cardRef.current;
    if (!trigger || !card) return;
    const r = trigger.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const fitsBelow = r.bottom + 6 + c.height <= window.innerHeight - 8;
    const top = fitsBelow ? r.bottom + 6 : r.top - c.height - 6;
    setCoords(clampToViewport(r.left, top, c.width, c.height));
  }, []);

  React.useLayoutEffect(() => { if (open) recompute(); else setCoords(null); }, [open, recompute]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onChange = () => recompute();
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onChange);
      window.removeEventListener('scroll', onChange, true);
    };
  }, [open, recompute]);

  React.useEffect(() => () => clearCloseTimer(), []);

  const triggerStyle = variant === 'number'
    ? { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 17, height: 17, padding: '0 4px', borderRadius: 4, background: open ? 'var(--slate-200)' : 'var(--slate-100)', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', fontWeight: 600, verticalAlign: 'super', border: 'none', cursor: 'pointer', lineHeight: 1 }
    : { display: 'inline-flex', alignItems: 'center', gap: 5, maxWidth: 220, padding: '2px 8px 2px 6px', borderRadius: 'var(--radius-full)', background: open ? 'var(--slate-200)' : 'var(--slate-100)', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', fontWeight: 500, border: 'none', cursor: 'pointer', verticalAlign: 'baseline', margin: '0 1px' };

  return (
    <span style={{ position: 'relative', display: 'inline' }}>
      <button ref={triggerRef} type="button" aria-expanded={open} onMouseEnter={() => { clearCloseTimer(); setOpen(true); }} onMouseLeave={scheduleClose} onFocus={() => { clearCloseTimer(); setOpen(true); }} onBlur={scheduleClose} style={triggerStyle}>
        {variant === 'number' ? (index ?? list.length) : (
          <React.Fragment>
            <DocIcon />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{first.title}{extra > 0 ? ` + ${extra}` : ''}</span>
          </React.Fragment>
        )}
      </button>
      {open && (
        <span ref={cardRef} role="tooltip" onMouseEnter={clearCloseTimer} onMouseLeave={scheduleClose} style={{ position: 'fixed', top: coords ? coords.top : 0, left: coords ? coords.left : 0, visibility: coords ? 'visible' : 'hidden', display: 'block', width: 320, maxHeight: 360, overflowY: 'auto', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', zIndex: 20 }}>
          {list.map((c, i) => (
            <div key={i} role="button" tabIndex={0} onClick={() => (c.onOpen ? c.onOpen(c) : c.href && window.open(c.href, '_blank', 'noopener'))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.onOpen ? c.onOpen(c) : c.href && window.open(c.href, '_blank', 'noopener'); } }} style={{ padding: '10px 14px', borderTop: i > 0 ? '1px solid var(--border-default)' : 'none', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: 'var(--text-tertiary)' }}>
                <DocIcon size={13} />
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', fontWeight: 500, color: 'var(--text-primary)' }}>{c.title}{c.pageNumber ? ` · p. ${c.pageNumber}` : ''}</span>
              </span>
              {c.publishedDate && <span style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', color: 'var(--text-tertiary)', marginBottom: c.topics?.length ? 6 : 0 }}>Published: {c.publishedDate}</span>}
              {c.topics?.length > 0 && (
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {c.topics.map((t, ti) => (
                    <span key={ti} style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', color: 'var(--text-secondary)', background: 'var(--bg-surface-sunken)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}>{t}</span>
                  ))}
                </span>
              )}
            </div>
          ))}
        </span>
      )}
    </span>
  );
}
