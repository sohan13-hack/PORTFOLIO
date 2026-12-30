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

        {/* Interactive hanging Spider-Man button (min 44x44px target) */}
        <button
          type="button"
          onClick={handleBackToTop}
          tabIndex={isVisible ? 0 : -1}
          aria-label="Back to top"
          title="Zip back to top"
          className="pointer-events-auto group -mt-2 flex h-16 w-12 items-start justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)]"
        >
          <span className="spider-on-twos relative flex h-14 w-11 items-start justify-center transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 drop-shadow-[0_8px_16px_var(--glow-soft)]">
            <svg
              viewBox="0 0 48 68"
              className="h-14 w-11 overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {/* Web knot anchored on top edge of SVG meeting the scroll thread */}
              <circle cx="24" cy="2" r="2" fill="var(--text-main)" />
              <line x1="24" y1="2" x2="24" y2="28" stroke="var(--text-main)" strokeWidth="1.2" strokeOpacity="0.85" />

              {/* Bent legs hooked upward around the silk line */}
              <path
                d="M20 26 L13 15 L22 9"
                stroke="#2b010b"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20 26 L13 15 L22 9"
                stroke="var(--btn-primary)"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 5"
              />
              <path
                d="M28 26 L35 16 L26 11"
                stroke="#2b010b"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M28 26 L35 16 L26 11"
                stroke="var(--btn-primary)"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 5"
              />

              {/* Upside-down boots / feet */}
              <ellipse cx="22.5" cy="8.5" rx="3.5" ry="2.2" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="1" />
              <ellipse cx="25.5" cy="11" rx="3.5" ry="2.2" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="1" />

              {/* Upside-down torso (tucked shoulders downward) */}
              <path
                d="M17 26 Q24 22 31 26 L33 41 Q24 44 15 41 Z"
                fill="#2b010b"
                stroke="#2b010b"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Crimson chest stripe */}
              <path d="M20 26 Q24 24 28 26 L29 41 Q24 43 19 41 Z" fill="var(--btn-primary)" />
              {/* Mini spider emblem on chest */}
              <ellipse cx="24" cy="34" rx="1.6" ry="2.4" fill="#2b010b" />

              {/* Left arm holding close / crossed */}
              <path
                d="M16 39 Q10 45 14 52"
                stroke="var(--btn-primary)"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
              <circle cx="14.5" cy="53" r="2.6" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="0.9" />

              {/* Right arm extended downward with cheeky wave/thwip */}
              <path
                d="M32 39 Q39 45 36 53"
                stroke="var(--btn-primary)"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
              <circle cx="35.5" cy="54" r="2.6" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="0.9" />

              {/* Upside-down Spider-Man head */}
              <path
                d="M24 62 C31 62 35 56 34 48 C33 42 29 39 24 39 C19 39 15 42 14 48 C13 56 17 62 24 62 Z"
                fill="var(--btn-primary)"
                stroke="#2b010b"
                strokeWidth="1.5"
              />

              {/* Subtle mask web lines */}
              <g stroke="#2b010b" strokeWidth="0.7" strokeOpacity="0.45">
                <line x1="24" y1="39" x2="24" y2="62" />
                <path d="M15 49 Q24 46 33 49" />
                <path d="M16 55 Q24 53 32 55" />
              </g>

              {/* Upside-down expressive white mask eyes */}
              <path
                d="M16.5 52 Q20 50.5 22.8 46.8 Q19 45 16.5 47.8 Q15.3 49.8 16.5 52 Z"
                fill="#ffe7ea"
                stroke="#2b010b"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M31.5 52 Q28 50.5 25.2 46.8 Q29 45 31.5 47.8 Q32.7 49.8 31.5 52 Z"
                fill="#ffe7ea"
                stroke="#2b010b"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
