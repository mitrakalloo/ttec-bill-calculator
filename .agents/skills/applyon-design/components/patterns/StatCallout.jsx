import React from 'react';
export function StatCallout({ label, value, trend, trendValue, trendColor, footer, showTrendIcon = true, light = true, bare = false }) {
  const resolvedTrendColor = trendColor || (trend === 'up' ? 'var(--status-success)' : trend === 'down' ? 'var(--status-danger)' : light ? 'var(--text-secondary)' : 'var(--text-on-inverse-secondary)');
  const iconFilters = {
    'var(--status-success)': 'invert(37%) sepia(74%) saturate(1526%) hue-rotate(93deg) brightness(95%) contrast(101%)',
    'var(--status-danger)': 'invert(28%) sepia(89%) saturate(3000%) hue-rotate(340deg) brightness(100%) contrast(96%)',
    'var(--status-warning)': 'invert(62%) sepia(88%) saturate(1934%) hue-rotate(1deg) brightness(103%) contrast(103%)',
    'var(--status-info)': 'invert(56%) sepia(92%) saturate(3000%) hue-rotate(180deg) brightness(101%) contrast(101%)',
  };
  const iconFilter = iconFilters[resolvedTrendColor] || 'grayscale(1) opacity(0.6)';
  return (
    <div className={`ds-stat ${light ? '' : 'ds-stat-dark'} ${bare ? 'ds-stat-bare' : ''}`}>
      <div className="ds-stat-head">
        <span className="ds-stat-label">{label}</span>
        {trend && (
          <span className="ds-stat-trend" style={{ color: resolvedTrendColor }}>
            {showTrendIcon && (
              <img src={`https://unpkg.com/lucide-static@latest/icons/${trend === 'flat' ? 'minus' : `trending-${trend}`}.svg`} className="ds-stat-trend-icon" style={{ filter: iconFilter }} alt="" />
            )}
            {trendValue}
          </span>
        )}
      </div>
      <div className="ds-stat-value">{value}</div>
      {footer && <div className="ds-stat-footer">{footer}</div>}
    </div>
  );
}
export function StatStrip({ stats = [], light = true, header, subheader, variant = 'default' }) {
  const bordered = variant === 'bordered';
  return (
    <div className={`ds-stat-strip ${light ? '' : 'ds-stat-strip-dark'}`}>
      {(header || subheader) && (
        <div className="ds-stat-strip-header">
          {header && <div className="ds-stat-strip-title">{header}</div>}
          {subheader && <div className="ds-stat-strip-subtitle">{subheader}</div>}
        </div>
      )}
      {bordered ? (
        <div className={`ds-stat-strip-bordered ${light ? '' : 'ds-stat-strip-dark'}`}>
          <div className="ds-stat-strip-row">
            {stats.map(s => (
              <div key={s.label} className="ds-stat-strip-item">
                <StatCallout light={light} bare {...s} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="ds-stat-strip-default">
          {stats.map(s => <StatCallout key={s.label} light={light} {...s} />)}
        </div>
      )}
    </div>
  );
}
