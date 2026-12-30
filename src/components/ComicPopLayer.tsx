import { useEffect, useRef, useState } from 'react';

interface PopWord {
  id: number;
  x: number;
  y: number;
  text: string;
  angle: number;
  scale: number;
}

const COMIC_WORDS = ['THWIP!', 'FWIP!', 'SNAP!', 'ZAP!', 'SKRRT!', 'POW!'];

/**
 * Fires crisp Spider-Verse comic onomatopoeia sound-effect pops when visitors
 * double-click anywhere or unleash rapid web-shot combos (3+ clicks within 1.4s).
 */
export function ComicPopLayer() {
  const [pops, setPops] = useState<PopWord[]>([]);
  const nextIdRef = useRef(1);
  const clickTimesRef = useRef<number[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const spawnPop = (x: number, y: number, customWord?: string) => {
      const id = nextIdRef.current++;
      const text = customWord || COMIC_WORDS[Math.floor(Math.random() * COMIC_WORDS.length)];
      const angle = (Math.random() - 0.5) * 26;
      const clampedX = Math.max(72, Math.min(window.innerWidth - 72, x));
      const clampedY = Math.max(64, Math.min(window.innerHeight - 64, y - 16));

      setPops((prev) => [
        ...prev.slice(-4),
        {
          id,
          x: clampedX,
          y: clampedY,
          text,
          angle,
          scale: 0.94 + Math.random() * 0.24,
        },
      ]);

      const timerId = window.setTimeout(() => {
        setPops((prev) => prev.filter((item) => item.id !== id));
      }, 760);
      timersRef.current.push(timerId);
    };

    const isExcluded = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(
        target.closest(
          'input, textarea, select, [contenteditable="true"], [role="dialog"], [data-skip-global-web="true"]'
        )
      );

    const handleDblClick = (e: MouseEvent) => {
      if (isExcluded(e.target)) return;
      spawnPop(e.clientX, e.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (isExcluded(e.target)) return;
      const now = performance.now();
      const recent = clickTimesRef.current.filter((t) => now - t < 1400);
      recent.push(now);
      clickTimesRef.current = recent;

      if (recent.length >= 3) {
        clickTimesRef.current = [];
        spawnPop(e.clientX, e.clientY, 'THWIP!');
        window.dispatchEvent(new CustomEvent('sohan:spider-sense'));
      }
    };

    window.addEventListener('dblclick', handleDblClick, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener('dblclick', handleDblClick);
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  if (pops.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[57] overflow-hidden select-none"
    >
      {pops.map((pop) => (
        <span
          key={pop.id}
          className="comic-pop-word absolute font-display text-2xl font-black italic tracking-[-0.03em] sm:text-3xl"
          style={
            {
              left: `${pop.x}px`,
              top: `${pop.y}px`,
              '--pop-rot': `${pop.angle.toFixed(1)}deg`,
              '--pop-scale': pop.scale.toFixed(2),
            } as React.CSSProperties
          }
        >
          {pop.text}
        </span>
      ))}
    </div>
  );
}
