# Banner

Full-width inline message for page- or section-level status: heading, optional description, optional leading icon, and one or more CTAs.

- `tone` drives semantic color: `neutral`, `info`, `success`, `warning`, `danger`. Background/border/icon color derive from the tone; text stays on the standard primary/secondary palette for readability.
- `icon` defaults to a tone-appropriate glyph; pass a lucide icon name to override, or `false` to hide it.
- `actions` is an ordered list of `{ label, onClick, variant }`. First action defaults to `primary`, the rest to `outline` unless specified.
- `dismissable` + `onDismiss` render a close button; omit both for a persistent banner.

Use for system-wide notices (maintenance, incidents), section-level guidance, or contextual callouts above content — not for transient confirmations (use Toast).
