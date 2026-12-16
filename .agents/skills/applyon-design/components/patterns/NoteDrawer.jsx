import React from 'react';
import { Drawer } from '../feedback/Drawer.jsx';
import { Note } from './Note.jsx';
import { NoteInput } from './NoteInput.jsx';
import { Pagination } from '../navigation/Pagination.jsx';

export function NoteDrawer({
  open,
  onClose,
  title = 'Notes',
  position = 'right',
  size = 'medium',
  notes = [],
  pageSize = 10,
  users = [],
  maxLength = 280,
  onAddNote,
  onEditNote,
  onDeleteNote
}) {
  const sorted = React.useMemo(() => {
    if (!notes.some(n => n.date)) return notes;
    return [...notes].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [notes]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const [page, setPage] = React.useState(1);
  React.useEffect(() => { if (page > totalPages) setPage(totalPages); }, [totalPages, page]);

  const start = (page - 1) * pageSize;
  const pageNotes = sorted.slice(start, start + pageSize);
  const [editingId, setEditingId] = React.useState(null);

  return (
    <Drawer open={open} onClose={onClose} title={`${title} (${sorted.length})`} position={position} size={size}
      footer={<NoteInput users={users} maxLength={maxLength} submitLabel="Post" onSubmit={text => { onAddNote && onAddNote(text); setPage(1); }} />}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {pageNotes.length === 0 ? (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>
              No notes yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {pageNotes.map(n => (
                <Note key={n.id} body={n.body} author={n.author} role={n.role} timestamp={n.timestamp} edited={n.edited} maxChars={0}
                  editing={editingId === n.id}
                  onEdit={onEditNote ? () => setEditingId(n.id) : undefined}
                  onDelete={onDeleteNote ? () => onDeleteNote(n.id) : undefined}
                  onSave={text => { onEditNote && onEditNote(n.id, text); setEditingId(null); }}
                  onCancelEdit={() => setEditingId(null)} />
              ))}
            </div>
          )}
        </div>
        {totalPages > 1 && (
          <div style={{ flexShrink: 0, marginTop: 'var(--space-2)' }}>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} totalItems={sorted.length} pageSize={pageSize} />
          </div>
        )}
      </div>
    </Drawer>
  );
}
