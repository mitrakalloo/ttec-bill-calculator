`ContactSearch` — search field over a contact list, with results shown in a dropdown beneath it.

```jsx
<ContactSearch contacts={contacts} onSelect={c => setContact(c)}
  emptyAction={{ label: 'Create new contact', onClick: q => openCreate(q) }} />
```

Each result row's description defaults to member number – email (falling back to `meta`); set `descriptionField` to `"meta"`, `"email"`, or `"number"` to show that field instead.

The field filters on name, meta, email and member number; placeholder defaults to "Search by name, email address or number". The dropdown opens on focus/typing and closes on selection or an outside click. Each result shows the contact's name as heading and "member/customer number – email address" as the subheading (falls back to `meta` if neither is set). Rows are click- or keyboard-selectable (Enter/Space) and show a check when active — pass `selectedId` to control selection, or let the component hold it.

**Badges.** Any contact with a `badge` string (e.g. `"Suggested"`) renders a `Badge` beside its name. `showBadges` toggles them off entirely; while visible, `badgesFirst` (default) sorts badged contacts to the top of the results. `badgeTone` sets the default tone; a per-contact `badgeTone` overrides it.

`emptyAction` adds a "Create Contact" button to the no-results state in the dropdown, and receives the current query — use it to open a create-contact flow. It also appears as a persistent "Create new contact" row beneath any matches whenever the query is non-empty, so a search like "John" that only turns up John Doe still lets the user create the John Smith they actually mean, without clearing the search first. `newLabel(query)` overrides that row's text.

`displayMode="inline"` renders results as a static list under the field instead of a floating overlay — always visible, taking up layout space; use for a dedicated lookup panel rather than a search-as-overlay pattern. Default is `"dropdown"`.

This is the picker inside `AddToContact`; use it standalone when a contact needs choosing outside that flow.
