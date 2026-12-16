import React from 'react';
export function Textarea({ label, placeholder, defaultValue, error, disabled = false, rows = 4, maxLength, required = false }) {
  const [value, setValue] = React.useState(defaultValue || '');
  return (
    <div className="ds-field">
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <textarea
        rows={rows} placeholder={placeholder} disabled={disabled} maxLength={maxLength}
        value={value} onChange={e => setValue(e.target.value)}
        className={`ds-input ds-textarea${error ? ' is-error' : ''}`}
      />
      <div className="ds-field-footer">
        {error ? <span className="ds-field-error">{error}</span> : <span />}
        {maxLength && <span className="ds-field-help">{value.length}/{maxLength}</span>}
      </div>
    </div>
  );
}
