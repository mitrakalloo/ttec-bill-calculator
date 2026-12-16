`FilePreviewModal` — modal whose title is the document name, whose body is an embedded preview of the file. The header keeps its own x dismiss; there is no Close CTA in the footer.

```jsx
<FilePreviewModal open={open} title="Deposit slip — March 14.pdf" meta="PDF · 240 KB"
  src="/uploads/deposit-slip.pdf" onClose={() => setOpen(false)} />
```

`src` drives the embed: image extensions render as an `<img>`, everything else as an `<iframe>`; `kind` overrides the sniffing. Pass `children` instead of `src` to embed arbitrary preview markup. With neither, the body falls back to a "Preview unavailable" state. `meta` is a small line under the title for size/type/date.

`actions` renders footer buttons such as Download or Open in new tab; with no actions the footer is empty. The header keeps its own x dismiss.

The dialog is `width` × `height` (720 × 640 by default), capped to the overlay; the preview body takes the remaining space and scrolls. Escape closes it while open.

The overlay is `position: absolute`, so the parent needs `position: relative` — same convention as `Modal`. Use `Modal` for confirmations and short prose; use this when the payload is a file.
