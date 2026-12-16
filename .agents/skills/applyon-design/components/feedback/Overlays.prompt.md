Modal is a fuller centered modal with a header (title + optional dismiss ×), body, and a footer action row (0, 1, or multiple buttons) — navy scrim, no blur. ConfirmDialog is a Modal preset for destructive confirmations.

```jsx
<Modal open={open} title="Confirm sign-off" onClose={close} showDismiss
  actions={[{label:'Cancel', onClick:close},{label:'Confirm', variant:'primary', onClick:confirm}]}>
  ...
</Modal>
```
