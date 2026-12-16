import React from 'react';
/** @startingPoint section="Components" subtitle="Centered max-width layout wrapper" viewport="700x220" */
export function Container({ size = 'lg', children, style }) {
  return (
    <div className={`ds-container ds-container-${size}`} style={style}>{children}</div>
  );
}
