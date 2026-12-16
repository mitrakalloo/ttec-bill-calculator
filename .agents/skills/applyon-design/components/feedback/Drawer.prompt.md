`Drawer` — a side panel that slides in from the edge of the screen, for detail views, filters, or forms that need more room than a Modal without leaving the current context. Navy scrim, no blur, same convention as `Modal`.

```jsx
<Drawer open={open} title="Loan details" position="right" size="medium" onClose={close}
  actions={[{label:'Cancel', onClick:close},{label:'Save', variant:'primary', onClick:save}]}>
  ...
</Drawer>
```

`position` — `left` or `right` (default `right`), which edge it slides in from. `size` — `narrow` (320px), `medium` (480px, default), or `wide` (640px). `showDismiss` toggles the header's × (default true). `actions` renders footer buttons; omit for no footer.

Full viewport height, fixed width, scrolling body. The overlay is `position: absolute`, so the parent needs `position: relative` — same convention as `Modal`. Use `Modal` for confirmations and short prose; use `Drawer` when the content is longer, needs more width, or benefits from staying anchored to an edge (e.g. record detail, filter panel, multi-field form).
