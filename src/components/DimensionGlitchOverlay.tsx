import { useEffect, useState } from 'react';

/**
 * Brief Spider-Verse dimensional glitch horizontal slice flash.
 * Trigger with the `G` key (outside inputs) or `window.dispatchEvent(new CustomEvent('sohan:dimension-glitch'))`.
 */
export function DimensionGlitchOverlay() {
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let timer = 0;
    const trigger = () => {
      setBurstKey((k) => k + 1);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setBurstKey(0), 460);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        trigger();
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('sohan:dimension-glitch', trigger);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('sohan:dimension-glitch', trigger);
    };
  }, []);

  if (burstKey === 0) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="dimension-glitch-layer pointer-events-none fixed inset-0 z-[9980] overflow-hidden"
    >
      {/* Offset comic slice bands */}
      <div
        className="glitch-slice-1 absolute inset-x-0 top-[14%] h-[11%]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--btn-primary) 32%, transparent) 22%, transparent 64%, color-mix(in srgb, var(--accent-link) 28%, transparent) 100%)',
        }}
      />
      <div
        className="glitch-slice-2 absolute inset-x-0 top-[46%] h-[8%]"
        style={{
          background:
            'repeating-linear-gradient(90deg, color-mix(in srgb, var(--text-main) 18%, transparent) 0 18px, transparent 18px 34px)',
        }}
      />
      <div
        className="glitch-slice-3 absolute inset-x-0 top-[76%] h-[9%]"
        style={{
          background:
            'linear-gradient(270deg, transparent 0%, color-mix(in srgb, var(--btn-primary) 26%, transparent) 30%, color-mix(in srgb, var(--accent-link) 20%, transparent) 78%, transparent 100%)',
        }}
      />
      {/* Diagonal halftone flash */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--accent-link) 1.6px, transparent 2px)',
          backgroundSize: '12px 12px',
        }}
      />
      {/* Tiny corner dimension readout flash */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 rounded-md border border-[var(--accent-link)] bg-[var(--bg-page)]/90 px-3 py-1 font-mono text-[11px] tracking-[0.18em] text-[var(--accent-link)] uppercase shadow-lg">
        EARTH-616 → SYNC
      </div>
    </div>
  );
}
