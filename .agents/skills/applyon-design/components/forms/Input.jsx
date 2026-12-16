import React from 'react';
export function Input({ label, placeholder, type = 'text', error, help, disabled = false, defaultValue, required = false }) {
  return (
    <div className="ds-field">
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <input
        type={type} placeholder={placeholder} disabled={disabled} defaultValue={defaultValue}
        className={`ds-input${error ? ' is-error' : ''}`}
      />
      {error && <span className="ds-field-error">{error}</span>}
      {!error && help && <span className="ds-field-help">{help}</span>}
    </div>
  );
}
