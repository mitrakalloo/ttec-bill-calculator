Free-text note card: body copy (truncated to `maxChars` characters with an ellipsis, default 90), then a hairline divider, then author + role on one line and a preformatted timestamp on the next. No avatar, no actions — pair with `MessageAvatar`/`Button` above or below it if needed. Set `edited` to append "(Edited)" after the timestamp. Set `editing` to swap the body for an inline textarea with Save/Cancel actions (`onSave`/`onCancelEdit`).

```jsx
<Note body="Client wants the Q3 deck trimmed to 10 slides, lead with the retention numbers." author="Priya Shah" role="Account Lead" timestamp="Aug 13, 2026 · 2:04 PM" />
```
