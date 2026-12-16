Navbar search field — opens on click or ⌘K / Ctrl+K into a contact lookup, built on `ContactSearch`.

```jsx
<NavSearch onOpen={() => trackSearchOpened()} onSelect={c => openContact(c)} />
```
