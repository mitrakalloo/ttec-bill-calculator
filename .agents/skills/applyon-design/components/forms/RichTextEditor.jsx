import React from 'react';

const ICON = { bold: 'bold', italic: 'italic', underline: 'underline', bullet: 'list', number: 'list-ordered', undo: 'undo-2', redo: 'redo-2' };

function ToolbarButton({ icon, label, active = false, disabled = false, onClick }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled}
      onMouseDown={e => e.preventDefault()}
      onClick={onClick}
      className={`ds-rte-btn${active ? ' is-active' : ''}`}>
      <div className="ds-rte-btn-icon" style={{ WebkitMaskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)`, maskImage: `url(https://unpkg.com/lucide-static@latest/icons/${icon}.svg)` }} />
    </button>
  );
}

function Divider() {
  return <div className="ds-rte-divider" />;
}

export function RichTextEditor({
  label, placeholder = 'Start writing…', defaultValue = '', minHeight = 160, disabled = false, required = false, error,
  enableBold = true, enableItalic = true, enableUnderline = true, enableLists = true, enableUndoRedo = true,
  onChange
}) {
  const editorRef = React.useRef(null);
  const [empty, setEmpty] = React.useState(!defaultValue);
  const [active, setActive] = React.useState({});

  const refreshActive = React.useCallback(() => {
    if (!editorRef.current) return;
    setActive({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      bullet: document.queryCommandState('insertUnorderedList'),
      number: document.queryCommandState('insertOrderedList')
    });
  }, []);

  const exec = (command, value) => {
    if (disabled) return;
    editorRef.current && editorRef.current.focus();
    document.execCommand(command, false, value);
    refreshActive();
    handleInput();
  };
  const handleInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setEmpty(!editorRef.current.textContent.trim());
    onChange && onChange(html);
  };

  React.useEffect(() => {
    if (editorRef.current && defaultValue) editorRef.current.innerHTML = defaultValue;
  }, []);

  const groups = [
    enableUndoRedo && { key: 'history', buttons: [
      { key: 'undo', icon: ICON.undo, label: 'Undo', onClick: () => exec('undo') },
      { key: 'redo', icon: ICON.redo, label: 'Redo', onClick: () => exec('redo') }
    ] },
    (enableBold || enableItalic || enableUnderline) && { key: 'inline', buttons: [
      enableBold && { key: 'bold', icon: ICON.bold, label: 'Bold', active: !!active.bold, onClick: () => exec('bold') },
      enableItalic && { key: 'italic', icon: ICON.italic, label: 'Italic', active: !!active.italic, onClick: () => exec('italic') },
      enableUnderline && { key: 'underline', icon: ICON.underline, label: 'Underline', active: !!active.underline, onClick: () => exec('underline') }
    ].filter(Boolean) },
    enableLists && { key: 'lists', buttons: [
      { key: 'bullet', icon: ICON.bullet, label: 'Bulleted List', active: !!active.bullet, onClick: () => exec('insertUnorderedList') },
      { key: 'number', icon: ICON.number, label: 'Numbered List', active: !!active.number, onClick: () => exec('insertOrderedList') }
    ] }
  ].filter(Boolean);
  const showToolbar = groups.length > 0;

  return (
    <div className="ds-field">
      {label && <label className="ds-form-label"><span className={required ? 'ds-field-label-required' : undefined}>{label}</span></label>}
      <div className={`ds-rte-wrapper${error ? ' is-error' : ''}${disabled ? ' is-disabled' : ''}`}>
        {showToolbar && (
          <div className="ds-rte-toolbar">
            {groups.map((g, gi) => (
              <React.Fragment key={g.key}>
                {gi > 0 && <Divider />}
                <div className="ds-rte-group">
                  {g.buttons.map(b => (
                    <ToolbarButton key={b.key} icon={b.icon} label={b.label} active={b.active} disabled={disabled} onClick={b.onClick} />
                  ))}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
        <div className="ds-rte-body-wrap">
          {empty && <span className="ds-rte-placeholder">{placeholder}</span>}
          <div
            ref={editorRef}
            contentEditable={!disabled}
            suppressContentEditableWarning
            onInput={handleInput}
            onFocus={refreshActive}
            onMouseUp={refreshActive}
            onKeyUp={refreshActive}
            className={`ds-rte-body${disabled ? ' is-disabled' : ''}`}
            style={{ minHeight }}
          />
        </div>
      </div>
      <div className="ds-field-footer">
        {error ? <span className="ds-field-error">{error}</span> : <span />}
      </div>
    </div>
  );
}
