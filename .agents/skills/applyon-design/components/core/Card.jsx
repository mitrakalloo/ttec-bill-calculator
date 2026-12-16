import React from 'react';
export function Card({ children, padding, header, footer }) {
  return (
    <div className="ds-card">
      {header && <div className="ds-card-header">{header}</div>}
      <div className="ds-card-body" style={padding ? { padding } : undefined}>{children}</div>
      {footer && <div className="ds-card-footer">{footer}</div>}
    </div>
  );
}
