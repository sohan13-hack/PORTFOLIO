import { useEffect, useRef, useState } from 'react';

/**
 * Subtle viewport-edge Spider-Sense impulse zigzags that flash briefly
 * when the visitor whips their cursor fast across the page or triggers
 * the `sohan:spider-sense` event.
 */
export function SpiderSenseBorder() {
  const [pulseKey, setPulseKey] = useState(0);
  const lastTriggerRef = useRef(0);
  const lastPosRef = useRef<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced) return;

    const trigger = () => {
      const now = performance.now();
      // Cooldown keeps effect classy and never annoying
      if (now - lastTriggerRef.current < 2400) return;
      lastTriggerRef.current = now;
      setPulseKey((k) => k + 1);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (coarse) return;
      const now = performance.now();
      const prev = lastPosRef.current;
      if (prev) {
        const dt = Math.max(8, now - prev.t);
        const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / dt;
        // Only trigger on genuine rapid flicks (px/ms)
        if (speed > 4.2) {
          trigger();
        }
      }
      lastPosRef.current = { x: e.clientX, y: e.clientY, t: now };
    };

    const handleCustom = () => {
      lastTriggerRef.current = 0;
      trigger();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('sohan:spider-sense', handleCustom);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('sohan:spider-sense', handleCustom);
    };
  }, []);

  if (pulseKey === 0) return null;

  return (
    <div
      key={pulseKey}
      aria-hidden="true"
      className="spider-sense-edge pointer-events-none fixed inset-0 z-[52] overflow-hidden"
    >
      {/* Top-left corner sense rays */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        className="absolute top-14 left-2 h-24 w-36 text-[var(--accent-link)] opacity-80 sm:left-5"
      >
        <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 18 L34 32 L24 44 L52 60" />
          <path d="M52 10 L66 34 L54 44 L72 72" />
          <path d="M6 60 L28 70 L20 82 L46 98" />
        </g>
      </svg>

      {/* Top-right corner sense rays */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        className="absolute top-14 right-2 h-24 w-36 text-[var(--accent-link)] opacity-80 sm:right-5"
      >
        <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M170 18 L146 32 L156 44 L128 60" />
          <path d="M128 10 L114 34 L126 44 L108 72" />
          <path d="M174 60 L152 70 L160 82 L134 98" />
        </g>
      </svg>

      {/* Razor-thin crimson vignette pulse */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow:
            'inset 0 0 70px -18px color-mix(in srgb, var(--btn-primary) 55%, transparent)',
        }}
      />
    </div>
  );
}
