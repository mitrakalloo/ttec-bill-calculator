import React from 'react';
const GAP = 8;
const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
function getScrollParent(el) {
  let node = el && el.parentElement;
  while (node && node !== document.body) {
    const cs = getComputedStyle(node);
    if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) return node;
    node = node.parentElement;
  }
  return null;
}
function getBoundary(triggerEl) {
  const vp = { top: 8, left: 8, right: window.innerWidth - 8, bottom: window.innerHeight - 8 };
  const scrollParent = getScrollParent(triggerEl);
  if (!scrollParent) return vp;
  const r = scrollParent.getBoundingClientRect();
  return { top: Math.max(vp.top, r.top), left: Math.max(vp.left, r.left), right: Math.min(vp.right, r.right), bottom: Math.min(vp.bottom, r.bottom) };
}
function computePosition(preferred, triggerRect, tipRect, boundary) {
  const fits = (side) => {
    if (side === 'top') return triggerRect.top - tipRect.height - GAP >= boundary.top;
    if (side === 'bottom') return triggerRect.bottom + tipRect.height + GAP <= boundary.bottom;
    if (side === 'left') return triggerRect.left - tipRect.width - GAP >= boundary.left;
    return triggerRect.right + tipRect.width + GAP <= boundary.right;
  };
  let side = preferred;
  if (!fits(side) && fits(OPPOSITE[side])) side = OPPOSITE[side];
  let top, left;
  if (side === 'top' || side === 'bottom') {
    top = side === 'top' ? triggerRect.top - tipRect.height - GAP : triggerRect.bottom + GAP;
    left = triggerRect.left + triggerRect.width / 2 - tipRect.width / 2;
    const maxLeft = Math.max(boundary.left, boundary.right - tipRect.width);
    left = Math.min(Math.max(left, boundary.left), maxLeft);
  } else {
    left = side === 'left' ? triggerRect.left - tipRect.width - GAP : triggerRect.right + GAP;
    top = triggerRect.top + triggerRect.height / 2 - tipRect.height / 2;
    const maxTop = Math.max(boundary.top, boundary.bottom - tipRect.height);
    top = Math.min(Math.max(top, boundary.top), maxTop);
  }
  return { side, top, left };
}
export function Tooltip({ label, children, position = 'top', theme = 'light', maxWidth = 260, interactive = false }) {
  const [show, setShow] = React.useState(false);
  const [coords, setCoords] = React.useState(null);
  const isDark = theme === 'dark';
  const timeoutRef = React.useRef();
  const triggerRef = React.useRef(null);
  const tipRef = React.useRef(null);
  const clearTimer = () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  const openNow = () => { clearTimer(); setShow(true); };
  const closeSoon = () => { clearTimer(); timeoutRef.current = setTimeout(() => setShow(false), 150); };
  const closeNow = () => { clearTimer(); setShow(false); };
  const triggerHandlers = interactive ? { onMouseEnter: openNow, onMouseLeave: closeSoon } : { onMouseEnter: openNow, onMouseLeave: closeNow };
  const recompute = React.useCallback(() => {
    const trigger = triggerRef.current;
    const tip = tipRef.current;
    if (!trigger || !tip) return;
    const boundary = getBoundary(trigger);
    setCoords(computePosition(position, trigger.getBoundingClientRect(), tip.getBoundingClientRect(), boundary));
  }, [position]);
  React.useLayoutEffect(() => {
    if (!show) { setCoords(null); return; }
    recompute();
  }, [show, recompute]);
  React.useEffect(() => {
    if (!show) return;
    const onChange = () => recompute();
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    return () => { window.removeEventListener('resize', onChange); window.removeEventListener('scroll', onChange, true); };
  }, [show, recompute]);
  return (
    <span ref={triggerRef} style={{ position: 'relative', display: 'inline-block' }} {...triggerHandlers}>
      {children}
      {show && (
        <span ref={tipRef} style={{ position: 'fixed', top: coords ? coords.top : 0, left: coords ? coords.left : 0, visibility: coords ? 'visible' : 'hidden', background: isDark ? 'var(--navy-900)' : 'var(--bg-surface)', color: isDark ? 'var(--text-on-inverse)' : 'var(--text-primary)', border: isDark ? 'none' : '1px solid var(--border-default)', fontFamily: 'var(--font-sans)', padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--radius-sm)', width: 'max-content', maxWidth, whiteSpace: 'normal', boxShadow: 'var(--shadow-md)', zIndex: 10, pointerEvents: interactive ? 'auto' : 'none' }}
          {...(interactive ? { onMouseEnter: openNow, onMouseLeave: closeSoon } : {})}>
          {label}
        </span>
      )}
    </span>
  );
}
