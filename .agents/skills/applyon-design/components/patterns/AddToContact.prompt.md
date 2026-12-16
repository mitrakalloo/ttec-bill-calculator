`AddToContact` — response action button that opens a modal to search existing contacts or create a new one, then attaches the AI response (or a named artifact) to it.

```jsx
<AddToContact attachment="Deposit slip summary" onAttach={c => save(c)} />
```

The button opens a modal that composes the standalone `ContactSearch` component for lookup — search, badges and row selection all come from that component; **Attach** is disabled until a row is selected. The footer's "Create new contact" link — and `ContactSearch`'s empty-state action when a search returns nothing — switches to **create** mode with name / email / phone fields. "Create & Attach" fires `onCreate` then `onAttach`.

Once attached the trigger is replaced in place by a confirmation pill ("Added to R. Delgado") with an x that fires `onRemove`. Pass `attached` to control that state externally; leave it off and the component manages it itself. `attachment` shows a line in the modal naming what is being filed, so the user knows what they're attaching.

Use next to `ResponseActions` for a single-purpose CRM filing action; for attaching a contact to an outgoing prompt, use `PromptInput`'s built-in Attach Contact picker instead. Need just the lookup UI (no button/modal/attach state)? Use `ContactSearch` directly.
