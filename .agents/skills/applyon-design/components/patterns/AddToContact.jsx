import React from 'react';
import { Button } from '../core/Button.jsx';

const ICON = n => `https://unpkg.com/lucide-static@latest/icons/${n}.svg`;
const DEFAULT_CONTACTS = [
  { id: 'c1', name: 'Renata Delgado', meta: 'Member since 2019 · Checking, Auto loan', email: 'r.delgado@example.com', number: '4192' },
  { id: 'c2', name: 'Junichi Nakamura', meta: 'Member since 2021 · Mortgage', email: 'j.nakamura@example.com', number: '7734' },
  { id: 'c3', name: 'Alexandra Whitfield', meta: 'Member since 2016 · Savings, HELOC', email: 'a.whitfield@example.com', number: '2051' },
  { id: 'c4', name: 'Marcus Osei', meta: 'Member since 2023 · Checking', email: 'm.osei@example.com', number: '8860' },
  { id: 'c5', name: 'Theodore Brandt', meta: 'Prospect · No accounts', email: 't.brandt@example.com', number: '1147' }
];

function Field({ label, value, onChange, placeholder, type = 'text', autoFocus }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-sans)' }}>
      <label style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>
      <input type={type} value={value} placeholder={placeholder} autoFocus={autoFocus}
        onChange={e => onChange(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', padding: '10px 12px', borderRadius: 'var(--radius-sm)',
          border: `1px solid ${focus ? 'var(--border-accent)' : 'var(--border-default)'}`,
          outline: focus ? '2px solid var(--focus-ring)' : 'none', outlineOffset: 1,
          background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
    </div>
  );
}

function FooterButton({ label, primary, disabled, onClick }) {
  return <Button variant={primary ? 'primary' : 'outline'} size="md" disabled={disabled} onClick={onClick}>{label}</Button>;
}

