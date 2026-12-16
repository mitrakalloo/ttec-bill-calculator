import React from 'react';
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad = n => String(n).padStart(2, '0');
function fmt(d, format = 'MMM D, YYYY') {
  if (!d) return '';
  const day = d.getDate(), month = d.getMonth(), year = d.getFullYear();
  return format
    .replace(/YYYY/g, year)
    .replace(/YY/g, pad(year % 100))
    .replace(/MMMM/g, MONTHS_LONG[month])
    .replace(/MMM/g, MONTHS_SHORT[month])
    .replace(/MM/g, pad(month + 1))
    .replace(/M/g, month + 1)
    .replace(/DD/g, pad(day))
    .replace(/D/g, day);
}
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const outOfBounds = (date, minDate, maxDate) => (minDate && date < startOfDay(minDate)) || (maxDate && date > startOfDay(maxDate));
const DEFAULT_RANGE_PRESETS = [
  { label: '7 days', getValue: () => ({ start: addDays(startOfDay(new Date()), -6), end: startOfDay(new Date()) }) },
  { label: 'Month to date', getValue: () => { const end = startOfDay(new Date()); return { start: new Date(end.getFullYear(), end.getMonth(), 1), end }; } },
  { label: '1 month', getValue: () => ({ start: addMonths(startOfDay(new Date()), -1), end: startOfDay(new Date()) }) },
  { label: '3 months', getValue: () => ({ start: addMonths(startOfDay(new Date()), -3), end: startOfDay(new Date()) }) },
];
function usePlacement(open, ref, estimatedHeight = 320) {
  const [placement, setPlacement] = React.useState('bottom');
  React.useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setPlacement(spaceBelow < estimatedHeight && spaceAbove > spaceBelow ? 'top' : 'bottom');
  }, [open]);
  return placement;
}
function getClippingBounds(node) {
  let left = 0, right = window.innerWidth;
  let el = node && node.parentElement;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const clipsX = /(auto|hidden|scroll|clip)/.test(style.overflowX);
    const clipsY = /(auto|hidden|scroll|clip)/.test(style.overflowY);
    if (clipsX || clipsY) {
      const rect = el.getBoundingClientRect();
      left = Math.max(left, rect.left);
      right = Math.min(right, rect.right);
    }
    el = el.parentElement;
  }
  return { left, right };
}
function useHorizontalClamp(open, ref, dropdownRef, deps) {
  const [shift, setShift] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!open || !ref.current || !dropdownRef.current) { setShift(0); return; }
    const margin = 8;
    const triggerRect = ref.current.getBoundingClientRect();
    const dropRect = dropdownRef.current.getBoundingClientRect();
    const { left: boundLeft, right: boundRight } = getClippingBounds(ref.current);
    const naturalLeft = triggerRect.left;
    const naturalRight = naturalLeft + dropRect.width;
    let next = 0;
    if (naturalRight > boundRight - margin) next = (boundRight - margin) - naturalRight;
    if (naturalLeft + next < boundLeft + margin) next = boundLeft + margin - naturalLeft;
    setShift(next);
  }, [open, ...deps]);
  return shift;
}
function useOutsideClose(ref, setOpen) {
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
}
function CalendarGrid({ viewDate, setViewDate, selected, onSelect, isInRange, isRangeEnd, minDate, maxDate }) {
  const year = viewDate.getFullYear(), month = viewDate.getMonth();
  const startDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(startDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const yearRangeStart = year - 80;
  const yearOptions = Array.from({ length: 121 }, (_, i) => yearRangeStart + i);
  return (
    <div className="ds-cal">
      <div className="ds-cal-header">
        <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className="ds-cal-nav-btn">
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-left.svg" className="ds-cal-nav-icon" alt="" />
        </button>
        <div className="ds-cal-selects">
          <select aria-label="Month" value={month} onChange={e => setViewDate(new Date(year, Number(e.target.value), 1))} className="ds-cal-select">
            {MONTHS_LONG.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <select aria-label="Year" value={year} onChange={e => setViewDate(new Date(Number(e.target.value), month, 1))} className="ds-cal-select">
            {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className="ds-cal-nav-btn">
          <img src="https://unpkg.com/lucide-static@latest/icons/chevron-right.svg" className="ds-cal-nav-icon" alt="" />
        </button>
      </div>
      <div className="ds-cal-weekdays">
        {['S','M','T','W','T','F','S'].map((d, i) => <span key={i} className="ds-cal-weekday">{d}</span>)}
      </div>
      <div className="ds-cal-days">
        {cells.map((day, i) => {
          if (!day) return <span key={i} />;
          const date = new Date(year, month, day);
          const inRange = isInRange && isInRange(date);
          const rangeEnd = isRangeEnd && isRangeEnd(date);
          const isSelected = selected && date.toDateString() === selected.toDateString();
          const disabled = outOfBounds(date, minDate, maxDate);
          const cls = `ds-cal-day${rangeEnd || isSelected ? ' is-selected' : inRange ? ' is-inrange' : ''}${disabled ? ' is-disabled' : ''}`;
          return (
            <button key={i} type="button" disabled={disabled} onClick={() => onSelect(date)} className={cls}>{day}</button>
          );
        })}
      </div>
    </div>
  );
}
export function DatePicker({ label, value, defaultValue, onChange, placeholder, error, disabled = false, required = false, range = false, dateFormat = 'MMM D, YYYY', minDate = null, maxDate = null, rangePresets = false }) {
  const presetList = rangePresets === true ? DEFAULT_RANGE_PRESETS : Array.isArray(rangePresets) ? rangePresets : null;
  const [open, setOpen] = React.useState(false);
  const [internal, setInternal] = React.useState(defaultValue !== undefined ? defaultValue : (range ? { start: null, end: null } : null));
  const selected = value !== undefined ? value : internal;
  const startViewDate = range ? (selected && selected.start) : selected;
  const [viewDate, setViewDate] = React.useState(startViewDate || new Date());
  const ref = React.useRef(null);
  const dropdownRef = React.useRef(null);
  useOutsideClose(ref, setOpen);
  const placement = usePlacement(open, ref);
  const panelCls = `ds-dropdown-panel ${placement === 'top' ? 'is-open-up' : 'is-open-down'}`;
  const hShift = useHorizontalClamp(open, ref, dropdownRef, [viewDate, placement]);

  if (!range) {
    const pick = date => { if (outOfBounds(date, minDate, maxDate)) return; setInternal(date); onChange && onChange(date); setOpen(false); };
    const ph = placeholder || 'Select date';
    return (
      <div ref={ref} className="ds-field" style={{ position: 'relative' }}>
        {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
        <button type="button" disabled={disabled} onClick={() => setOpen(o => !o)}
          className={`ds-select-trigger${error ? ' is-error' : ''}${open ? ' is-open' : ''}${!selected ? ' is-placeholder' : ''}`}>
          {selected ? fmt(selected, dateFormat) : ph}
          <img src="https://unpkg.com/lucide-static@latest/icons/calendar.svg" style={{ width: 15, height: 15, opacity: 0.6 }} alt="" />
        </button>
        {error && <span className="ds-field-error">{error}</span>}
        {open && (
          <div ref={dropdownRef} className={`${panelCls} is-padded is-fit-content`} style={{ left: hShift }}>
            <CalendarGrid viewDate={viewDate} setViewDate={setViewDate} selected={selected} onSelect={pick} minDate={minDate} maxDate={maxDate} />
          </div>
        )}
      </div>
    );
  }

  const rangeVal = selected || { start: null, end: null };
  const pickRange = date => {
    if (outOfBounds(date, minDate, maxDate)) return;
    let next;
    if (!rangeVal.start || (rangeVal.start && rangeVal.end)) next = { start: date, end: null };
    else if (date < rangeVal.start) next = { start: date, end: rangeVal.start };
    else next = { start: rangeVal.start, end: date };
    setInternal(next);
    onChange && onChange(next);
    if (next.start && next.end) setOpen(false);
  };
  const pickPreset = preset => {
    const next = preset.getValue();
    setInternal(next);
    onChange && onChange(next);
    setViewDate(next.start || new Date());
    setOpen(false);
  };
  const isInRange = date => rangeVal.start && rangeVal.end && date > rangeVal.start && date < rangeVal.end;
  const isRangeEnd = date => (rangeVal.start && date.toDateString() === rangeVal.start.toDateString()) || (rangeVal.end && date.toDateString() === rangeVal.end.toDateString());
  const ph = placeholder || 'Select date range';
  const text = rangeVal.start ? `${fmt(rangeVal.start, dateFormat)}${rangeVal.end ? ' \u2013 ' + fmt(rangeVal.end, dateFormat) : ''}` : ph;
  return (
    <div ref={ref} className="ds-field" style={{ position: 'relative' }}>
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <button type="button" disabled={disabled} onClick={() => setOpen(o => !o)}
        className={`ds-select-trigger${error ? ' is-error' : ''}${open ? ' is-open' : ''}${!rangeVal.start ? ' is-placeholder' : ''}`}>
        {text}
        <img src="https://unpkg.com/lucide-static@latest/icons/calendar-range.svg" style={{ width: 15, height: 15, opacity: 0.6 }} alt="" />
      </button>
      {error && <span className="ds-field-error">{error}</span>}
      {open && (
        <div ref={dropdownRef} className={`${panelCls} is-row is-fit-content`} style={{ left: hShift }}>
          {presetList && presetList.length > 0 && (
            <div className="ds-cal-presets">
              {presetList.map((p, i) => (
                <button key={i} type="button" onClick={() => pickPreset(p)} className="ds-cal-preset-btn">{p.label}</button>
              ))}
            </div>
          )}
          <div className="ds-cal-body">
            <CalendarGrid viewDate={viewDate} setViewDate={setViewDate} selected={null} onSelect={pickRange} isInRange={isInRange} isRangeEnd={isRangeEnd} minDate={minDate} maxDate={maxDate} />
          </div>
        </div>
      )}
    </div>
  );
}
