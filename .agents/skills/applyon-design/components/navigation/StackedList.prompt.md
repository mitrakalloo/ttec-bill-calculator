Row list of records — title + reference number on top, phone/timestamp/subinfo below, optional tagged badges. Used for calls, files, requests — anything with a record number and status tags.

```jsx
<StackedList items={[{icon:'phone-incoming', title:'R. Delgado', refNumber:'CL-4482', phone:'+1 (415) 555-0142', timestamp:'Today · 2:04pm', badges:[{label:'Loan Request'},{label:'Requires action', tone:'warning'}]}]} />
```

Set `showBadges={false}` to hide tags entirely.

Pass `selectedId`, `getId` (defaults to `item.id`), and `onSelect` to highlight the active row — it gets a checkmark at the right — and handle row clicks.
