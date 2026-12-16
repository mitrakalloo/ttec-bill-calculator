import React from 'react';
export function Fieldset({ legend, description, children }) {
  return (
    <fieldset className="ds-fieldset">
      {legend && <legend className="ds-fieldset-legend">{legend}</legend>}
      {description && <p className="ds-fieldset-description">{description}</p>}
      <div className="ds-fieldset-body">{children}</div>
    </fieldset>
  );
}
