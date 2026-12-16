Labeled text input with focus/error states, for forms across marketing and product surfaces.

```jsx
<Input label="Work email" placeholder="you@creditunion.org" />
```

Pass `error` for a validation message + red border. `disabled` shows a sunken fill. Pass `required` to mark the label with the standard red asterisk — never hand-write a `*` in the `label` string; that skips the shared styling and the adherence lint can't catch it. Same `required` prop exists on `Select` and `Textarea`.
