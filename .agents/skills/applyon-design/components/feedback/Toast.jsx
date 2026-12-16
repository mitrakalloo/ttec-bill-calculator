import React from 'react';
const ToastContext = React.createContext(null);
const POSITION_STYLES = {
  top: { top: 20, left: '50%', transform: 'translateX(-50%)' },
  bottom: { bottom: 20, left: '50%', transform: 'translateX(-50%)' },
  left: { bottom: 20, left: 20 },
  right: { bottom: 20, right: 20 }
};
export function ToastProvider({ children, position = 'bottom' }) {
  const [toasts, setToasts] = React.useState([]);
  const remove = id => setToasts(t => t.filter(x => x.id !== id));
  const dismiss = id => setToasts(t => t.map(x => x.id === id ? { ...x, closing: true } : x));
  const show = React.useCallback((opts) => {
    const id = Math.random().toString(36).slice(2);
    const toast = { id, tone: 'success', duration: 4000, dismissable: true, ...opts };
    setToasts(t => [...t, toast]);
    if (toast.duration) setTimeout(() => dismiss(id), toast.duration);
    return id;
  }, []);
  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      <div style={{ position: 'absolute', ...POSITION_STYLES[position], display: 'flex', flexDirection: 'column', gap: 10, zIndex: 100, fontFamily: 'var(--font-sans)' }}>
        {toasts.map(t => <Toast key={t.id} {...t} closing={t.closing} onDismiss={() => dismiss(t.id)} onExited={() => remove(t.id)} />)}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast() {
  const ctx = React.useContext(ToastContext);
  return ctx || { show: () => {}, dismiss: () => {} };
}
const toneIcon = { success: 'circle-check', error: 'circle-x', warning: 'triangle-alert', info: 'info' };
const toneColor = { success: 'var(--status-success)', error: 'var(--status-danger)', warning: 'var(--status-warning)', info: 'var(--status-info)' };
export function Toast({ message, tone = 'success', semantic = false, dismissable = true, actionLabel, onAction, onDismiss, closing = false, onExited }) {
  return (
    <div onAnimationEnd={() => { if (closing && onExited) onExited(); }} style={{ display: 'flex', alignItems: 'center', gap: 10, background: semantic ? toneColor[tone] : 'var(--navy-900)', color: 'var(--text-on-inverse)', borderRadius: 'var(--radius-md)', padding: '12px 14px', boxShadow: 'var(--shadow-lg)', minWidth: 260, maxWidth: 360, animation: closing ? 'toastOut 200ms var(--ease-standard) forwards' : 'toastIn 200ms var(--ease-standard)' }}>
      <style>{'@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes toastOut{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(8px)}}'}</style>
      <img src={`https://unpkg.com/lucide-static@latest/icons/${toneIcon[tone]}.svg`} style={{ width: 17, height: 17, flexShrink: 0, filter: 'brightness(0) invert(1)', opacity: 0.9 }} alt="" />
      <span style={{ flex: 1, fontWeight: 600 }}>{message}</span>
      {actionLabel && (
        <button type="button" onClick={onAction} style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)', color: 'var(--teal-300)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}>
          {actionLabel}
        </button>
      )}
      {dismissable && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" style={{ width: 20, height: 20, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/x.svg" style={{ width: 13, height: 13, filter: 'brightness(0) invert(1)', opacity: 0.7 }} alt="" />
        </button>
      )}
    </div>
  );
}
