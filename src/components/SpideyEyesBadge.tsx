import { useEffect, useRef, useState } from 'react';

/**
 * Expressive geometric Spider-Man lens eyes that track the cursor,
 * blink naturally, squint on hover/click, and widen briefly on Spider-Sense.
 */
export function SpideyEyesBadge({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLButtonElement | null>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [squinting, setSquinting] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const mag = Math.min(3.5, dist / 95);
      setLook({ x: (dx / dist) * mag, y: (dy / dist) * mag });
    };

    let wideTimeout = 0;
    const handleSense = () => {
      setWide(true);
      window.clearTimeout(wideTimeout);
      wideTimeout = window.setTimeout(() => setWide(false), 620);
    };

    let blinkTimeout = 0;
    let blinkEndTimeout = 0;
    let active = true;
    const scheduleBlink = () => {
      if (!active) return;
      blinkTimeout = window.setTimeout(() => {
        if (!active) return;
        setBlinking(true);
        blinkEndTimeout = window.setTimeout(() => {
          if (!active) return;
          setBlinking(false);
          scheduleBlink();
        }, 140);
      }, 3200 + Math.random() * 2800);
    };
    scheduleBlink();

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('sohan:spider-sense', handleSense);

    return () => {
      active = false;
      window.clearTimeout(wideTimeout);
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(blinkEndTimeout);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('sohan:spider-sense', handleSense);
    };
  }, []);

  const eyeScaleY = blinking ? 0.1 : squinting ? 0.72 : wide ? 1.18 : 1;

  const handleTrigger = () => {
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('sohan:venom-strike', {
          detail: { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 },
        })
      );
    }
    window.dispatchEvent(new CustomEvent('sohan:spider-sense'));
  };

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={handleTrigger}
      onMouseEnter={() => setSquinting(true)}
      onMouseLeave={() => setSquinting(false)}
      aria-label="Trigger Spider-Sense pulse"
      title="Tap for Spider-Sense"
      data-skip-global-web="true"
      className={`group relative inline-flex h-11 w-[76px] items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] transition-all duration-200 hover:border-[var(--border-strong)] hover:shadow-[0_0_20px_-4px_var(--glow-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${className}`}
    >
      <svg viewBox="0 0 88 38" className="h-6 w-14 overflow-visible" aria-hidden="true">
        {/* Left expressive Spidey lens */}
        <g
          style={{
            transform: `translate(${look.x.toFixed(2)}px, ${look.y.toFixed(2)}px) scaleY(${eyeScaleY})`,
            transformOrigin: '24px 20px',
            transition: blinking
              ? 'transform 70ms ease-in'
              : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path
            d="M8 10 Q22 14 38 26 Q24 31 12 24 Q6 18 8 10 Z"
            fill="var(--text-main)"
            stroke="var(--btn-primary)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>

        {/* Right expressive Spidey lens */}
        <g
          style={{
            transform: `translate(${look.x.toFixed(2)}px, ${look.y.toFixed(2)}px) scaleY(${eyeScaleY})`,
            transformOrigin: '64px 20px',
            transition: blinking
              ? 'transform 70ms ease-in'
              : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path
            d="M80 10 Q66 14 50 26 Q64 31 76 24 Q82 18 80 10 Z"
            fill="var(--text-main)"
            stroke="var(--btn-primary)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </button>
  );
}
