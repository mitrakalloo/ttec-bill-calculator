import React from 'react';
import { Note } from './Note.jsx';
import { NoteInput } from './NoteInput.jsx';

export function NotesCard({
  title = 'Notes',
  notes = [],
  maxNotes = 3,
  users = [],
  maxLength = 280,
  onViewAll,
  onAddNote,
  onEditNote,
  onDeleteNote
}) {
  const sorted = React.useMemo(() => {
    if (!notes.some(n => n.date)) return notes;
    return [...notes].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [notes]);

  const shown = maxNotes ? sorted.slice(0, maxNotes) : sorted;
  const [editingId, setEditingId] = React.useState(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontWeight: 700, textTransform: 'uppercase', color: 'var(--slate-600)', fontSize: 'var(--text-base)' }}>{title}</div>
        {onViewAll && (
          <a href="#" onClick={e => { e.preventDefault(); onViewAll(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--sky-500)', textDecoration: 'none' }}
            onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}>
            View All
            <div style={{ width: 14, height: 14, background: 'currentColor', WebkitMask: 'url(https://unpkg.com/lucide-static@latest/icons/arrow-right.svg) no-repeat center/contain', mask: 'url(https://unpkg.com/lucide-static@latest/icons/arrow-right.svg) no-repeat center/contain' }} />
          </a>
        )}
      </div>
      {shown.length === 0 ? (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-tertiary)', textAlign: 'left' }}>
          This record does not have any notes
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', margin: 'var(--space-3) 0' }}>
          {shown.map(n => (
            <Note key={n.id} body={n.body} author={n.author} role={n.role} timestamp={n.timestamp} edited={n.edited} maxChars={90}
              editing={editingId === n.id}
              onEdit={onEditNote ? () => setEditingId(n.id) : undefined}
              onDelete={onDeleteNote ? () => onDeleteNote(n.id) : undefined}
              onSave={text => { onEditNote && onEditNote(n.id, text); setEditingId(null); }}
              onCancelEdit={() => setEditingId(null)} />
          ))}
        </div>
      )}
      <NoteInput users={users} maxLength={maxLength} submitLabel="Post" onSubmit={text => onAddNote && onAddNote(text)} />
    </div>
  );
}
