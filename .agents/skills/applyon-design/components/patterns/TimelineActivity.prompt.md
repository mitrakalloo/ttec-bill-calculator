Vertical activity-feed row: icon dot (with connector line down to the next item), category chip + timestamp on one line, description below, actor name last. Set `isLast` on the final item to drop its connector. Stack rows in `Timeline` for a full feed.

```jsx
<Timeline>
  <TimelineActivity icon="file-plus" category="Upload" description="Added Q3-retention-deck.pdf" user="Priya Shah" timestamp="Aug 13, 2026 · 2:04 PM" />
  <TimelineActivity icon="check" category="Status" description="Marked task complete" user="Priya Shah" timestamp="Aug 13, 2026 · 2:10 PM" isLast />
</Timeline>
```
