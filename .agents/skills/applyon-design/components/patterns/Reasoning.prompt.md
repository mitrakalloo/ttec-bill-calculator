Collapsible trace of the AI's reasoning, shown ahead of the final response. Auto-expands while the turn is streaming (`isStreaming`) so the user can watch it think, then auto-collapses to a "Thought for Ns" summary once the turn completes. Users can still click to expand/collapse manually at any time.

```jsx
<Reasoning isStreaming={true} label="Reasoning" />

<Reasoning isStreaming={false} durationSeconds={12} text={
  'Checking the Funds Availability Policy for same-day deposits.\nCross-referencing account tier against §2.3 hold limits.\nDrafting a plain-language explanation of the hold.'
} />
```
