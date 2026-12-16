Transient bottom-right confirmations. Wrap the app once in `ToastProvider`, then call `useToast().show(...)` from anywhere to queue one — it auto-dismisses (`duration`, default 4s) and stacks with any others showing.

```jsx
<ToastProvider>
  <App />
</ToastProvider>
// inside App:
const { show } = useToast();
show({ message: 'Contact saved', tone: 'success' });
show({ message: 'Could not send — try again', tone: 'error', actionLabel: 'Retry', onAction: retry });
```
