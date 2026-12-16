Navbar bell icon with an unread dot and a dropdown list of notifications (unread ones tinted sky, "Mark all read" when any are unread).

```jsx
<NotificationBell notifications={[
  {id:'1', title:'Document uploaded', description:'R. Delgado added a pay stub to APP-2148-C.', time:'2m ago', icon:'file-up', read:false},
  {id:'2', title:'Compliance review complete', time:'1h ago', icon:'shield-check', read:true}
]} onMarkAllRead={markAllRead} onSelect={openNotification} />
```
