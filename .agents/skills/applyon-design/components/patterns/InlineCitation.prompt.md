Inline citation marker for AI-generated text sourced from a knowledge base — drop it mid-sentence, right after the claim it supports. Click opens a popover listing every source document behind that claim (title, publish date, topic tags); click again or click outside to close.

Use `variant="label"` (default) for a title pill (`Funds Availability Policy + 1`) when the citation stands alone in flowing text. Use `variant="number"` for a compact superscript chip (`[1]`-style) when citing densely, e.g. one per sentence — set `index` to the number shown.

```jsx
<p>Deposits are generally available on the next business day, but exceptions apply for large or suspicious deposits.
  <InlineCitation citations={[
    { title: 'Funds Availability Policy', publishedDate: 'Jan 2025', topics: ['Deposits', 'Compliance'] },
    { title: 'Reg CC Overview', publishedDate: 'Aug 2024', topics: ['Regulatory'] },
  ]} />
</p>
```

Never wrap block content — `citations` is required and each entry needs a `title`; `publishedDate`/`topics` are optional but recommended so the reader can judge recency and scope without opening the document.
