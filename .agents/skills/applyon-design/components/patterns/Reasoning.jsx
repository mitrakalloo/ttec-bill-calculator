import React from 'react';
const KEYFRAMES = '@keyframes rsnPulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes rsnShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}@keyframes rsnFadeIn{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}';
function ShimmerLine({ width }) {
  return (
    <div style={{ width, height: 10, borderRadius: 'var(--radius-sm)', background: 'var(--slate-100)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)', animation: 'rsnShimmer 1.4s ease-in-out infinite' }} />
    </div>
  );
}
export function Reasoning({ label = 'Reasoning', text = '', isStreaming = false, durationSeconds = 8 }) {
  const [expanded, setExpanded] = React.useState(isStreaming);
  const prevStreaming = React.useRef(isStreaming);
  React.useEffect(() => {
    if (prevStreaming.current !== isStreaming) {
      setExpanded(isStreaming);
      prevStreaming.current = isStreaming;
    }
  }, [isStreaming]);
  const lines = text ? text.split('\n').filter(Boolean) : [];
  return (
    <div style={{ fontFamily: 'var(--font-sans)', maxWidth: 480 }}>
      <style>{KEYFRAMES}</style>
      <button onClick={() => setExpanded(e => !e)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit' }}>
        <span style={{ width: 20, height: 20, borderRadius: 'var(--radius-sm)', background: 'var(--sky-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, animation: isStreaming ? 'rsnPulse 1.6s ease-in-out infinite' : 'none' }}>
          <img src="https://unpkg.com/lucide-static@latest/icons/brain.svg" style={{ width: 12, height: 12, filter: 'invert(40%) sepia(95%) saturate(1000%) hue-rotate(175deg) brightness(90%) contrast(101%)' }} alt="" />
        </span>
        <span style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)' }}>
          {isStreaming ? label : `Thought for ${durationSeconds}s`}
        </span>
        <img src="https://unpkg.com/lucide-static@latest/icons/chevron-down.svg" style={{ width: 12, height: 12, opacity: 0.5, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} alt="" />
      </button>
      {expanded && (
        <div style={{ marginTop: 10, marginLeft: 28, paddingLeft: 12, borderLeft: '2px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: 8, animation: 'rsnFadeIn 0.15s ease-out' }}>
          {lines.length > 0 ? lines.map((line, i) => (
            <div key={i} style={{ fontSize: 'var(--text-base)', lineHeight: 1.5, color: 'var(--text-tertiary)' }}>{line}</div>
          )) : (
            <React.Fragment>
              <ShimmerLine width="88%" />
              <ShimmerLine width="72%" />
              <ShimmerLine width="50%" />
            </React.Fragment>
          )}
        </div>
      )}
    </div>
  );
}
