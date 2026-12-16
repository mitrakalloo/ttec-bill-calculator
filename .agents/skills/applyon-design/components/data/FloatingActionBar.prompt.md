A pill-shaped bar that floats above content and appears only once one or more rows/items are selected — pair it with `DataTable`'s `selectable` mode or any multi-select list. Renders `null` when `count` is 0, so mount it unconditionally and just pass the live selection count.

```jsx
<FloatingActionBar
  count={selected.length}
  itemLabel="applicants"
  actions={[
    { label: 'Export', icon: 'download', onClick: exportRows },
    { label: 'Archive', icon: 'archive', onClick: archiveRows },
    { label: 'Delete', icon: 'trash-2', variant: 'danger', onClick: deleteRows }
  ]}
  onClear={() => setSelected([])}
/>
```

Positions itself `absolute` at the bottom-center of the nearest positioned ancestor — the container holding the table/list needs `position: relative` (or similar) so it floats over that content instead of the page. Keep actions to 2-4; use `variant: 'danger'` for destructive ones. The trailing X clears the selection via `onClear`.
