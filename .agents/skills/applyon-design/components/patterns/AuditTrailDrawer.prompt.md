Change history for a single record in a `Drawer`: search, a user filter, and a date-range picker above a connected `Timeline` of `TimelineActivity` rows (actor as the bold label, description, timestamp), paginated once the filtered list exceeds `pageSize`, with an optional "Export CSV" drawer action.

```jsx
<AuditTrailDrawer open={open} onClose={() => setOpen(false)} record="Loan #48213" onExport={handleExport}
  entries={[
    { id: 'a1', timestamp: 'Aug 20, 2026 · 4:12 PM', date: '2026-08-20T16:12:00', actor: 'Priya Shah', role: 'Compliance Officer', description: 'Approved wire transfer for $42,500.00' },
    { id: 'a2', timestamp: 'Aug 20, 2026 · 2:40 PM', date: '2026-08-20T14:40:00', actor: 'Marcus Webb', role: 'Underwriter', description: 'Updated borrower income from $68,000 to $71,500' }
  ]} />
```
