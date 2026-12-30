import { useEffect, useRef, useState } from 'react';

export function HangingSpiderScroll() {
  const [scrollRatio, setScrollRatio] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [swingAngle, setSwingAngle] = useState(0);
  const lastScrollYRef = useRef(0);
  const swingRafRef = useRef(0);
  const velRef = useRef(0);
  const angleRef = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startSwing = () => {
      if (reduced || swingRafRef.current) return;
      const step = () => {
        // Damped harmonic pendulum
        const spring = -0.075 * angleRef.current;
        velRef.current = (velRef.current + spring) * 0.89;
        angleRef.current += velRef.current;
        setSwingAngle(angleRef.current);

        if (Math.abs(angleRef.current) < 0.08 && Math.abs(velRef.current) < 0.08) {
          angleRef.current = 0;
          velRef.current = 0;
          setSwingAngle(0);
          swingRafRef.current = 0;
          return;
        }
        swingRafRef.current = window.requestAnimationFrame(step);
      };
      swingRafRef.current = window.requestAnimationFrame(step);
    };

    const handleScroll = () => {
      const y = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, y / maxScroll));
      setScrollRatio(ratio);
      setIsVisible(y > 90);

      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;
      if (!reduced && Math.abs(delta) > 1) {
        velRef.current = Math.max(-5.5, Math.min(5.5, velRef.current + delta * 0.045));
        startSwing();
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (swingRafRef.current) window.cancelAnimationFrame(swingRafRef.current);
    };
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cap unspool depth cleanly so it never collides with bottom-right FloatingActions
  const threadHeight = Math.round(32 + scrollRatio * 290);
  const cappedMaxHeight = 'min(340px, 42vh)';

  return (
    <div
      className={`pointer-events-none fixed top-16 right-4 z-[35] hidden md:block lg:right-6 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!isVisible}
    >
      <div
        className="flex flex-col items-center origin-top will-change-transform"
        style={{
          transform: `rotate(${swingAngle.toFixed(2)}deg)`,
        }}
      >
        {/* Vertical silk thread unspooling with scroll progress */}
        <div
          className="w-px transition-[height] duration-150 ease-out"
          style={{
            height: `${threadHeight}px`,
            maxHeight: cappedMaxHeight,
            background:
              'linear-gradient(180deg, transparent 0%, var(--border-strong) 26%, var(--accent-link) 100%)',
            opacity: 0.72,
          }}
        />

        {/* Interactive hanging spider emblem button (min 44x44px target) */}
        <button
          type="button"
          onClick={handleBackToTop}
          tabIndex={isVisible ? 0 : -1}
          aria-label="Back to top"
          title="Back to top"
          className="pointer-events-auto group -mt-2 flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)]"
        >
          <span className="spider-on-twos relative flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)]/90 shadow-[0_6px_18px_-6px_var(--glow-soft)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-hover:border-[var(--btn-primary)]">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5 text-[var(--accent-link)] transition-colors duration-200 group-hover:text-[var(--text-main)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Minimal geometric spider emblem */}
              <ellipse cx="12" cy="14" rx="2.6" ry="3.4" fill="currentColor" stroke="none" />
              <circle cx="12" cy="9.2" r="1.7" fill="currentColor" stroke="none" />
              <path d="M9.8 10.6 6.2 7.4 4.8 4.8" />
              <path d="M14.2 10.6 17.8 7.4 19.2 4.8" />
              <path d="M9.4 12.2 5.4 10.4 3.8 12" />
              <path d="M14.6 12.2 18.6 10.4 20.2 12" />
              <path d="M9.4 14.2 5.6 15.8 4.4 18.2" />
              <path d="M14.6 14.2 18.4 15.8 19.6 18.2" />
              <path d="M10.2 16 7.4 18.8 6.8 21" />
              <path d="M13.8 16 16.6 18.8 17.2 21" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
