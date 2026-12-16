import React from 'react';
export function FileDropzone({ label, hint = 'Drag and drop, or click to browse', accept, multiple = true, onChange, disabled = false, inline = false }) {
  const [files, setFiles] = React.useState([]);
  const [dragOver, setDragOver] = React.useState(false);
  const dragCounter = React.useRef(0);
  const inputRef = React.useRef(null);
  const addFiles = list => {
    const next = multiple ? [...files, ...list] : list.slice(0, 1);
    setFiles(next); onChange && onChange(next);
  };
  const remove = name => { const next = files.filter(f => f.name !== name); setFiles(next); onChange && onChange(next); };
  return (
    <div className="ds-field">
      {label && <label className="ds-form-label">{label}</label>}
      <div
        onClick={() => !disabled && inputRef.current && inputRef.current.click()}
        onDragEnter={e => { e.preventDefault(); dragCounter.current++; setDragOver(true); }}
        onDragOver={e => e.preventDefault()}
        onDragLeave={e => { e.preventDefault(); dragCounter.current--; if (dragCounter.current <= 0) { dragCounter.current = 0; setDragOver(false); } }}
        onDrop={e => { e.preventDefault(); dragCounter.current = 0; setDragOver(false); if (!disabled) addFiles(Array.from(e.dataTransfer.files || [])); }}
        className={`ds-dropzone${inline ? ' is-inline' : ''}${dragOver ? ' is-dragover' : ''}${disabled ? ' is-disabled' : ''}`}>
        <img src="https://unpkg.com/lucide-static@latest/icons/upload.svg" className={`ds-dropzone-icon${inline ? ' is-inline' : ''}`} alt="" />
        <span className={`ds-dropzone-hint${inline ? ' is-inline' : ''}`}>{hint}</span>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} disabled={disabled} style={{ display: 'none' }}
          onChange={e => { addFiles(Array.from(e.target.files || [])); e.target.value = ''; }} />
      </div>
      {files.length > 0 && (
        <div className="ds-dropzone-files">
          {files.map(f => (
            <span key={f.name} className="ds-file-chip">
              <img src="https://unpkg.com/lucide-static@latest/icons/file-text.svg" className="ds-file-chip-icon" alt="" />
              <span className="ds-file-chip-name">{f.name}</span>
              <button type="button" onClick={e => { e.stopPropagation(); remove(f.name); }} aria-label={`Remove ${f.name}`}
                className="ds-file-chip-remove">
                <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" className="ds-file-chip-remove-icon" alt="" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
