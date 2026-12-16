import React from 'react';
export function Message({ role = 'assistant', avatar, children }) {
  if (role === 'user') {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ background: '#FFFFFF', color: 'var(--text-primary)', borderRadius: 'var(--radius-lg)', padding: '10px 16px', fontSize: 'var(--text-body-lg)', lineHeight: 1.6, maxWidth: '85%', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontFamily: 'var(--font-sans)' }}>
      {avatar}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
}
