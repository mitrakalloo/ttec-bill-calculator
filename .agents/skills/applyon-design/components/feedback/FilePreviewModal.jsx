import React from 'react';

const ICON = n => `https://unpkg.com/lucide-static@latest/icons/${n}.svg`;
const KIND_ICON = { pdf: 'file-text', image: 'image', sheet: 'table', doc: 'file-text', unknown: 'file' };

function inferKind(src = '', kind) {
  if (kind) return kind;
  const ext = src.split('?')[0].split('.').pop().toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  if (['csv', 'xlsx', 'xls'].includes(ext)) return 'sheet';
  return 'unknown';
}

export function FilePreviewModal({
  open = true,
  title = 'Untitled document',
  meta,
  src,
  kind,
  children,
  actions = [],
  onClose,
  width = '70%',
  height = 640,
  onAccept,
  onReject,
  acceptLabel = 'Accept',
  rejectLabel = 'Reject'
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); onClose && onClose(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  const k = inferKind(src, kind);

  let body;
  if (children) body = children;
  else if (k === 'image' && src) body = <img src={src} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }} />;
  else if (src) body = <iframe src={src} title={title} style={{ width: '100%', height: '100%', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)' }} />;
  else body = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)' }}>
      <img src={ICON(KIND_ICON[k])} style={{ width: 28, height: 28, opacity: 0.45 }} alt="" />
      <span>Preview unavailable for this file.</span>
    </div>
  );

  return (
    <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20, padding: 24, boxSizing: 'border-box' }}>
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', width, maxWidth: '100%', height, maxHeight: '100%', overflow: 'hidden', boxShadow: '0 24px 48px -12px rgba(10,27,46,0.35), 0 8px 24px -4px rgba(10,27,46,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-default)', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
            <p style={{ color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 700 }}>{title}</p>
            {meta && <span style={{ fontFamily: 'var(--font-sans)', color: 'var(--text-secondary)' }}>{meta}</span>}
          </div>
          <button onClick={onClose} aria-label="Close" style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <img src={ICON('x')} style={{ width: 16, height: 16 }} alt="" />
          </button>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-3)', background: 'var(--bg-surface-sunken)', overflow: 'auto' }}>{body}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2) var(--space-3)', borderTop: '1px solid var(--border-default)', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {actions.map(a => (
            <button key={a.label} onClick={a.onClick}
              onMouseEnter={e => { if (a.variant !== 'primary') e.currentTarget.style.background = 'var(--bg-surface-sunken)'; }}
              onMouseLeave={e => { if (a.variant !== 'primary') e.currentTarget.style.background = 'transparent'; }}
              style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer',
                border: 'none',
                background: a.variant === 'primary' ? 'var(--bg-accent)' : 'transparent',
                color: a.variant === 'primary' ? 'var(--text-on-accent)' : 'var(--text-primary)' }}>
              {a.icon && <div style={{ width: 16, height: 16, flexShrink: 0, background: a.variant === 'primary' ? 'var(--text-on-accent)' : 'var(--text-primary)', WebkitMaskImage: `url(${ICON(a.icon)})`, maskImage: `url(${ICON(a.icon)})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />}
              {a.label}
            </button>
          ))}
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            {(onAccept || onReject) && (
              <React.Fragment>
                <button onClick={onReject} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer', border: '1px solid var(--status-danger)', background: 'transparent', color: 'var(--status-danger)' }}>
                  <div style={{ width: 16, height: 16, flexShrink: 0, background: 'var(--status-danger)', WebkitMaskImage: `url(${ICON('x')})`, maskImage: `url(${ICON('x')})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
                  {rejectLabel}
                </button>
                <button onClick={onAccept} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer', border: '1px solid var(--status-success)', background: 'transparent', color: 'var(--status-success)' }}>
                  <div style={{ width: 16, height: 16, flexShrink: 0, background: 'var(--status-success)', WebkitMaskImage: `url(${ICON('check')})`, maskImage: `url(${ICON('check')})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
                  {acceptLabel}
                </button>
              </React.Fragment>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
