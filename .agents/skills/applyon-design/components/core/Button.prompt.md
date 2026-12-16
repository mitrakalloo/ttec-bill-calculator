Primary action button, used for CTAs and form submits; use `secondary`/`outline`/`ghost` for lower-emphasis actions.

Labels: use title case for text labels (e.g. Run Task or Save to Contact). Lead with a clear action verb that tells the user what happens when they click and use concise phrases that clearly describe the immediate outcome.

```jsx
<Button variant="primary" size="md" onClick={submit}>Request a Demo</Button>
```

Variants: `primary` (sky fill — CTAs only), `secondary` (navy fill — for use on light surfaces where sky would compete), `outline` (hairline border), `ghost` (no border, text-only hover fill). Sizes: `sm`, `md`, `lg`. Supports `disabled`. Add a leading/trailing icon by passing a `<span>` with an icon + label as `children`.

Default should use `md` size.

This file also exports:

- `IconButton` — circular icon-only button (same variants/sizes).
- `DropdownButton` — a Button that opens a menu below it on click.

```jsx
<IconButton icon="settings" variant="outline" label="Settings" />
<DropdownButton label="Export" items={[{label:'CSV'},{label:'PDF'}]} />
```

For a segmented row of mutually-exclusive options, see `ButtonGroup`.
