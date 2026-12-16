import React from 'react';
function useOutsideClose(ref, setOpen) {
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
}
function computeOpenUp(ref, estimatedHeight) {
  if (!ref.current) return false;
  const rect = ref.current.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  return spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
}
function Popover({ searchable, query, setQuery, placeholder, hasResults, filteredGroups, renderOption, openUp }) {
  return (
    <div className={`ds-dropdown-panel ${openUp ? 'is-open-up' : 'is-open-down'}`} style={{ maxHeight: 260 }}>
      {searchable && (
        <div className="ds-dropdown-search">
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder={placeholder}
            onClick={e => e.stopPropagation()} className="ds-input ds-input-sm" />
        </div>
      )}
      <div className="ds-dropdown-list">
        {!hasResults && <div className="ds-dropdown-empty">No matches</div>}
        {filteredGroups.map((g, gi) => (
          <React.Fragment key={g.label || gi}>
            {g.label && <div className="ds-dropdown-group-label">{g.label}</div>}
            {g.options.map(o => renderOption(o))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
const TRIGGER_MIN_HEIGHT = 42;
export function Select({ label, options = [], value, defaultValue, onChange, placeholder = 'Search…', error, disabled = false, required = false, searchable = true, multiple = false }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [internal, setInternal] = React.useState(defaultValue !== undefined ? defaultValue : (multiple ? [] : null));
  const selectedValue = value !== undefined ? value : internal;
  const ref = React.useRef(null);
  useOutsideClose(ref, setOpen);
  React.useEffect(() => { if (!open) setQuery(''); }, [open]);
  const grouped = options.length > 0 && Array.isArray(options[0].options);
  const flatOptions = grouped ? options.flatMap(g => g.options) : options;
  const labelEl = label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>;
  const errorEl = error && <span className="ds-field-error">{error}</span>;
  const groups = grouped ? options : [{ label: null, options }];
  const filteredGroups = groups
    .map(g => ({ label: g.label, options: (searchable && query) ? g.options.filter(o => o.label.toLowerCase().includes(query.toLowerCase())) : g.options }))
    .filter(g => g.options.length > 0);
  const hasResults = filteredGroups.length > 0;
  const [openUp, setOpenUp] = React.useState(false);
  const estimatedHeight = searchable ? 300 : 260;
  const toggleOpen = () => setOpen(o => { const next = !o; if (next) setOpenUp(computeOpenUp(ref, estimatedHeight)); return next; });
  const openDropdown = () => { setOpenUp(computeOpenUp(ref, estimatedHeight)); setOpen(true); };
  const triggerCls = base => `${base}${error ? ' is-error' : ''}${open ? ' is-open' : ''}`;

  if (multiple) {
    const selectedSet = selectedValue || [];
    const toggle = o => {
      const next = selectedSet.includes(o.value) ? selectedSet.filter(v => v !== o.value) : [...selectedSet, o.value];
      setInternal(next); onChange && onChange(next);
    };
    return (
      <div ref={ref} className="ds-field">
        {labelEl}
        <div style={{ position: 'relative' }}>
        <button type="button" disabled={disabled} onClick={toggleOpen} className={triggerCls('ds-select-multi-trigger')}>
          {selectedSet.length === 0 && <span className="ds-select-placeholder">{placeholder}</span>}
          {selectedSet.map(v => {
            const opt = flatOptions.find(o => o.value === v);
            return (
              <span key={v} className="ds-select-tag">
                {opt ? opt.label : v}
                <span onClick={e => { e.stopPropagation(); toggle(opt || { value: v }); }} className="ds-select-tag-remove">
                  <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 10, height: 10 }} alt="" />
                </span>
              </span>
            );
          })}
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" className="ds-select-chevron" alt="" />
        </button>
        {open && (
          <Popover searchable={searchable} query={query} setQuery={setQuery} placeholder={placeholder} hasResults={hasResults} filteredGroups={filteredGroups} openUp={openUp}
            renderOption={o => {
              const checked = selectedSet.includes(o.value);
              return (
                <div key={o.value} onClick={() => toggle(o)} className="ds-option">
                  <span className="ds-option-row">
                    <span className={`ds-option-check${checked ? ' is-checked' : ''}`}>
                      {checked && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" className="ds-option-check-icon" alt="" />}
                    </span>
                    {o.label}
                  </span>
                </div>
              );
            }} />
        )}
        </div>
        {errorEl}
      </div>
    );
  }

  const selectedOpt = flatOptions.find(o => o.value === selectedValue);
  const pick = o => { setInternal(o.value); onChange && onChange(o.value); setQuery(''); setOpen(false); };
  const renderSingleOption = o => (
    <div key={o.value} onClick={() => pick(o)} className={`ds-option${o.value === selectedValue ? ' is-selected' : ''}`}>
      {o.label}
    </div>
  );

  if (!searchable) {
    return (
      <div ref={ref} className="ds-field">
        {labelEl}
        <div style={{ position: 'relative' }}>
        <button type="button" disabled={disabled} onClick={toggleOpen}
          className={triggerCls('ds-select-trigger') + (!selectedOpt ? ' is-placeholder' : '')} style={{ padding: '0 34px 0 12px' }}>
          {selectedOpt ? selectedOpt.label : placeholder}
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" className="ds-select-chevron" alt="" />
        </button>
        {open && <Popover searchable={false} hasResults={hasResults} filteredGroups={filteredGroups} renderOption={renderSingleOption} openUp={openUp} />}
        </div>
        {errorEl}
      </div>
    );
  }

  return (
    <div ref={ref} className="ds-field">
      {labelEl}
      <div style={{ position: 'relative' }}>
        <input
          disabled={disabled}
          value={open ? query : (selectedOpt ? selectedOpt.label : '')}
          placeholder={selectedOpt ? selectedOpt.label : placeholder}
          onFocus={() => { openDropdown(); setQuery(''); }}
          onChange={e => { setQuery(e.target.value); if (!open) openDropdown(); }}
          className={triggerCls('ds-input')} style={{ width: '100%', boxSizing: 'border-box', minHeight: TRIGGER_MIN_HEIGHT, padding: '0 34px 0 12px' }}
        />
        <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" className="ds-select-chevron" alt="" />
        {open && hasResults && (
          <div className={`ds-dropdown-panel ${openUp ? 'is-open-up' : 'is-open-down'}`} style={{ maxHeight: 220, padding: 4 }}>
            {filteredGroups.map((g, gi) => (
              <React.Fragment key={g.label || gi}>
                {g.label && <div className="ds-dropdown-group-label">{g.label}</div>}
                {g.options.map(o => renderSingleOption(o))}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
      {errorEl}
    </div>
  );
}
