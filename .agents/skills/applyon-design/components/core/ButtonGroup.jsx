import React from 'react';
export function ButtonGroup({ options = [], value, onChange }) {
  return (
    <div className="ds-btn-group">
      {options.map(opt => {
        const active = opt === value;
        return (
          <button key={opt} onClick={() => onChange && onChange(opt)}
            className={`ds-btn-group-item${active ? ' is-active' : ''}`}>{opt}</button>
        );
      })}
    </div>
  );
}
