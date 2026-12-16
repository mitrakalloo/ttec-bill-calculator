import React from 'react';
export function ConversationEmptyState({ title, subtitle, suggestions = [], onSelectSuggestion, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center', padding: '40px 20px', fontFamily: 'var(--font-sans)', flex: 1 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {title && <span style={{ fontSize: 'var(--text-h1)', color: 'var(--text-primary)' }}>{title}</span>}
        {subtitle && <span style={{ fontSize: 'var(--text-body-lg)', color: 'var(--text-tertiary)' }}>{subtitle}</span>}
      </div>
      {suggestions.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {suggestions.map(s => (
            <button key={s} type="button" onClick={() => onSelectSuggestion && onSelectSuggestion(s)}
              style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body-lg)', color: 'var(--text-primary)', background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-full)', padding: '8px 16px', cursor: 'pointer' }}>
              {s}
            </button>
          ))}
        </div>
      )}
      {children && <div style={{ width: '100%', maxWidth: 560, marginTop: 8 }}>{children}</div>}
    </div>
  );
}
