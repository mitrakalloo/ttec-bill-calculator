Bordered `<table>` with optional row-selection checkboxes and sortable column headers. Pass `emptyState` (an `EmptyState` element) to render in place of the table body when `rows` is empty. Pass `frozenFirstColumn` to pin the first data column (and checkbox column, if selectable) while the rest of the table scrolls horizontally — use for wide tables with many columns.

```jsx
<DataTable
  columns={[{key:'name',label:'Applicant',sortable:true},{key:'status',label:'Status',render:r=><Badge tone="warning">{r.status}</Badge>}]}
  rows={applicants} selectable selected={selectedIds} onSelectChange={setSelectedIds}
  emptyState={<EmptyState title="No applicants" />} />
```
