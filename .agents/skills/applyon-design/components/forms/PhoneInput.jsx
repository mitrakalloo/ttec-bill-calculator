import React from 'react';
import { COUNTRIES, DEFAULT_DIGITS, findCountry, flagUrl } from './phoneCountries.js';

function useOutsideClose(ref, setOpen) {
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
}

function formatNational(digits) {
  if (!digits) return '';
  const groups = [];
  let i = 0;
  while (i < digits.length) {
    let size = 3;
    if (digits.length - i === 4) size = 4;
    else if (digits.length - i <= 2) size = digits.length - i;
    groups.push(digits.slice(i, i + size));
    i += size;
  }
  return groups.join(' ');
}

export function PhoneInput({ label, placeholder = 'Phone number', defaultCountry = 'us', allowedCountries, value, defaultValue = '', onChange, error, help, disabled = false, required = false }) {
  const list = React.useMemo(() => (allowedCountries && allowedCountries.length ? COUNTRIES.filter(c => allowedCountries.includes(c.iso2.toLowerCase())) : COUNTRIES), [allowedCountries]);
  const initialIso2 = (list.some(c => c.iso2 === defaultCountry) ? defaultCountry : (list[0] ? list[0].iso2 : 'us'));
  const [iso2, setIso2] = React.useState(initialIso2);
  const [internalNumber, setInternalNumber] = React.useState(defaultValue);
  const number = value !== undefined ? value : internalNumber;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [touched, setTouched] = React.useState(false);
  const ref = React.useRef(null);
  useOutsideClose(ref, setOpen);

  const country = findCountry(iso2) || list[0] || COUNTRIES[0];
  const [minD, maxD] = country.digits || DEFAULT_DIGITS;
  const digits = number.replace(/\D/g, '');
  const valid = digits.length >= minD && digits.length <= maxD;
  const validationMsg = touched && digits.length > 0 && !valid
    ? (digits.length < minD ? `Enter at least ${minD} digits for ${country.name}` : `${country.name} numbers are at most ${maxD} digits`)
    : null;
  const hasError = !!error || !!validationMsg;

  const filtered = list.filter(c => !query || c.name.toLowerCase().includes(query.toLowerCase()) || c.dial.includes(query.replace('+', '')));

  const emit = (nextIso2, nextNumber) => {
    const c = findCountry(nextIso2) || country;
    const d = nextNumber.replace(/\D/g, '');
    const [mn, mx] = c.digits || DEFAULT_DIGITS;
    onChange && onChange({ iso2: nextIso2, dial: c.dial, number: nextNumber, e164: d ? `+${c.dial}${d}` : '', valid: d.length >= mn && d.length <= mx });
  };

  const handleNumberChange = e => {
    const cleaned = formatNational(e.target.value.replace(/\D/g, ''));
    setTouched(true);
    if (value === undefined) setInternalNumber(cleaned);
    emit(iso2, cleaned);
  };

  const pickCountry = c => {
    setIso2(c.iso2); setOpen(false); setQuery('');
    emit(c.iso2, number);
  };

  return (
    <div className="ds-field">
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <div ref={ref} style={{ position: 'relative' }}>
        <div className={`ds-input-group${hasError ? ' is-error' : ''}${open ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}`}>
          <button type="button" disabled={disabled} onClick={() => setOpen(o => !o)} className="ds-phone-country-btn">
            <img src={flagUrl(country.iso2)} alt={country.name} width="20" height="15" className="ds-phone-flag" />
            <span className="ds-phone-dial">+{country.dial}</span>
            <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" alt="" className="ds-phone-chevron" />
          </button>
          <input
            type="tel" inputMode="tel" placeholder={placeholder} disabled={disabled} value={number}
            onChange={handleNumberChange}
            onBlur={() => setTouched(true)}
            className="ds-phone-input"
          />
          {touched && digits.length > 0 && (
            <span className="ds-phone-status">
              <img src={`https://unpkg.com/lucide-static@latest/icons/${valid ? 'circle-check' : 'circle-alert'}.svg`} alt=""
                className={`ds-phone-status-icon ${valid ? 'is-valid' : 'is-invalid'}`} />
            </span>
          )}
        </div>
        {open && (
          <div className="ds-phone-dropdown">
            <div className="ds-phone-search-wrap">
              <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search country or code" className="ds-input ds-input-sm" />
            </div>
            <div className="ds-phone-list">
              {filtered.length === 0 && <div className="ds-dropdown-empty">No matches</div>}
              {filtered.map(c => (
                <div key={c.iso2} onClick={() => pickCountry(c)}
                  className={`ds-phone-option${c.iso2 === country.iso2 ? ' is-selected' : ''}`}>
                  <img src={flagUrl(c.iso2)} alt="" width="20" height="15" className="ds-phone-option-flag" />
                  <span className="ds-phone-option-name">{c.name}</span>
                  <span className="ds-phone-option-dial">+{c.dial}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && <span className="ds-field-error">{error}</span>}
      {!error && validationMsg && <span className="ds-field-error">{validationMsg}</span>}
      {!error && !validationMsg && help && <span className="ds-field-help">{help}</span>}
    </div>
  );
}
