import { useEffect, useState } from 'react';

const SHARDS = [
  { top: '14%', left: '2%', size: 22, speed: 0.08, rotate: 24, filled: false },
  { top: '34%', right: '3%', size: 18, speed: -0.06, rotate: 45, filled: true },
  { top: '58%', left: '4%', size: 16, speed: 0.11, rotate: 12, filled: true },
  { top: '76%', right: '2.5%', size: 26, speed: -0.09, rotate: 38, filled: false },
];

/**
 * Low-opacity Cherry Cola comic geometric shards drifting at different parallax
 * depths inside the outer desktop margins (zero interference with text reading lanes).
 */
export function ParallaxComicShards() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
    >
      {SHARDS.map((shard, idx) => {
        const offset = (scrollY * shard.speed) % 240;
        return (
          <svg
            key={idx}
            viewBox="0 0 32 32"
            width={shard.size}
            height={shard.size}
            className="absolute text-[var(--accent-link)] opacity-[0.18] will-change-transform"
            style={{
              top: shard.top,
              left: shard.left,
              right: shard.right,
              transform: `translate3d(0, ${offset.toFixed(1)}px, 0) rotate(${(shard.rotate + scrollY * 0.015).toFixed(1)}deg)`,
            }}
          >
            {shard.filled ? (
              <polygon points="16,2 30,16 16,30 2,16" fill="currentColor" />
            ) : (
              <polygon
                points="16,2 30,16 16,30 2,16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}
