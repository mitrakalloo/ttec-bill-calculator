import React from 'react';
import { TaskGrid } from './TaskCard';
function toolGroups(items) {
  const groups = [];
  let current = null;
  items.forEach(s => {
    const heading = s.group || null;
    if (!current || current.heading !== heading) { current = { heading, items: [] }; groups.push(current); }
    current.items.push(s);
  });
  return groups;
}
export function ToolSelector({ items, onSelect }) {
  const groups = toolGroups(items);
  const grouped = groups.length > 1 || groups[0].heading;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, fontFamily: 'var(--font-sans)' }}>
      {groups.map((g, gi) => (
        <div key={g.heading || gi} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {grouped && g.heading && <div style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: 0.4, padding: '0 2px' }}>{g.heading}</div>}
          <TaskGrid items={g.items} onSelect={onSelect} />
        </div>
      ))}
    </div>
  );
}
