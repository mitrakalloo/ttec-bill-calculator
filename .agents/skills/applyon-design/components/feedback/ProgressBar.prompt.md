Linear fill bar with an optional label and percentage — for a single ongoing operation (import job, sync status, upload) rather than a multi-step process (use `StepProgress` for that).

```jsx
<ProgressBar label="Importing member records" value={640} total={1000} />
<ProgressBar label="Sync failed" value={100} total={100} status="error" />
```
