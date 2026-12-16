import React from 'react';
import { EmptyState } from '../data/EmptyState.jsx';

function useIsMobile(ref, breakpoint = 640) {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver(entries => setIsMobile(entries[0].contentRect.width < breakpoint));
    ro.observe(el);
    return () => ro.disconnect();
  }, [breakpoint]);
  return isMobile;
}

export function MasterDetail({ items = [], getId = item => item.id, ListComponent, DetailComponent, sortBy, sortDirection = 'asc', listWidth = 340, emptyTitle = 'No selection', emptyDescription = 'Select an item from the list to see its details.', selectedId: controlledId, onSelectedIdChange, mobileBreakpoint = 640 }) {
  const rootRef = React.useRef(null);
  const isMobile = useIsMobile(rootRef, mobileBreakpoint);
  const [internalId, setInternalId] = React.useState(null);
  const selectedId = controlledId !== undefined ? controlledId : internalId;
  const setSelectedId = onSelectedIdChange || setInternalId;

  const sortedItems = React.useMemo(() => {
    if (!sortBy) return items;
    const cmp = typeof sortBy === 'function' ? sortBy : (a, b) => {
      const av = a[sortBy], bv = b[sortBy];
      return av > bv ? 1 : av < bv ? -1 : 0;
    };
    const sorted = [...items].sort(cmp);
    return sortDirection === 'desc' ? sorted.reverse() : sorted;
  }, [items, sortBy, sortDirection]);

  const selectedItem = sortedItems.find(item => getId(item) === selectedId) || null;

  if (isMobile) {
    return (
      <div ref={rootRef} style={{ height: '100%', minHeight: 0, fontFamily: 'var(--font-sans)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', width: '100%', background: 'var(--bg-surface)', display: 'flex', flexDirection: 'column' }}>
        {!selectedItem ? (
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <ListComponent items={sortedItems} selectedId={selectedId} onSelect={item => setSelectedId(getId(item))} bare />
          </div>
        ) : (
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <button onClick={() => setSelectedId(null)} style={{
              display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, padding: '0 16px', flexShrink: 0,
              background: 'var(--bg-surface-sunken)', border: 'none', borderBottom: '1px solid var(--border-default)',
              color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, cursor: 'pointer', textAlign: 'left'
            }}>
              ← Back
            </button>
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
              <DetailComponent item={selectedItem} />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} style={{ display: 'flex', height: '100%', minHeight: 0, fontFamily: 'var(--font-sans)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', width: '100%', background: 'var(--bg-surface)' }}>
      <div style={{ width: listWidth, flexShrink: 0, borderRight: '1px solid var(--border-default)', overflowY: 'auto' }}>
        <ListComponent items={sortedItems} selectedId={selectedId} onSelect={item => setSelectedId(getId(item))} bare />
      </div>
      <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', display: 'flex' }}>
        {selectedItem
          ? <div style={{ width: '100%' }}><DetailComponent item={selectedItem} /></div>
          : <div style={{ margin: 'auto', display: 'flex' }}><EmptyState title={emptyTitle} description={emptyDescription} /></div>}
      </div>
    </div>
  );
}
