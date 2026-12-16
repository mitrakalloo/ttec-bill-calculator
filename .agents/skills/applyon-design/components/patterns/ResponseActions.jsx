import React from 'react';
import { MessageActions } from './MessageActions.jsx';
export function ResponseActions({ actions = [], onFeedback, onRedo, onCopy, text = '' }) {
  const messageActions = onCopy || onFeedback || onRedo
    ? ['copy', 'like', 'dislike', 'retry'].filter(a =>
        (a === 'copy' && onCopy) || (a === 'like' && onFeedback) || (a === 'dislike' && onFeedback) || (a === 'retry' && onRedo))
    : [];
  if (actions.length === 0 && messageActions.length === 0) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
      {actions.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {actions.map(a => (
            <button key={a.label} type="button" onClick={a.onClick}
              style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-body)', padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer',
                border: a.variant === 'primary' ? 'none' : '1px solid var(--border-strong)',
                background: a.variant === 'primary' ? 'var(--bg-accent)' : 'transparent',
                color: a.variant === 'primary' ? 'var(--text-on-accent)' : 'var(--text-primary)' }}>
              {a.label}
            </button>
          ))}
        </div>
      )}
      {messageActions.length > 0 && (
        <MessageActions actions={messageActions} text={text}
          onAction={key => { if (key === 'copy') onCopy && onCopy(); else if (key === 'like') onFeedback && onFeedback('up'); else if (key === 'dislike') onFeedback && onFeedback('down'); else if (key === 'retry') onRedo && onRedo(); }} />
      )}
    </div>
  );
}
