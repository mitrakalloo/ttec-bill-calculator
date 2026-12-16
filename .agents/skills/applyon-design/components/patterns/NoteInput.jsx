import React from 'react';
function getCaretCoords(el) {
  const div = document.createElement('div');
  const style = getComputedStyle(el);
  ['boxSizing','width','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','fontFamily','fontSize','fontWeight','lineHeight','letterSpacing'].forEach(p => { div.style[p] = style[p]; });
  div.style.position = 'absolute';
  div.style.visibility = 'hidden';
  div.style.whiteSpace = 'pre-wrap';
  div.style.wordWrap = 'break-word';
  div.style.top = '0';
  div.style.left = '-9999px';
  document.body.appendChild(div);
  div.textContent = el.value.substring(0, el.selectionStart);
  const span = document.createElement('span');
  span.textContent = el.value.substring(el.selectionStart) || '.';
  div.appendChild(span);
  const coords = { left: span.offsetLeft, top: span.offsetTop, height: span.offsetHeight || parseFloat(style.lineHeight) || 20 };
  document.body.removeChild(div);
  return coords;
}
const DEFAULT_USERS = [
  { id: 'u1', name: 'Priya Shah', role: 'Compliance Analyst' },
  { id: 'u2', name: 'R. Delgado', role: 'Loan Officer' },
  { id: 'u3', name: 'J. Nakamura', role: 'Underwriter' },
  { id: 'u4', name: 'S. Okafor', role: 'Branch Manager' },
  { id: 'u5', name: 'M. Alvarez', role: 'Compliance Officer' }
];
const sharedTextStyle = {
  fontFamily: 'var(--font-sans)', lineHeight: 1.5,
  padding: '4px 2px', margin: 0, border: 'none', boxSizing: 'border-box',
  whiteSpace: 'pre-wrap', wordWrap: 'break-word', letterSpacing: 'normal'
};
export function NoteInput({ placeholder = "Add a note, use @ to mention another user…", defaultValue = '', authorName = '', users = DEFAULT_USERS, maxLength = 280, disabled = false, submitLabel = 'Add note', rows = 1, editing = false, onSubmit, onChange, onSave, onCancel }) {
  const [value, setValue] = React.useState(defaultValue);
  const [focused, setFocused] = React.useState(false);
  const [mention, setMention] = React.useState(null);
  const [mentionIndex, setMentionIndex] = React.useState(0);
  const [caretPos, setCaretPos] = React.useState({ left: 0, top: 0, height: 20 });
  const ref = React.useRef(null);
  const overlayRef = React.useRef(null);
  const menuRef = React.useRef(null);
  const roster = React.useMemo(() => users.map(u => ({ ...u, handle: u.handle || u.name.replace(/\s+/g, '') })), [users]);
  const grow = () => { if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = Math.min(ref.current.scrollHeight, 180) + 'px'; } };
  React.useEffect(grow, [value]);
  React.useEffect(() => {
    const close = e => { if (menuRef.current && !menuRef.current.contains(e.target) && e.target !== ref.current) setMention(null); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const initials = authorName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const mentionMatches = roster.filter(u => (u.name + ' ' + u.handle).toLowerCase().includes((mention || '').toLowerCase()));
  const handleChange = e => {
    const v = e.target.value;
    setValue(v);
    onChange && onChange(v);
    const m = v.match(/(?:^|[\s\n])@([\w.-]*)$/);
    if (m) { setMention(m[1]); setMentionIndex(0); setCaretPos(getCaretCoords(e.target)); } else setMention(null);
  };
  const insertMention = u => {
    setValue(v => v.replace(/(?:^|[\s\n])@([\w.-]*)$/, mtch => mtch[0] === '@' ? '' : mtch[0].charAt(0)) + '@' + u.handle + ' ');
    setMention(null);
    if (ref.current) ref.current.focus();
  };
  const submit = () => {
    if (!value.trim() || disabled) return;
    if (editing) { onSave && onSave(value.trim()); return; }
    onSubmit && onSubmit(value.trim());
    setValue('');
    if (ref.current) { ref.current.style.height = 'auto'; }
  };
  const cancel = () => { setValue(defaultValue); onCancel && onCancel(); };
  const syncScroll = e => { if (overlayRef.current) { overlayRef.current.scrollTop = e.target.scrollTop; } };
  const segments = value.split(/(@[\w.-]+)/g);
  const count = value.length;
  const pct = maxLength ? count / maxLength : 0;
  const countColor = pct >= 1 ? 'var(--status-danger)' : pct >= 0.9 ? 'var(--status-warning)' : 'var(--text-secondary)';
  return (
    <div onClick={() => !disabled && ref.current && ref.current.focus()}
      style={{ display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-sans)', background: 'var(--bg-surface)', border: `1px solid ${focused ? 'var(--border-accent)' : 'var(--border-default)'}`, borderRadius: 'var(--radius-md)', padding: 'var(--space-2) var(--space-2) var(--space-2) 10px', cursor: disabled ? 'not-allowed' : 'text', opacity: disabled ? 0.6 : 1,
        ...(focused ? { boxShadow: '0 0 0 3px color-mix(in oklch, var(--focus-ring) 25%, transparent)' } : {}) }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        {authorName && (
          <div style={{ width: 24, height: 24, flexShrink: 0, marginBottom: 3, borderRadius: '50%', background: 'var(--navy-900)', color: 'var(--text-on-inverse)', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initials}</div>
        )}
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <div ref={overlayRef} aria-hidden="true" style={{ ...sharedTextStyle, position: 'absolute', inset: 0, overflow: 'hidden', color: 'var(--text-primary)', pointerEvents: 'none' }}>
            {segments.map((seg, i) => {
              if (i % 2 === 1 && roster.some(u => u.handle.toLowerCase() === seg.slice(1).toLowerCase())) {
                return <span key={i} style={{ color: 'var(--sky-600)', fontWeight: 600, background: 'var(--sky-50)', borderRadius: 3 }}>{seg}</span>;
              }
              return <React.Fragment key={i}>{seg}</React.Fragment>;
            })}
            {value.length === 0 && <span style={{ color: 'var(--text-tertiary)' }}>{placeholder}</span>}
          </div>
          <textarea
            ref={ref} rows={rows} value={value} disabled={disabled} maxLength={maxLength || undefined}
            onChange={handleChange} onScroll={syncScroll}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onKeyDown={e => {
              if (mention !== null && mentionMatches.length > 0) {
                if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); setMentionIndex(i => (i + 1) % mentionMatches.length); return; }
                if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); setMentionIndex(i => (i - 1 + mentionMatches.length) % mentionMatches.length); return; }
                if (e.key === 'Enter') { e.preventDefault(); insertMention(mentionMatches[mentionIndex]); return; }
                if (e.key === 'Escape') { setMention(null); return; }
              }
              if (e.key === 'Enter' && !e.shiftKey && mention === null) { e.preventDefault(); submit(); }
            }}
            style={{ ...sharedTextStyle, position: 'relative', width: '100%', display: 'block', resize: 'none', outline: 'none', background: 'transparent', color: 'transparent', caretColor: 'var(--text-primary)', maxHeight: 140, overflowY: 'auto', cursor: disabled ? 'not-allowed' : 'text' }}
          />
          {mention !== null && (
            <div ref={menuRef} style={{ position: 'absolute', top: caretPos.top + caretPos.height, left: caretPos.left, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 4, minWidth: 220, maxHeight: 200, overflowY: 'auto', zIndex: 10 }}>
              {mentionMatches.length === 0 ? (
                <div style={{ padding: '8px 10px', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)' }}>No matching people</div>
              ) : mentionMatches.map((u, i) => (
                <div key={u.id} onClick={() => insertMention(u)} onMouseEnter={() => setMentionIndex(i)}
                  style={{ display: 'flex', alignItems: 'center', padding: 'var(--space-1) var(--space-2)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: i === mentionIndex ? 'var(--bg-surface-sunken)' : 'transparent', gap: 10 }}>
                  <div style={{ width: 22, height: 22, flexShrink: 0, borderRadius: '50%', background: 'var(--navy-900)', color: 'var(--text-on-inverse)', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {u.name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase()}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0, minWidth: 0 }}>
                    <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</span>
                    {u.role && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>{u.role}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {editing ? (
          <div style={{ display: 'flex', flexShrink: 0, gap: 6, marginBottom: 3 }}>
            <button type="button" onClick={cancel} title="Cancel" aria-label="Cancel"
              style={{ display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'var(--slate-100)' }}>
              <span aria-hidden="true" style={{ display: 'inline-block', width: 14, height: 14, backgroundColor: 'var(--slate-500)', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@latest/icons/x.svg)', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskImage: 'url(https://unpkg.com/lucide-static@latest/icons/x.svg)', maskSize: 'contain', maskRepeat: 'no-repeat' }} />
            </button>
            <button type="button" onClick={submit} disabled={disabled || !value.trim()} title="Save" aria-label="Save"
              style={{ display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '50%', border: 'none', cursor: disabled || !value.trim() ? 'not-allowed' : 'pointer', background: 'var(--slate-100)' }}>
              <span aria-hidden="true" style={{ display: 'inline-block', width: 14, height: 14, backgroundColor: 'var(--slate-500)', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', maskSize: 'contain', maskRepeat: 'no-repeat' }} />
            </button>
          </div>
        ) : (
          <button type="button" onClick={submit} disabled={disabled || !value.trim()} title={submitLabel} aria-label={submitLabel}
            style={{ display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '50%', border: 'none', cursor: disabled || !value.trim() ? 'not-allowed' : 'pointer', background: 'var(--slate-100)' }}>
            <span aria-hidden="true" style={{ display: 'inline-block', width: 14, height: 14, backgroundColor: 'var(--slate-500)', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@latest/icons/send.svg)', WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskImage: 'url(https://unpkg.com/lucide-static@latest/icons/send.svg)', maskSize: 'contain', maskRepeat: 'no-repeat' }} />
          </button>
        )}
      </div>
      {maxLength && count > 0 ? (
        <div style={{ textAlign: 'left', marginTop: 4, paddingLeft: authorName ? 32 : 0 }}>
          <span style={{ fontSize: 'var(--text-sm)', color: countColor, fontFamily: 'var(--font-mono)' }}>{count}/{maxLength}</span>
        </div>
      ) : null}
    </div>
  );
}