export function AddToContact({
  label = 'Add to Contact',
  contacts = DEFAULT_CONTACTS,
  attachment,
  attached: attachedProp,
  onAttach,
  onCreate,
  onRemove,
  variant = 'outline'
}) {
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState('search');
  const [query, setQuery] = React.useState('');
  const [selectedId, setSelectedId] = React.useState(null);
  const [draft, setDraft] = React.useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [internal, setInternal] = React.useState(null);
  const attached = attachedProp !== undefined ? attachedProp : internal;
  const matched = contacts.filter(c => [c.name, c.meta, c.email].filter(Boolean).join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  const reset = () => { setMode('search'); setQuery(''); setSelectedId(null); setDraft({ firstName: '', lastName: '', email: '', phone: '' }); };
  const close = () => { setOpen(false); reset(); };

  const attach = contact => {
    if (attachedProp === undefined) setInternal(contact);
    onAttach && onAttach(contact);
    close();
  };

  if (attached) {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)',
        padding: '7px 8px 7px 12px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-accent)', background: 'var(--sky-50)', color: 'var(--text-primary)' }}>
        <img src={ICON('user-round-check')} style={{ width: 15, height: 15, opacity: 0.75 }} alt="" />
        <span>Added to <strong style={{ fontWeight: 600 }}>{attached.name}</strong></span>
        <button type="button" aria-label="Remove from contact"
          onClick={() => { if (attachedProp === undefined) setInternal(null); onRemove && onRemove(attached); }}
          style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', borderRadius: 'var(--radius-full)', cursor: 'pointer' }}>
          <img src={ICON('x')} style={{ width: 14, height: 14, opacity: 0.6 }} alt="" />
        </button>
      </div>
    );
  }

  return (
    <React.Fragment>
      <Button variant={variant === 'primary' ? 'primary' : 'outline'} size="md" onClick={() => setOpen(true)} style={variant === 'primary' ? { background: 'var(--bg-accent)' } : undefined}>{label}</Button>
      {open && (
        <div onClick={close} style={{ position: 'fixed', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', width: 440, maxWidth: 'calc(100vw - 32px)', overflow: 'hidden',
            boxShadow: '0 24px 48px -12px rgba(10,27,46,0.35), 0 8px 24px -4px rgba(10,27,46,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: 48, padding: '0 12px', borderBottom: '1px solid var(--border-default)' }}>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)', margin: 0 }}>
                {mode === 'search' ? 'Add to Contact' : 'New Contact'}
              </h3>
              <button type="button" onClick={close} aria-label="Close"
                style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <img src={ICON('x')} style={{ width: 16, height: 16 }} alt="" />
              </button>
            </div>

            {attachment && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-secondary)' }}>
                <img src={ICON('paperclip')} style={{ width: 14, height: 14, opacity: 0.6, flexShrink: 0 }} alt="" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Attaching <strong style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{attachment}</strong></span>
              </div>
            )}

            {mode === 'search' ? (
              <React.Fragment>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input value={query} autoFocus onChange={e => { setQuery(e.target.value); setSelectedId(null); }}
                    placeholder="Search contacts by name or email" aria-label="Search contacts"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-default)', outline: 'none', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: 260, overflowY: 'auto', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 4 }}>
                    {matched.map(c => {
                      const selected = selectedId === c.id;
                      return (
                        <div key={c.id} role="option" aria-selected={selected} tabIndex={0} onClick={() => setSelectedId(c.id)}
                          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(c.id); } }}
                          onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--slate-50)'; }}
                          onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
                          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none',
                            background: selected ? 'var(--sky-50)' : 'transparent', boxShadow: selected ? 'inset 0 0 0 1px var(--border-accent)' : 'none' }}>
                          <img src={ICON('user-round')} style={{ width: 15, height: 15, flexShrink: 0, opacity: 0.7 }} alt="" />
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: 1 }}>
                            <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                            <span style={{ color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{[c.number, c.email].filter(Boolean).join(' – ')}</span>
                          </div>
                          {selected && <img src={ICON('check')} style={{ width: 15, height: 15, flexShrink: 0 }} alt="" />}
                        </div>
                      );
                    })}
                    {matched.length === 0 && (
                      <div style={{ textAlign: 'center', padding: 'var(--space-4) var(--space-2)', color: 'var(--text-tertiary)', fontSize: 'var(--text-base)' }}>No contacts match your search.</div>
                    )}
                    <div role="option" tabIndex={0} onClick={() => { setDraft({ firstName: query.trim(), lastName: '', email: '', phone: '' }); setMode('create'); }}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDraft({ firstName: query.trim(), lastName: '', email: '', phone: '' }); setMode('create'); } }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--slate-50)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none',
                        borderTop: matched.length ? '1px solid var(--border-default)' : 'none', marginTop: matched.length ? 4 : 0 }}>
                      <span style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 'var(--radius-full)', border: '1px dashed var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, lineHeight: 1, color: 'var(--text-tertiary)' }}>+</span>
                      <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--sky-500)' }}>
                        {query.trim() ? `Create new contact "${query.trim()}"` : 'Create new contact'}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, padding: 12, borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
                  <FooterButton label="Cancel" onClick={close} />
                  <FooterButton label="Attach" primary disabled={!selectedId}
                    onClick={() => { const c = contacts.find(x => x.id === selectedId); if (c) attach(c); }} />
                </div>
              </React.Fragment>
            ) : (
              <React.Fragment>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1 }}><Field label="First name" autoFocus value={draft.firstName} placeholder="Jordan" onChange={v => setDraft(d => ({ ...d, firstName: v }))} /></div>
                    <div style={{ flex: 1 }}><Field label="Last name" value={draft.lastName} placeholder="Reyes" onChange={v => setDraft(d => ({ ...d, lastName: v }))} /></div>
                  </div>
                  <Field label="Email" type="email" value={draft.email} placeholder="jordan.reyes@example.com" onChange={v => setDraft(d => ({ ...d, email: v }))} />
                  <Field label="Phone" value={draft.phone} placeholder="(555) 018-2244" onChange={v => setDraft(d => ({ ...d, phone: v }))} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 12, borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
                  <button type="button" onClick={() => setMode('search')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0,
                      fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', color: 'var(--text-link)' }}>
                    <img src={ICON('arrow-left')} style={{ width: 14, height: 14 }} alt="" />Back to search
                  </button>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <FooterButton label="Cancel" onClick={close} />
                    <FooterButton label="Create & Attach" primary disabled={!draft.firstName.trim()}
                      onClick={() => { const c = { id: 'new-' + Date.now(), name: [draft.firstName.trim(), draft.lastName.trim()].filter(Boolean).join(' '), email: draft.email, meta: draft.email || 'New contact', isNew: true }; onCreate && onCreate(c); attach(c); }} />
                  </div>
                </div>
              </React.Fragment>
            )}
          </div>
        </div>
      )}
    </React.Fragment>
  );
}
