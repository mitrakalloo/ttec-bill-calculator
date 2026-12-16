import React from 'react';
export function FieldLabel({ children, htmlFor, required = false, optional = false }) {
  return (
    <label htmlFor={htmlFor} className="ds-form-label" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4 }}>
      <span className={required ? 'ds-field-label-required' : undefined}>{children}</span>
      {optional && !required && <span className="ds-form-label-optional">(optional)</span>}
    </label>
  );
}
