`NoteInput` — a compact, single-line-by-default note composer: type `@` to mention a teammate from the `users` roster (arrow keys + Enter to pick, matched mentions highlight inline), with a circular add CTA inline in the field and a small character counter at the bottom-left.

```jsx
<NoteInput authorName="Priya Shah" placeholder="Add a note, use @ to mention someone…"
  users={[{ id: 'u1', name: 'R. Delgado', role: 'Loan Officer' }]}
  maxLength={280} onSubmit={text => addNote(text)} />
```

The counter turns amber past 90% of `maxLength` and red at the limit (which is hard-enforced via the underlying `maxLength` attribute). Only mentions that resolve to a name in `users` get the highlighted treatment — an unrecognized `@word` stays plain text.

Use for inline note/comment composers on records (loan files, applications, tasks). For an open-ended AI prompt with file/contact/application attachments, use `PromptInput` instead.

Set `editing` to true to edit an existing note in place: pass its current text as `defaultValue`, and the circular add CTA is replaced with Cancel/Save buttons (`onCancel` / `onSave`).
