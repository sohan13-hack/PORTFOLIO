import { useEffect, useId, useRef, useState } from 'react';

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const lastScrollRef = useRef({ y: 0, t: 0 });
  const decayTimerRef = useRef<number | null>(null);
  const rawId = useId();
  const filterId = `scroll-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    const updateProgress = () => {
      const now = performance.now();
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        setVelocity(0);
        return;
      }

      const dt = Math.max(16, now - lastScrollRef.current.t);
      const dy = Math.abs(scrollTop - lastScrollRef.current.y);
      const v = Math.min(1, dy / dt / 1.8);
      lastScrollRef.current = { y: scrollTop, t: now };

      setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
      setVelocity(v);

      if (decayTimerRef.current !== null) {
        window.clearTimeout(decayTimerRef.current);
      }
      decayTimerRef.current = window.setTimeout(() => {
        setVelocity(0);
      }, 140);
    };

    lastScrollRef.current = { y: window.scrollY, t: performance.now() };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      if (decayTimerRef.current !== null) window.clearTimeout(decayTimerRef.current);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const stretchScale = 1 + velocity * 1.45;
  const dropletVisible = progress > 0.005;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-4 overflow-visible"
    >
      {/* Track hairline */}
      <div className="h-[3px] w-full bg-[var(--bg-surface)]/70" />

      {/* Gooey liquid symbiote vein + velocity-stretching leading droplet */}
      <svg
        className="pointer-events-none absolute top-0 left-0 h-3 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id={filterId} x="-10%" y="-80%" width="120%" height="260%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.1" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="pointer-events-none absolute top-0 left-0 h-[3px] w-full"
        style={{ filter: `url(#${filterId})` }}
      >
        <div
          className="h-full origin-left transition-transform duration-100 ease-out"
          style={{
            transform: `scaleX(${progress})`,
            background: 'linear-gradient(90deg, var(--btn-primary) 0%, var(--accent-link) 100%)',
          }}
        />
        {dropletVisible && (
          <div
            className="absolute top-[1.5px] -translate-y-1/2 -translate-x-1/2 rounded-full bg-[var(--accent-link)] transition-transform duration-150 ease-out"
            style={{
              left: `${progress * 100}%`,
              width: '10px',
              height: '6px',
              transform: `translate(-50%, -50%) scaleX(${stretchScale}) scaleY(${1 - velocity * 0.18})`,
            }}
          />
        )}
      </div>
    </div>
  );
}
