import React from 'react';
export function Note({ body, author, role, timestamp, maxChars = 90, onEdit, onDelete, edited = false, editing = false, onSave, onCancelEdit }) {
  const displayBody = maxChars > 0 && body.length > maxChars ? body.slice(0, maxChars).trimEnd() + '…' : body;
  const { DropdownMenu, IconButton, NoteInput } = window.ApplyOnDesignSystem_0892d2 || {};
  return (
    <div style={{ paddingLeft: 0, paddingRight: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 0, borderTop: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 'var(--space-1)' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{author}</span>
              {role && <span style={{ color: 'var(--text-secondary)' }}>· {role}</span>}
            </div>
            <span style={{ color: 'var(--text-tertiary)' }}>{timestamp}{edited && <span style={{ color: 'var(--text-tertiary)' }}> · (Edited)</span>}</span>
          </div>
          {!editing && (onEdit || onDelete) && DropdownMenu && IconButton && (
            <DropdownMenu align="right" trigger={<IconButton icon="more-vertical" variant="ghost" size="sm" label="Note actions" />}
              items={[
                onEdit && { icon: 'pencil', label: 'Edit', onClick: onEdit },
                onDelete && { icon: 'trash-2', label: 'Delete', destructive: true, onClick: onDelete }
              ].filter(Boolean)} />
          )}
        </div>
      </div>
      {editing ? (
        NoteInput ? (
          <NoteInput key={body} editing defaultValue={body} rows={3} maxLength={1000}
            onSave={text => onSave && onSave(text)} onCancel={() => onCancelEdit && onCancelEdit()} />
        ) : null
      ) : (
        <div style={{ fontSize: 'var(--text-base)', lineHeight: 'var(--leading-body)', color: 'var(--text-primary)' }}>{displayBody}</div>
      )}
    </div>
  );
}
