import React from 'react';
const ICON = n => `https://unpkg.com/lucide-static@latest/icons/${n}.svg`;
export function MultiSelect({ label, options = [], value, defaultValue, onChange, onCreate, placeholder = 'Search or add…', error, disabled = false, required = false, searchable = true, creatable = false, searchPlacement = 'inline', closeOnSelect = false }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [internal, setInternal] = React.useState(defaultValue || []);
  const [created, setCreated] = React.useState([]);
  const [active, setActive] = React.useState(0);
  const [openUp, setOpenUp] = React.useState(false);
  const ref = React.useRef(null);
  const inputRef = React.useRef(null);
  const selected = value !== undefined ? value : internal;
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  React.useEffect(() => { if (!open) setQuery(''); }, [open]);
  const all = [...options, ...created.filter(c => !options.some(o => o.value === c.value))];
  const q = query.trim();
  const filtered = searchable && q ? all.filter(o => o.label.toLowerCase().includes(q.toLowerCase())) : all;
  const exact = all.some(o => o.label.toLowerCase() === q.toLowerCase());
  const showCreate = creatable && q && !exact;
  const rows = [...filtered.map(o => ({ type: 'opt', o })), ...(showCreate ? [{ type: 'create' }] : [])];
  React.useEffect(() => { setActive(0); }, [query]);
  const commit = next => { setInternal(next); onChange && onChange(next); };
  const openPanel = () => {
    if (disabled) return;
    if (ref.current) { const r = ref.current.getBoundingClientRect(); setOpenUp(window.innerHeight - r.bottom < 300 && r.top > window.innerHeight - r.bottom); }
    setOpen(true);
  };
  const toggle = o => {
    commit(selected.includes(o.value) ? selected.filter(v => v !== o.value) : [...selected, o.value]);
    setQuery('');
    if (closeOnSelect) setOpen(false); else inputRef.current && inputRef.current.focus();
  };
  const create = () => {
    const item = { value: q.toLowerCase().replace(/\s+/g, '-'), label: q };
    setCreated(c => [...c, item]);
    onCreate && onCreate(item);
    commit([...selected, item.value]);
    setQuery('');
    if (closeOnSelect) setOpen(false);
  };
  const onKey = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); openPanel(); setActive(a => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); const r = rows[active]; if (!r) return; r.type === 'create' ? create() : toggle(r.o); }
    else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'Backspace' && !query && selected.length) commit(selected.slice(0, -1));
  };
  const labelFor = v => (all.find(o => o.value === v) || { label: v }).label;
  const inlineSearch = searchable && searchPlacement === 'inline';
  const searchInput = cls => (
    <input ref={inputRef} autoFocus={!inlineSearch} value={query} disabled={disabled} onKeyDown={onKey} onFocus={openPanel}
      onChange={e => { setQuery(e.target.value); openPanel(); }} onClick={e => e.stopPropagation()}
      placeholder={inlineSearch && selected.length ? '' : placeholder} className={cls} />
  );
  return (
    <div ref={ref} className="ds-field">
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <div style={{ position: 'relative' }}>
        <div role="combobox" aria-expanded={open} aria-disabled={disabled} tabIndex={inlineSearch ? -1 : 0}
          onClick={() => { if (open && !inlineSearch) setOpen(false); else { openPanel(); inputRef.current && inputRef.current.focus(); } }}
          onKeyDown={inlineSearch ? undefined : onKey}
          className={`ds-select-multi-trigger${error ? ' is-error' : ''}${open ? ' is-open' : ''}${disabled ? ' is-disabled' : ''}`}>
          {selected.map(v => (
            <span key={v} className="ds-select-tag">
              {labelFor(v)}
              {!disabled && <span onClick={e => { e.stopPropagation(); commit(selected.filter(x => x !== v)); }} className="ds-select-tag-remove">
                <img src={ICON('x')} style={{ width: 10, height: 10 }} alt="" />
              </span>}
            </span>
          ))}
          {inlineSearch ? searchInput('ds-multiselect-input') : (selected.length === 0 && <span className="ds-select-placeholder">{placeholder}</span>)}
          <img src={ICON('chevron-down')} className="ds-select-chevron" alt="" />
        </div>
        {open && (
          <div className={`ds-dropdown-panel ${openUp ? 'is-open-up' : 'is-open-down'}`} style={{ maxHeight: 280 }}>
            {searchable && !inlineSearch && <div className="ds-dropdown-search">{searchInput('ds-input ds-input-sm')}</div>}
            <div className="ds-dropdown-list">
              {rows.length === 0 && <div className="ds-dropdown-empty">{creatable ? 'Type to add a new item' : 'No matches'}</div>}
              {rows.map((r, i) => r.type === 'create' ? (
                <div key="__create" onMouseEnter={() => setActive(i)} onClick={create} className={`ds-option ds-option-create${i === active ? ' is-selected' : ''}`}>
                  <span className="ds-option-row">
                    <img src={ICON('plus')} className="ds-option-create-icon" alt="" />
                    Add “{q}”
                  </span>
                </div>
              ) : (
                <div key={r.o.value} onMouseEnter={() => setActive(i)} onClick={() => toggle(r.o)} className={`ds-option${i === active ? ' is-selected' : ''}`}>
                  <span className="ds-option-row">
                    <span className={`ds-option-check${selected.includes(r.o.value) ? ' is-checked' : ''}`}>
                      {selected.includes(r.o.value) && <img src={ICON('check')} className="ds-option-check-icon" alt="" />}
                    </span>
                    {r.o.label}
                    {created.some(c => c.value === r.o.value) && <span className="ds-option-new">New</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && <span className="ds-field-error">{error}</span>}
    </div>
  );
}
