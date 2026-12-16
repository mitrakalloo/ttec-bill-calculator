import React from 'react';
const TONE = {
  neutral: { bg: 'var(--bg-surface)', border: 'var(--border-default)', icon: 'var(--text-secondary)', accent: 'var(--slate-700)', defaultIcon: 'bell' },
  info: { bg: 'var(--sky-50)', border: 'var(--sky-400)', icon: 'var(--status-info)', accent: 'var(--status-info)', defaultIcon: 'info' },
  success: { bg: 'var(--green-50)', border: 'color-mix(in oklch, var(--status-success) 35%, white)', icon: 'var(--status-success)', accent: 'var(--status-success)', headingColor: 'var(--green-700)', defaultIcon: 'circle-check' },
  warning: { bg: 'var(--status-warning-bg)', border: 'color-mix(in oklch, var(--status-warning) 35%, white)', icon: 'var(--status-warning)', accent: 'var(--status-warning)', defaultIcon: 'triangle-alert' },
  danger: { bg: 'var(--status-danger-bg)', border: 'color-mix(in oklch, var(--status-danger) 35%, white)', icon: 'var(--status-danger)', accent: 'var(--status-danger)', defaultIcon: 'circle-x' }
};
const ICON_PATHS = {
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'circle-x': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};
function iconMaskUrl(name) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ICON_PATHS.bell}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}function BannerButton({ label, onClick, variant = 'primary', accent }) {
  const [hover, setHover] = React.useState(false);
  const styles = {
    primary: { background: accent, color: 'var(--text-on-accent)', border: '1px solid transparent' },
    outline: { background: hover ? 'var(--bg-surface)' : 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border-strong)' }
  };
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', padding: '7px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer', whiteSpace: 'nowrap', filter: hover && variant === 'primary' ? 'brightness(0.92)' : 'none', transition: 'filter var(--duration-fast) var(--ease-standard), background var(--duration-fast) var(--ease-standard)', ...styles[variant] }}>
      {label}
    </button>
  );
}
export function Banner({ tone = 'info', heading, description, icon, actions = [], dismissable = false, onDismiss }) {
  const t = TONE[tone] || TONE.info;
  const showIcon = icon !== false;
  const iconName = typeof icon === 'string' ? icon : t.defaultIcon;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', background: t.bg, border: `1px solid ${t.border}`, borderRadius: 'var(--radius-md)', padding: 'var(--space-2) var(--space-3)' }}>
      {showIcon && (
        <div style={{ flexShrink: 0, width: 20, height: 20, marginTop: 2, backgroundColor: t.icon, WebkitMaskImage: iconMaskUrl(iconName), maskImage: iconMaskUrl(iconName), WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
      )}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'row', gap: 0, minWidth: 200, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 0, justifyContent: 'flex-start', alignItems: 'stretch' }}>
          {heading && <div style={{ fontSize: 'var(--text-body-lg)', fontWeight: 700, color: t.headingColor || 'var(--text-primary)' }}>{heading}</div>}
          {description && <div style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{description}</div>}
        </div>
        {actions.length === 1 ? (
          <BannerButton label={actions[0].label} onClick={actions[0].onClick} variant={actions[0].variant || 'primary'} accent={t.accent} />
        ) : actions.length > 1 ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {actions.map((a, i) => (
              <BannerButton key={a.label} label={a.label} onClick={a.onClick} variant={a.variant || (i === 0 ? 'primary' : 'outline')} accent={t.accent} />
            ))}
          </div>
        ) : null}
      </div>
      {dismissable && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss"
          style={{ flexShrink: 0, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', cursor: 'pointer', opacity: 0.6 }}>
          <span style={{ display: 'inline-block', width: 14, height: 14, backgroundColor: 'currentColor', WebkitMaskImage: iconMaskUrl('x'), maskImage: iconMaskUrl('x'), WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
        </button>
      )}
    </div>
  );
}
