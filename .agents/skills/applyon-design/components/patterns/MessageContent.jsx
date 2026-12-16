import React from 'react';
function renderInline(text, keyPrefix) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(s => s !== '');
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={`${keyPrefix}-${i}`} style={{ fontFamily: 'var(--font-mono)', background: 'var(--bg-surface-sunken)', padding: '1px 5px', borderRadius: 'var(--radius-sm)', fontSize: '0.92em' }}>{part.slice(1, -1)}</code>;
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
  });
}
export function MessageContent({ text = '' }) {
  const blocks = text.split(/```([\s\S]*?)```/g);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)', lineHeight: 1.6 }}>
      {blocks.map((block, bi) => {
        if (bi % 2 === 1) {
          return (
            <pre key={bi} style={{ margin: 0, background: 'var(--navy-900)', color: 'var(--text-on-inverse)', borderRadius: 'var(--radius-md)', padding: '12px 14px', overflowX: 'auto', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-body-lg)', lineHeight: 1.6 }}>
              <code>{block.replace(/^\w*\n/, '')}</code>
            </pre>
          );
        }
        return block.split('\n\n').filter(Boolean).map((para, pi) => (
          <p key={`${bi}-${pi}`} style={{ margin: 0 }}>{renderInline(para, `${bi}-${pi}`)}</p>
        ));
      })}
    </div>
  );
}
