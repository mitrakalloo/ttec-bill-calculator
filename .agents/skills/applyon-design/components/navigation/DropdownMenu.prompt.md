Generic click-triggered menu — wraps any `trigger` element (button, avatar, icon). Items support icons, a right-aligned keyboard shortcut, a `destructive` red treatment, `disabled`, and `{ divider: true }` separators; an optional `header` labels the menu. Set `searchable` to add a filter input at the top of the menu that narrows items by label as you type — use for longer lists.

```jsx
<DropdownMenu trigger={<IconButton icon="more-vertical" variant="ghost" />} align="right"
  header="APP-2148-C"
  items={[
    { icon: 'pencil', label: 'Rename' },
    { icon: 'copy', label: 'Duplicate', shortcut: '⌘D' },
    { divider: true },
    { icon: 'trash-2', label: 'Delete', destructive: true, onClick: handleDelete }
  ]} />
```
