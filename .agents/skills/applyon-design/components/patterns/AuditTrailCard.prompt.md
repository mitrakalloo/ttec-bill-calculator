A compact `Card` summary of recent record activity: uppercase "Audit Trail" title with a right-aligned "View All" link (arrow-right icon), and the most recent `TimelineActivity` rows below, capped to `maxItems`. Pair with `AuditTrailDrawer` — `onViewAll` opens the drawer for full history.

```jsx
const [drawerOpen, setDrawerOpen] = React.useState(false);
<Card>
  <AuditTrailCard entries={entries} maxItems={4} onViewAll={() => setDrawerOpen(true)} />
</Card>
<AuditTrailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} record="Loan #48213" entries={entries} />
```
