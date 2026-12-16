import React from 'react';
const ICON_PATHS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  minus: '<path d="M5 12h14"/>'
};
function iconMaskUrl(name) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
export function Checkbox({ label, checked, defaultChecked, indeterminate = false, onChange, error, disabled = false }) {
  const [innerChecked, setInnerChecked] = React.useState(!!defaultChecked);
  const isChecked = checked !== undefined ? checked : innerChecked;
  const filled = isChecked || indeterminate;
  return (
    <label className={`ds-check-label${error ? ' is-error' : ''}${disabled ? ' is-disabled' : ''}`}>
      <input type="checkbox" checked={isChecked} onChange={e => { setInnerChecked(e.target.checked); onChange && onChange(e); }} disabled={disabled}
        className="ds-sr-only" />
      <span className={`ds-check-box${filled ? ' is-filled' : ''}${error ? ' is-error' : ''}`}>
        {filled && <span className="ds-check-icon" style={{ WebkitMaskImage: iconMaskUrl(indeterminate ? 'minus' : 'check'), maskImage: iconMaskUrl(indeterminate ? 'minus' : 'check') }} />}
      </span>
      {label}
    </label>
  );
}
