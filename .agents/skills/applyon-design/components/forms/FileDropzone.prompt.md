Drag-and-drop file zone with a click-to-browse fallback and a running list of added files, each removable. For attaching files inline to a chat prompt, use `PromptInput`'s built-in attachments instead — this is for standalone upload steps (document intake forms, onboarding).

```jsx
<FileDropzone label="Supporting Documents" hint="Drag and drop PDFs, or click to browse" accept=".pdf" onChange={setFiles} />
```
