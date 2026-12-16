import React from 'react';
import { Button, IconButton } from '../core/Button.jsx';
import { Badge } from '../feedback/Badge.jsx';
function AssistantBubble({ children }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}
function UserBubble({ children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <div style={{ background: '#FFFFFF', color: 'var(--text-primary)', borderRadius: 'var(--radius-lg)', padding: '10px 16px', fontSize: 'var(--text-base)', lineHeight: 1.6, maxWidth: '85%', display: 'flex', alignItems: 'center', gap: 8 }}>{children}</div>
    </div>
  );
}
export function PromptSession({ tool, onRun, onBack, ctaLabel }) {
  const [files, setFiles] = React.useState([]);
  const [text, setText] = React.useState('');
  const [dragOver, setDragOver] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(null);
  const fileInputRef = React.useRef(null);
  const wantsFile = !!tool && tool.inputType !== 'text';
  const wantsText = !tool || tool.inputType === 'text' || tool.inputType === 'file+text';
  const canSubmit = (!wantsFile || files.length) && (!wantsText || text.trim());
  const heading = tool ? tool.label : 'New prompt';
  const cta = ctaLabel || (tool ? 'Select New Tool' : 'Clear');
  const addFiles = list => setFiles(prev => [...prev, ...Array.from(list).map(f => ({ label: f.name }))]);
  const removeFile = i => setFiles(prev => prev.filter((_, idx) => idx !== i));
  const submit = () => {
    if (!canSubmit) return;
    const payload = { tool, files: files.length ? files : undefined, text: text.trim() || undefined };
    setSubmitted(payload);
    onRun && onRun(payload);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: 'var(--font-sans)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ fontSize: 'var(--text-h1)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>{heading}</span>
        <Button variant="ghost" size="md" onClick={onBack}>{cta}</Button>
      </div>
      <AssistantBubble>
        <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--text-primary)', lineHeight: 1.5 }}>{(tool && (tool.assistantPrompt || tool.instructions)) || 'Ask a question or describe what you need.'}</p>
        {!submitted && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }} onChange={e => { if (e.target.files && e.target.files.length) addFiles(e.target.files); e.target.value = ''; }} />
            {wantsFile && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {files.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {files.map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Badge tone="neutral">{f.label}</Badge>
                        <IconButton icon="x" size="sm" variant="ghost" label="Remove file" onClick={() => removeFile(i)} />
                      </div>
                    ))}
                  </div>
                )}
                <div onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={e => { e.preventDefault(); setDragOver(false); }}
                  onDrop={e => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '18px 16px', borderRadius: 'var(--radius-md)', border: `1px dashed ${dragOver ? 'var(--sky-500)' : 'var(--border-strong)'}`, background: dragOver ? 'var(--sky-50)' : 'var(--bg-surface-sunken)', cursor: 'pointer' }}>
                  <img src="https://unpkg.com/lucide-static@latest/icons/upload.svg" style={{ width: 16, height: 16, opacity: 0.6 }} alt="" />
                  <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{files.length ? 'Click to upload or drag more files' : 'Click to upload or drag files here'}</span>
                </div>
              </div>
            )}
            {wantsText ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '6px 8px 6px 16px', background: 'var(--bg-surface)' }}>
                <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} placeholder={tool ? 'Add any details…' : 'Ask anything…'} style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }} />
                <IconButton icon="arrow-up" size="md" variant="primary" label="Send" disabled={!canSubmit} onClick={submit} />
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="primary" size="md" disabled={!canSubmit} onClick={submit}>Run Tool</Button>
              </div>
            )}
          </div>
        )}
      </AssistantBubble>
      {submitted && (
        <UserBubble>
          {submitted.files && submitted.files.map((f, i) => <Badge key={i} tone="accent">{f.label}</Badge>)}
          {submitted.text && <span>{submitted.text}</span>}
        </UserBubble>
      )}
    </div>
  );
}
