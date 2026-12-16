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
export const PromptInput = React.forwardRef(function PromptInput({ placeholder = 'Ask AI Workspace…', defaultValue = '', onSubmit, disabled = false, attachments = [], contactRecords, applicationRecords, cyclePlaceholders, enableAttachFile = true, enableAttachContact = true, enableAttachApplication = true, enableShortcuts = true, enableTemplates = true, inlineLayout = false }, forwardedRef) {
  const enableAttachments = (enableAttachFile || enableAttachContact || enableAttachApplication) && !inlineLayout;
  const [value, setValue] = React.useState(defaultValue);
  const [focused, setFocused] = React.useState(false);
  const [showAddTip, setShowAddTip] = React.useState(false);
  const [showSubmitTip, setShowSubmitTip] = React.useState(false);
  const [files, setFiles] = React.useState(attachments.map(a => typeof a === 'string' ? { label: a, icon: 'file-text' } : a));
  React.useEffect(() => { setFiles(attachments.map(a => typeof a === 'string' ? { label: a, icon: 'file-text' } : a)); }, [attachments]);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef(null);
  const [mention, setMention] = React.useState(null);
  const [mentionIndex, setMentionIndex] = React.useState(0);
  const [appMention, setAppMention] = React.useState(null);
  const [appMentionIndex, setAppMentionIndex] = React.useState(0);
  const [templateMention, setTemplateMention] = React.useState(null);
  const [templateMentionIndex, setTemplateMentionIndex] = React.useState(0);
  const [caretPos, setCaretPos] = React.useState({ left: 0, top: 0, height: 20 });
  const ref = React.useRef(null);
  const grow = () => { if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = Math.min(ref.current.scrollHeight, 200) + 'px'; } };
  React.useEffect(grow, [value]);
  React.useEffect(() => {
    const close = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const [hovered, setHovered] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const dragCounter = React.useRef(0);
  const [picker, setPicker] = React.useState(null);
  const [animatedPlaceholder, setAnimatedPlaceholder] = React.useState('');
  const cycleRef = React.useRef({ phraseIndex: 0, charIndex: 0, deleting: false });
  React.useEffect(() => {
    if (!cyclePlaceholders || cyclePlaceholders.length === 0 || value) { setAnimatedPlaceholder(''); return; }
    let timeoutId;
    const state = cycleRef.current;
    const tick = () => {
      const phrase = cyclePlaceholders[state.phraseIndex % cyclePlaceholders.length];
      if (!state.deleting) {
        state.charIndex++;
        setAnimatedPlaceholder(phrase.slice(0, state.charIndex) + '|');
        if (state.charIndex >= phrase.length) { state.deleting = true; timeoutId = setTimeout(tick, 1400); return; }
        timeoutId = setTimeout(tick, 32);
      } else {
        state.charIndex--;
        setAnimatedPlaceholder(phrase.slice(0, state.charIndex) + (state.charIndex > 0 ? '|' : ''));
        if (state.charIndex <= 0) { state.deleting = false; state.phraseIndex++; timeoutId = setTimeout(tick, 400); return; }
        timeoutId = setTimeout(tick, 16);
      }
    };
    timeoutId = setTimeout(tick, 500);
    return () => clearTimeout(timeoutId);
  }, [value, cyclePlaceholders]);
  const submit = () => { if (value.trim() && !disabled) { onSubmit && onSubmit(value); setValue(''); } };
  const contactsForMention = contactRecords || [
    { id: 'c1', title: 'R. Delgado', meta: 'Member since 2019 · Checking, Auto loan' },
    { id: 'c2', title: 'J. Nakamura', meta: 'Member since 2021 · Mortgage' },
    { id: 'c3', title: 'S. Okafor', meta: 'Member since 2017 · Business account' },
    { id: 'c4', title: 'M. Alvarez', meta: 'Member since 2022 · Savings' }
  ];
  const applicationsForMention = applicationRecords || [
    { id: 'a1', title: 'APP-2148-C', meta: 'Conventional · R. Delgado · In review' },
    { id: 'a2', title: 'APP-2039-A', meta: 'FHA · J. Nakamura · Pending documents' },
    { id: 'a3', title: 'APP-1994-V', meta: 'VA · S. Okafor · Approved' }
  ];
  const templatesForMention = [
    { id: 't1', title: 'Adverse action letter', meta: 'Compliant denial notice template' },
    { id: 't2', title: 'Rate-lock confirmation', meta: 'Member-ready email template' },
    { id: 't3', title: 'Document request checklist', meta: 'Secure checklist template' }
  ];
  const handleChange = e => {
    const v = e.target.value;
    setValue(v);
    if (!enableShortcuts) { setMention(null); setAppMention(null); setTemplateMention(null); return; }
    const m = v.match(/(?:^|[\s\n])@([\w.-]*)$/);
    if (m) { setMention(m[1]); setMentionIndex(0); } else setMention(null);
    const h = v.match(/(?:^|[\s\n])#([\w.-]*)$/);
    if (h) { setAppMention(h[1]); setAppMentionIndex(0); } else setAppMention(null);
    const t = enableTemplates && v.match(/(?:^|[\s\n])\/([\w.-]*)$/);
    if (t) { setTemplateMention(t[1]); setTemplateMentionIndex(0); } else setTemplateMention(null);
    if (m || h || t) { setCaretPos(getCaretCoords(e.target)); }
  };
  const mentionMatches = contactsForMention.filter(c => c.title.toLowerCase().includes((mention || '').toLowerCase()));
  const appMentionMatches = applicationsForMention.filter(a => a.title.toLowerCase().includes((appMention || '').toLowerCase()));
  const templateMentionMatches = templatesForMention.filter(t => t.title.toLowerCase().includes((templateMention || '').toLowerCase()));
  const applyTemplate = tpl => {
    setValue(v => v.replace(/(?:^|[\s\n])\/([\w.-]*)$/, mtch => mtch[0] === '/' ? '' : mtch[0].charAt(0)) + tpl.title + ': ');
    setTemplateMention(null);
    if (ref.current) ref.current.focus();
  };
  const attachContact = rec => {
    setFiles(f => [...f, { label: rec.title, icon: 'user-round' }]);
    setValue(v => v.replace(/(?:^|[\s\n])@([\w.-]*)$/, mtch => mtch[0] === '@' ? '' : mtch[0].charAt(0)));
    setMention(null);
    if (ref.current) ref.current.focus();
  };
  const attachApplicationMention = rec => {
    setFiles(f => [...f, { label: rec.title, icon: 'file-check' }]);
    setValue(v => v.replace(/(?:^|[\s\n])#([\w.-]*)$/, mtch => mtch[0] === '#' ? '' : mtch[0].charAt(0)));
    setAppMention(null);
    if (ref.current) ref.current.focus();
  };
  const handleDragEnter = e => { if (!enableAttachFile) return; e.preventDefault(); dragCounter.current++; setDragOver(true); };
  const handleDragLeave = e => { if (!enableAttachFile) return; e.preventDefault(); dragCounter.current--; if (dragCounter.current <= 0) { dragCounter.current = 0; setDragOver(false); } };
  const handleDragOver = e => { if (enableAttachFile) e.preventDefault(); };
  const handleDrop = e => {
    if (!enableAttachFile) return;
    e.preventDefault(); dragCounter.current = 0; setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files || []).map(f => ({ label: f.name, icon: 'file-text' }));
    if (dropped.length) setFiles(f => [...f, ...dropped]);
  };
  React.useImperativeHandle(forwardedRef, () => ({
    fillPrompt: text => { setValue(text); if (ref.current) ref.current.focus(); },
    focus: () => { if (ref.current) ref.current.focus(); }
  }));
  const fileInputRef = React.useRef(null);
  const defaultContacts = contactRecords || [
    { id: 'c1', title: 'R. Delgado', meta: 'Member since 2019 · Checking, Auto loan' },
    { id: 'c2', title: 'J. Nakamura', meta: 'Member since 2021 · Mortgage' },
    { id: 'c3', title: 'S. Okafor', meta: 'Member since 2017 · Business account' },
    { id: 'c4', title: 'M. Alvarez', meta: 'Member since 2022 · Savings' }
  ];
  const defaultApplications = applicationRecords || [
    { id: 'a1', title: 'APP-2148-C', meta: 'Conventional · R. Delgado · In review' },
    { id: 'a2', title: 'APP-2039-A', meta: 'FHA · J. Nakamura · Pending documents' },
    { id: 'a3', title: 'APP-1994-V', meta: 'VA · S. Okafor · Approved' }
  ];
  const enabledAttachKinds = [enableAttachFile && 'files', enableAttachContact && 'contacts', enableAttachApplication && 'applications'].filter(Boolean);
  const attachTipLabel = enabledAttachKinds.length === 0 ? 'Add attachment' : enabledAttachKinds.length === 1 ? `Add ${enabledAttachKinds[0]}` : enabledAttachKinds.length === 2 ? `Add ${enabledAttachKinds[0]} or ${enabledAttachKinds[1]}` : `Add ${enabledAttachKinds[0]}, ${enabledAttachKinds[1]} or ${enabledAttachKinds[2]}`;
  const menuItems = [
    enableAttachFile && { icon: 'image-plus', label: 'Upload Files', action: () => fileInputRef.current && fileInputRef.current.click() },
    enableAttachContact && { icon: 'user-round', label: 'Add Contact', action: () => setPicker({ type: 'contact', title: 'Attach Contact', records: defaultContacts, icon: 'user-round', query: '', selectedId: null }) },
    enableAttachApplication && { icon: 'file-text', label: 'Add Application', action: () => setPicker({ type: 'application', title: 'Attach Application', records: defaultApplications, icon: 'file-check', query: '', selectedId: null }) },
    enableTemplates && { divider: true },
    enableTemplates && { icon: 'layout-template', label: 'Use Template' }
  ].filter(Boolean);
  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={() => !disabled && ref.current && ref.current.focus()}
      onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
      style={{ position: 'relative', background: 'var(--bg-surface)', border: `1px solid ${dragOver ? 'var(--border-accent)' : focused ? 'var(--border-accent)' : hovered ? 'var(--slate-400)' : 'var(--border-default)'}`, borderRadius: 'var(--radius-full)', boxShadow: focused ? '0 8px 40px rgba(15,163,150,0.22), 0 2px 8px rgba(15,163,150,0.14)' : 'none', transition: 'box-shadow var(--duration-standard) var(--ease-standard), border-color var(--duration-standard) var(--ease-standard), opacity var(--duration-standard) var(--ease-standard)', padding: 'var(--space-2)', display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'var(--font-sans)', opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'text' }}>
      {dragOver && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 'var(--radius-full)', background: 'var(--sky-50)', border: '1px dashed var(--sky-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, zIndex: 5, animation: 'promptDropPulse 1.1s var(--ease-standard) infinite' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/upload.svg" style={{ width: 16, height: 16 }} alt="" />
          <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--sky-600)' }}>Drop files to attach</span>
        </div>
      )}
      <style>{'@keyframes promptDropPulse{0%,100%{opacity:1}50%{opacity:0.7}}'}</style>
      <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }}
        onChange={e => {
          const picked = Array.from(e.target.files || []).map(f => ({ label: f.name, icon: 'file-text' }));
          if (picked.length) setFiles(f => [...f, ...picked]);
          e.target.value = '';
        }} />
      {files.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
          {files.map(a => (
            <span key={a.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-body-lg)', color: 'var(--text-secondary)', background: 'var(--bg-surface-sunken)', border: '1px solid var(--border-default)', padding: '4px 8px 4px 10px', borderRadius: 'var(--radius-full)' }}>
              <img src={`https://unpkg.com/lucide-static@latest/icons/${a.icon || 'file-text'}.svg`} style={{ width: 13, height: 13 }} alt="" />{a.label}
              <button type="button" onClick={() => setFiles(f => f.filter(x => x.label !== a.label))} aria-label={`Remove ${a.label}`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 16, height: 16, border: 'none', background: 'transparent', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 0 }}>
                <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 12, height: 12 }} alt="" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={enableAttachments ? { display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' } : { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 'var(--space-2)' }}>
      {inlineLayout && (enableAttachFile || enableAttachContact || enableAttachApplication) && <button type="button" ref={menuRef} disabled={disabled} onClick={() => { setMenuOpen(o => !o); setShowAddTip(false); }}
          onMouseEnter={() => setShowAddTip(true)} onMouseLeave={() => setShowAddTip(false)}
          style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 'var(--space-8)', height: 'var(--space-8)', flexShrink: 0, border: '1px solid var(--border-default)', background: menuOpen ? 'var(--bg-surface-sunken)' : 'transparent', color: 'var(--text-secondary)', borderRadius: '50%', cursor: disabled ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/plus.svg" style={{ width: 15, height: 15, transition: 'transform var(--duration-fast) var(--ease-standard)', transform: menuOpen ? 'rotate(45deg)' : 'rotate(0deg)' }} alt="" />
          {showAddTip && !menuOpen && (
            <span style={{ position: 'absolute', top: '125%', left: 0, background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)', zIndex: 11 }}>
              {attachTipLabel}
            </span>
          )}
          {menuOpen && (
            <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', top: '125%', left: 0, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 'var(--space-2)', display: 'flex', flexDirection: 'column', minWidth: 200, zIndex: 10 }}>
              {menuItems.map((item, i) => item.divider ? (
                <div key={`div${i}`} style={{ height: 1, background: 'var(--border-default)', margin: '4px 0' }} />
              ) : (
                <div key={item.label} onClick={() => { setMenuOpen(false); item.action && item.action(); }} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)', fontWeight: 500, color: 'var(--text-primary)', textAlign: 'left', cursor: 'pointer', fontSize: 'var(--text-base)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <img src={`https://unpkg.com/lucide-static@latest/icons/${item.icon}.svg`} style={{ width: 15, height: 15, flexShrink: 0 }} alt="" />{item.label}
                </div>
              ))}
            </div>
          )}
        </button>}
      <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <textarea
          ref={ref} rows={1} value={value} placeholder={cyclePlaceholders && cyclePlaceholders.length > 0 ? animatedPlaceholder : placeholder} disabled={disabled}
          onChange={handleChange}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onKeyDown={e => {
            if (templateMention !== null && templateMentionMatches.length > 0) {
              if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); setTemplateMentionIndex(i => (i + 1) % templateMentionMatches.length); return; }
              if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); setTemplateMentionIndex(i => (i - 1 + templateMentionMatches.length) % templateMentionMatches.length); return; }
              if (e.key === 'Enter') { e.preventDefault(); applyTemplate(templateMentionMatches[templateMentionIndex]); return; }
            }
            if (mention !== null && mentionMatches.length > 0) {
              if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); setMentionIndex(i => (i + 1) % mentionMatches.length); return; }
              if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); setMentionIndex(i => (i - 1 + mentionMatches.length) % mentionMatches.length); return; }
              if (e.key === 'Enter') { e.preventDefault(); attachContact(mentionMatches[mentionIndex]); return; }
            }
            if (appMention !== null && appMentionMatches.length > 0) {
              if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); setAppMentionIndex(i => (i + 1) % appMentionMatches.length); return; }
              if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); setAppMentionIndex(i => (i - 1 + appMentionMatches.length) % appMentionMatches.length); return; }
              if (e.key === 'Enter') { e.preventDefault(); attachApplicationMention(appMentionMatches[appMentionIndex]); return; }
            }
            if (e.key === 'Enter' && !e.shiftKey && !mention && !appMention && !templateMention) { e.preventDefault(); submit(); }
            if (e.key === 'Escape') { setMenuOpen(false); setMention(null); setAppMention(null); setTemplateMention(null); }
          }}
          style={{ width: '100%', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)', border: 'none', outline: 'none', resize: 'none', background: 'transparent', lineHeight: 1.5, maxHeight: 200, padding: '4px 2px', display: 'block', cursor: disabled ? 'not-allowed' : 'text' }}
        />
        {templateMention !== null && (() => {
          const matches = templateMentionMatches;
          return (
            <div style={{ position: 'absolute', top: caretPos.top + caretPos.height, left: caretPos.left, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 4, minWidth: 240, maxHeight: 200, overflowY: 'auto', zIndex: 10 }}>
              {matches.length === 0 ? (
                <div style={{ padding: '8px 10px', fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>No matching templates</div>
              ) : matches.map((t, i) => (
                <div key={t.id} onClick={() => applyTemplate(t)} onMouseEnter={() => setTemplateMentionIndex(i)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: i === templateMentionIndex ? 'var(--bg-surface-sunken)' : 'transparent' }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/layout-template.svg" style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} alt="" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>{t.title}</span>
                    <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>{t.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
        {appMention !== null && (() => {
          const matches = appMentionMatches;
          return (
            <div style={{ position: 'absolute', top: caretPos.top + caretPos.height, left: caretPos.left, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 4, minWidth: 240, maxHeight: 200, overflowY: 'auto', zIndex: 10 }}>
              {matches.length === 0 ? (
                <div style={{ padding: '8px 10px', fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>No matching applications</div>
              ) : matches.map((a, i) => (
                <div key={a.id} onClick={() => attachApplicationMention(a)} onMouseEnter={() => setAppMentionIndex(i)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: i === appMentionIndex ? 'var(--bg-surface-sunken)' : 'transparent' }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/file-check.svg" style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} alt="" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>{a.title}</span>
                    <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>{a.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
        {mention !== null && (() => {
          const matches = mentionMatches;
          return (
            <div style={{ position: 'absolute', top: caretPos.top + caretPos.height, left: caretPos.left, marginTop: 4, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 4, minWidth: 240, maxHeight: 200, overflowY: 'auto', zIndex: 10 }}>
              {matches.length === 0 ? (
                <div style={{ padding: '8px 10px', fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>No matching contacts</div>
              ) : matches.map((c, i) => (
                <div key={c.id} onClick={() => attachContact(c)} onMouseEnter={() => setMentionIndex(i)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: i === mentionIndex ? 'var(--bg-surface-sunken)' : 'transparent' }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/user-round.svg" style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} alt="" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>{c.title}</span>
                    <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>{c.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: enableAttachments ? 'space-between' : 'flex-end', ...(enableAttachments ? { gap: 'var(--space-2)' } : {}) }}>
        {enableAttachments && <button type="button" ref={menuRef} disabled={disabled} onClick={() => { setMenuOpen(o => !o); setShowAddTip(false); }}
          onMouseEnter={() => setShowAddTip(true)} onMouseLeave={() => setShowAddTip(false)}
          style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 'var(--space-8)', height: 'var(--space-8)', flexShrink: 0, border: '1px solid var(--border-default)', background: menuOpen ? 'var(--bg-surface-sunken)' : 'transparent', color: 'var(--text-secondary)', borderRadius: '50%', cursor: disabled ? 'not-allowed' : 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/plus.svg" style={{ width: 15, height: 15, transition: 'transform var(--duration-fast) var(--ease-standard)', transform: menuOpen ? 'rotate(45deg)' : 'rotate(0deg)' }} alt="" />
          {showAddTip && !menuOpen && (
            <span style={{ position: 'absolute', top: '125%', left: 0, background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)', zIndex: 11 }}>
              {attachTipLabel}
            </span>
          )}
          {menuOpen && (
            <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', top: '125%', left: 0, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: 'var(--space-2)', display: 'flex', flexDirection: 'column', minWidth: 200, zIndex: 10 }}>
              {menuItems.map((item, i) => item.divider ? (
                <div key={`div${i}`} style={{ height: 1, background: 'var(--border-default)', margin: '4px 0' }} />
              ) : (
                <div key={item.label} onClick={() => { setMenuOpen(false); item.action && item.action(); }} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)', fontWeight: 500, color: 'var(--text-primary)', textAlign: 'left', cursor: 'pointer', fontSize: 'var(--text-base)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <img src={`https://unpkg.com/lucide-static@latest/icons/${item.icon}.svg`} style={{ width: 15, height: 15, flexShrink: 0 }} alt="" />{item.label}
                </div>
              ))}
            </div>
          )}
        </button>}
        <button type="button" onClick={submit} disabled={disabled || !value.trim()}
          onMouseEnter={() => setShowSubmitTip(true)} onMouseLeave={() => setShowSubmitTip(false)}
          style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 'var(--space-8)', height: 'var(--space-8)', flexShrink: 0, borderRadius: '50%', border: 'none', cursor: disabled || !value.trim() ? 'not-allowed' : 'pointer', background: disabled || !value.trim() ? 'var(--slate-200)' : 'var(--bg-accent)' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/arrow-up.svg" style={{ width: 16, height: 16, filter: disabled || !value.trim() ? 'none' : 'invert(1)' }} alt="" />
          {showSubmitTip && !disabled && value.trim() && (
            <span style={{ position: 'absolute', top: '125%', right: 0, background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', fontWeight: 400, padding: '6px 10px', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-md)', zIndex: 11 }}>
              Submit
            </span>
          )}
        </button>
      </div>
      </div>
      {picker && (
        <div onClick={() => setPicker(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(10,27,46,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 48px -12px rgba(10,27,46,0.35), 0 8px 24px -4px rgba(10,27,46,0.2)', width: 420, fontFamily: 'var(--font-sans)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: 48, padding: '0 12px', borderBottom: '1px solid var(--border-default)' }}>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)', margin: 0 }}>{picker.title}</h3>
              <button type="button" onClick={() => setPicker(null)} aria-label="Close" style={{ width: 28, height: 28, flexShrink: 0, border: 'none', background: 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface-sunken)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 16, height: 16 }} alt="" />
              </button>
            </div>
            <div style={{ padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
                <img src="https://unpkg.com/lucide-static@latest/icons/search.svg" style={{ width: 15, height: 15, opacity: 0.6, flexShrink: 0 }} alt="" />
                <input autoFocus value={picker.query} onChange={e => setPicker(p => ({ ...p, query: e.target.value }))}
                  placeholder={picker.type === 'contact' ? 'Search by name, email or reference number' : 'Search by reference number, customer or type'}
                  style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)' }} />
              </div>
            </div>
            <div style={{ maxHeight: 260, overflowY: 'auto', padding: '0 8px 8px' }}>
              {picker.records.filter(r => (r.title + ' ' + r.meta).toLowerCase().includes(picker.query.toLowerCase())).map(r => {
                const selected = picker.selectedId === r.id;
                return (
                  <div key={r.id} onClick={() => setPicker(p => ({ ...p, selectedId: r.id }))}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', background: selected ? 'var(--sky-50)' : 'transparent', border: `1px solid ${selected ? 'var(--sky-500)' : 'transparent'}` }}>
                    <img src={`https://unpkg.com/lucide-static@latest/icons/${picker.icon}.svg`} style={{ width: 15, height: 15, flexShrink: 0, opacity: 0.7 }} alt="" />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0, flex: 1 }}>
                      <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>{r.title}</span>
                      <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>{r.meta}</span>
                    </div>
                    {selected && <img src="https://unpkg.com/lucide-static@latest/icons/check.svg" style={{ width: 15, height: 15, flexShrink: 0 }} alt="" />}
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: 12, borderTop: '1px solid var(--border-default)', background: 'var(--bg-surface-sunken)' }}>
              <button type="button" onClick={() => setPicker(null)}
                style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-body-lg)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer', border: '1px solid var(--border-strong)', background: 'transparent', color: 'var(--text-primary)' }}>
                Cancel
              </button>
              <button type="button" disabled={!picker.selectedId} onClick={() => {
                const rec = picker.records.find(r => r.id === picker.selectedId);
                if (rec) setFiles(f => [...f, { label: rec.title, icon: picker.icon }]);
                setPicker(null);
              }} style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-body-lg)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: picker.selectedId ? 'pointer' : 'not-allowed', border: 'none', background: picker.selectedId ? 'var(--bg-accent)' : 'var(--slate-200)', color: picker.selectedId ? 'var(--text-on-accent)' : 'var(--text-tertiary)' }}>
                Attach
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
