import React from 'react';
import { Badge } from '../feedback/Badge.jsx';

const ICON = n => `https://unpkg.com/lucide-static@latest/icons/${n}.svg`;

const DEFAULT_CONTACTS = [
  { id: 'c1', name: 'Renata Delgado', meta: 'Member since 2019 · Checking, Auto loan', email: 'r.delgado@example.com', number: '4192', badge: 'Suggested' },
  { id: 'c2', name: 'Junichi Nakamura', meta: 'Member since 2021 · Mortgage', email: 'j.nakamura@example.com', number: '7734' },
  { id: 'c3', name: 'Alexandra Whitfield', meta: 'Member since 2016 · Savings, HELOC', email: 'a.whitfield@example.com', number: '2051' },
  { id: 'c4', name: 'Marcus Osei', meta: 'Member since 2023 · Checking', email: 'm.osei@example.com', number: '8860' },
  { id: 'c5', name: 'Theodore Brandt', meta: 'Prospect · No accounts', email: 't.brandt@example.com', number: '1147' }
];

export function ContactSearch({
  contacts = DEFAULT_CONTACTS,
  placeholder = 'Search by name, email address or number',
  showBadges = true,
  badgeTone = 'accent',
  badgesFirst = true,
  selectedId,
  onSelect,
  onClear,
  emptyLabel = 'No contacts match your search.',
  emptyAction,
  maxHeight = 260,
  autoFocus = false,
  descriptionField = 'numberEmail',
  displayMode = 'dropdown'
}) {
  const inline = displayMode === 'inline';
  const [query, setQuery] = React.useState('');
  const [internalId, setInternalId] = React.useState(null);
  const [focus, setFocus] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const activeId = selectedId !== undefined ? selectedId : internalId;
  const ref = React.useRef(null);
  React.useEffect(() => {
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const matched = contacts.filter(c =>
    [c.name, c.meta, c.email, c.number].filter(Boolean).join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );
  const results = showBadges && badgesFirst
    ? [...matched.filter(c => c.badge), ...matched.filter(c => !c.badge)]
    : matched;

  const pick = c => { if (selectedId === undefined) setInternalId(c.id); onSelect && onSelect(c); setOpen(false); setQuery(''); };
  const selectedContact = contacts.find(c => c.id === activeId);
  const clearSelection = e => { e.stopPropagation(); if (selectedId === undefined) setInternalId(null); onClear && onClear(); };

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', fontFamily: 'var(--font-sans)', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 12px', boxSizing: 'border-box', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', border: `1px solid ${focus ? 'var(--border-accent)' : 'var(--border-default)'}`, outline: 'none', ...(focus ? { boxShadow: '0 0 0 3px color-mix(in oklch, var(--focus-ring) 25%, transparent)' } : {}) }}>
        {selectedContact ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 5px 3px 9px', borderRadius: 'var(--radius-full)', background: 'var(--sky-50)', flexShrink: 0, maxWidth: 180 }}>
            <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedContact.name}</span>
            <button type="button" aria-label={`Remove ${selectedContact.name}`} onClick={clearSelection}
              style={{ width: 16, height: 16, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', borderRadius: 'var(--radius-full)', cursor: 'pointer', padding: 0 }}>
              <img src={ICON('x')} style={{ width: 10, height: 10, opacity: 0.7 }} alt="" />
            </button>
          </span>
        ) : (
          <img src={ICON('search')} style={{ width: 15, height: 15, flexShrink: 0, opacity: 0.6 }} alt="" />
        )}
        {!selectedContact && (
          <input value={query} autoFocus={autoFocus} placeholder={placeholder} aria-label="Search contacts"
            onChange={e => { setQuery(e.target.value); setOpen(true); }} onFocus={() => { setFocus(true); setOpen(true); }} onBlur={() => setFocus(false)}
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }} />
        )}
        {query && (
          <button type="button" aria-label="Clear search" onClick={() => setQuery('')}
            style={{ width: 20, height: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', borderRadius: 'var(--radius-full)', cursor: 'pointer' }}>
            <img src={ICON('x')} style={{ width: 13, height: 13, opacity: 0.6 }} alt="" />
          </button>
        )}
      </div>

      {(inline || open) && (
        <div style={inline
          ? { position: 'static', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', maxHeight, overflowY: 'auto', padding: 4, display: 'flex', flexDirection: 'column', gap: 2 }
          : { position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', maxHeight, overflowY: 'auto', zIndex: 10, padding: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {results.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 10, textAlign: 'center' }}>
            <span style={{ fontSize: 'var(--text-base)', color: 'var(--slate-400)', textAlign: 'center', paddingTop: 'var(--space-2)', paddingBottom: 'var(--space-2)', paddingLeft: 'var(--space-2)', paddingRight: 'var(--space-2)' }}>{emptyLabel}</span>
            {emptyAction && (
              <div role="option" tabIndex={0} onClick={() => emptyAction.onClick && emptyAction.onClick(query)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emptyAction.onClick && emptyAction.onClick(query); } }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--slate-50)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none', width: '100%' }}>
                <span style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 'var(--radius-full)', border: '1px dashed var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={ICON('plus')} style={{ width: 14, height: 14, opacity: 0.8 }} alt="" />
                </span>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-link)' }}>{emptyAction.label}</span>
              </div>
            )}
          </div>
        ) : results.map(c => {
          const selected = activeId === c.id;
          const subhead = descriptionField === 'meta' ? c.meta
            : descriptionField === 'email' ? c.email
            : descriptionField === 'number' ? c.number
            : [c.number, c.email].filter(Boolean).join(' – ') || c.meta;
          return (
            <div key={c.id} role="option" aria-selected={selected} tabIndex={0} onClick={() => pick(c)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } }}
              onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--slate-50)'; }}
              onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none',
                background: selected ? 'var(--sky-50)' : 'transparent', boxShadow: selected ? 'inset 0 0 0 1px var(--border-accent)' : 'none' }}>
              <img src={ICON('user-round')} style={{ width: 15, height: 15, flexShrink: 0, opacity: 0.7 }} alt="" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: 1 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                  {showBadges && c.badge && <Badge tone={c.badgeTone || badgeTone}>{c.badge}</Badge>}
                </span>
                <span style={{ color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{subhead}</span>
              </div>
              {selected && <img src={ICON('check')} style={{ width: 15, height: 15, flexShrink: 0 }} alt="" />}
            </div>
          );
        })}
        {results.length > 0 && query.trim() && emptyAction && (
          <React.Fragment>
          <div style={{ height: 1, background: 'var(--border-default)', margin: '4px 4px' }} />
          <div role="option" tabIndex={0} onClick={() => emptyAction.onClick && emptyAction.onClick(query)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emptyAction.onClick && emptyAction.onClick(query); } }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--slate-50)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none' }}>
            <span style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 'var(--radius-full)', border: '1px dashed var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={ICON('plus')} style={{ width: 14, height: 14, opacity: 0.8 }} alt="" />
            </span>
            <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-link)' }}>
              {emptyAction.newLabel ? emptyAction.newLabel(query) : `Create new contact "${query}"`}
            </span>
          </div>
          </React.Fragment>
        )}
        </div>
      )}
    </div>
  );
}
