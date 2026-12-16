import React from 'react';
export function Radio({ label, name, checked, defaultChecked, onChange, error, disabled = false }) {
  const [innerChecked, setInnerChecked] = React.useState(!!defaultChecked);
  const isChecked = checked !== undefined ? checked : innerChecked;
  return (
    <label className={`ds-check-label${error ? ' is-error' : ''}${disabled ? ' is-disabled' : ''}`}>
      <input type="radio" name={name} checked={isChecked} onChange={e => { setInnerChecked(e.target.checked); onChange && onChange(e); }} disabled={disabled}
        className="ds-sr-only" />
      <span className={`ds-radio-box${isChecked ? ' is-checked' : ''}${error ? ' is-error' : ''}`}>
        {isChecked && <span className="ds-radio-dot" />}
      </span>
      {label}
    </label>
  );
}
