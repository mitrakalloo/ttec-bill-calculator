import React from 'react';
function Shimmer({ style }) {
  return <div style={{ background: 'var(--slate-100)', borderRadius: 'var(--radius-sm)', position: 'relative', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)', animation: 'skeletonShimmer 1.4s ease-in-out infinite' }} />
  </div>;
}
export function SkeletonCard() {
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'var(--font-sans)' }}>
      <style>{'@keyframes skeletonShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}'}</style>
      <Shimmer style={{ width: '50%', height: 16 }} />
      <Shimmer style={{ width: '90%', height: 12 }} />
      <Shimmer style={{ width: '75%', height: 12 }} />
    </div>
  );
}
export function SkeletonTable({ rows = 4, columns = 3 }) {
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', fontFamily: 'var(--font-sans)' }}>
      <style>{'@keyframes skeletonShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}'}</style>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: 16, padding: '14px 16px', borderTop: r === 0 ? 'none' : '1px solid var(--border-default)' }}>
          {Array.from({ length: columns }).map((__, c) => (
            <Shimmer key={c} style={{ height: 14, flex: c === 0 ? 2 : 1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}
export const Skeleton = { SkeletonCard, SkeletonTable };
