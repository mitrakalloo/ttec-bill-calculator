`ButtonGroup` — a segmented row of mutually-exclusive text options, for switching between a small set of views (e.g. a date range).

```jsx
<ButtonGroup options={['Day','Week','Month']} value={range} onChange={setRange} />
```

Single pill-shaped container with hairline dividers between segments; the active segment gets a sunken background. Not for multi-select — use a set of `Button`/`IconButton` toggles for that instead.
