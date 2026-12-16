Underline-style tabs. Basis for the persona-switcher pattern (see PersonaTabs). Optional `icon` (lucide icon name) and `badge` (count/label) per tab, shown when `showIcons`/`showBadges` are enabled.

```jsx
<Tabs tabs={[{label:'Overview', icon:'layout-dashboard', badge:3, content:<p>...</p>}, {label:'Pricing', content:<p>...</p>}]} showIcons showBadges />
```
