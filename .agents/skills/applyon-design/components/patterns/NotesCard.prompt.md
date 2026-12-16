Notes panel content — an uppercase title with a right-aligned "View All" link, the most recent notes below (each a `Note`), and a `NoteInput` composer pinned to the bottom. Unstyled itself (no card chrome); drop it inside a `Card` for a sidebar or detail-pane panel.

```jsx
<Card>
  <NotesCard title="Notes" maxNotes={4} onViewAll={() => setDrawerOpen(true)}
    notes={[
      { id: 'n1', body: 'Client wants the Q3 deck trimmed to 10 slides.', author: 'Priya Shah', role: 'Account Lead', timestamp: 'Aug 20, 2026 · 4:12 PM', date: '2026-08-20T16:12:00' }
    ]}
    onAddNote={text => addNote(text)} onEditNote={(id, text) => editNote(id, text)} onDeleteNote={id => deleteNote(id)} />
</Card>
```

Use `NoteDrawer` instead when the full note history needs its own paginated overlay; `NotesCard` is the always-visible summary that links out to it via `onViewAll`.
