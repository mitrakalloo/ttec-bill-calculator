Structured "key findings" card for wrapping up an AI response — a short summary plus a scannable list of takeaways, each with a tone dot (positive/warning/negative/neutral). Drop after `MessageContent` in an assistant `Message`, distinct from the free-form prose answer. For document data extraction, pass `source` (filename + click handler) so users can trace fields back to the attached file; render one card per document when multiple files were submitted.

```jsx
<FindingsSummary
  title="Key findings"
  summary="The account is eligible for the hold exception under policy 4.2."
  items={[
    { label: 'Deposit exceeds $5,000 threshold', tone: 'warning' },
    { label: 'Member has 18-month clean history', detail: 'No prior holds or disputes.', tone: 'positive' },
    { label: 'Exception requires manager sign-off', tone: 'neutral' },
  ]}
/>
```
