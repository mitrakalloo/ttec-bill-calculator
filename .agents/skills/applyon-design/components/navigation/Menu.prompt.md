Compact list/bar menu with active state, icons, badges, dividers, and collapsible sub-items — vertical (dropdown/panel, sub-items expand inline) or horizontal (toolbar, sub-items open in a dropdown below the parent).

```jsx
<Menu orientation="vertical" activeId="kyc" items={[
  {id:'calls', icon:'phone', label:'Calls', badge:3},
  {id:'compliance', icon:'shield', label:'Compliance', children:[
    {id:'kyc', icon:'shield-check', label:'KYC'}
  ]},
  {divider:true},
  {id:'settings', icon:'settings', label:'Settings'}
]} />
```
