`PromptInput` — auto-growing composer with attachments row, attach button, and send button disabled until there's text.

```jsx
<PromptInput placeholder="Ask about a loan file…" onSubmit={handleSubmit} attachments={['APP-2148-C.pdf']} />
```

Enter submits (Shift+Enter for a newline); Enter is suppressed while an @-mention or #-reference dropdown is open. The '+' button opens a dropdown (Upload Files, Attach Contact, Attach Application). Typing '@' followed by a name filters and shows a contact dropdown inline above the input; typing '#' followed by digits/letters does the same for applications — Tab/Arrow keys move the highlight, Enter or click selects. Picking one removes the "@query"/"#query" text and adds the record as an attachment chip, same as the Attach Contact/Attach Application modal. Those modals also open from the '+' menu for a full search-and-select experience over sample records. Dragging a file over the component shows an animated dashed drop-zone overlay; dropping attaches it as a chip. Attach a ref and call `ref.current.fillPrompt(text)` to pre-populate the input and focus it, or `ref.current.focus()` to just focus.

When empty and idle, pass `cyclePlaceholders` (an array of strings) to type/delete through them one at a time in the placeholder, like a rotating hint — stops the instant the user types.

```jsx
const promptRef = React.useRef(null);
<PromptInput ref={promptRef} cyclePlaceholders={['Ask about a loan file…', 'Draft a member reply…']} />
```

For a picker of ready-made tools, compose `ToolSelector` (pick a tool) with `PromptSession` (fill inputs, run) instead.
