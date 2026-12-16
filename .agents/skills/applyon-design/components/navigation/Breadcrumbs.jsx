import React from 'react';
export function Breadcrumbs({ items = [] }) {
  return (
    <nav style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', flexWrap: 'wrap' }}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {i > 0 && <img src="https://unpkg.com/lucide-static@latest/icons/chevron-right.svg" style={{ width: 13, height: 13, opacity: 0.5, flexShrink: 0 }} alt="" />}
            {last ? (
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.label}</span>
            ) : (
              <a href={item.href || '#'} onClick={item.onClick ? e => { e.preventDefault(); item.onClick(); } : undefined}
                style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
                onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                {item.label}
              </a>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
