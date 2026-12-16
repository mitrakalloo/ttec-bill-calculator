import React from 'react';
export function Switch({ checked, defaultChecked, onChange, disabled = false }) {
  const [on, setOn] = React.useState(defaultChecked || false);
  const isOn = checked !== undefined ? checked : on;
  return (
    <button role="switch" aria-checked={isOn} disabled={disabled}
      onClick={() => { setOn(!isOn); onChange && onChange(!isOn); }}
      className={`ds-switch${isOn ? ' is-on' : ''}`}>
      <span className="ds-switch-track"><span className="ds-switch-thumb" /></span>
    </button>
  );
}
