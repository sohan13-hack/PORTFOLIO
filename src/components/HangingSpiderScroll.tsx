import { useEffect, useId, useRef, useState } from 'react';

export function HangingSpiderScroll() {
  const [scrollRatio, setScrollRatio] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [swingAngle, setSwingAngle] = useState(0);
  const lastScrollYRef = useRef(0);
  const swingRafRef = useRef(0);
  const velRef = useRef(0);
  const angleRef = useRef(0);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const redGradId = `hang-red-${rawId}`;
  const navyGradId = `hang-navy-${rawId}`;
  const eyeGradId = `hang-eye-${rawId}`;
  const headClipId = `hang-head-clip-${rawId}`;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startSwing = () => {
      if (reduced || swingRafRef.current) return;
      const step = () => {
        const spring = -0.07 * angleRef.current;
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
  const threadHeight = Math.round(28 + scrollRatio * 260);
  const cappedMaxHeight = 'min(300px, 38vh)';

  return (
    <div
      className={`pointer-events-none fixed top-16 right-3 z-[35] hidden md:block lg:right-5 transition-opacity duration-300 ${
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
          className="w-[1.5px] transition-[height] duration-150 ease-out"
          style={{
            height: `${threadHeight}px`,
            maxHeight: cappedMaxHeight,
            background:
              'linear-gradient(180deg, transparent 0%, var(--text-main) 24%, var(--text-main) 100%)',
            opacity: 0.78,
          }}
        />

        {/* Interactive detailed upside-down comic/anime hanging Spider-Man */}
        <button
          type="button"
          onClick={handleBackToTop}
          tabIndex={isVisible ? 0 : -1}
          aria-label="Back to top"
          title="Zip back to top"
          className="pointer-events-auto group -mt-2 flex h-[126px] w-[82px] items-start justify-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-link)]"
        >
          <span className="spider-on-twos relative flex h-[122px] w-[80px] items-start justify-center transition-transform duration-200 group-hover:scale-105 group-hover:-translate-y-1 drop-shadow-[0_12px_20px_rgba(0,0,0,0.52)]">
            <svg
              viewBox="0 0 110 162"
              className="h-[122px] w-[80px] overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={redGradId} x1="0.15" y1="0" x2="0.85" y2="1">
                  <stop offset="0%" stopColor="#ff3858" />
                  <stop offset="48%" stopColor="#d4193c" />
                  <stop offset="100%" stopColor="#7a061c" />
                </linearGradient>

                <linearGradient id={navyGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#262e59" />
                  <stop offset="55%" stopColor="#141938" />
                  <stop offset="100%" stopColor="#090c1c" />
                </linearGradient>

                <linearGradient id={eyeGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="72%" stopColor="#f5e6e8" />
                  <stop offset="100%" stopColor="#d8bcc2" />
                </linearGradient>

                <clipPath id={headClipId}>
                  <path d="M55 148 C70 148 77 136 75.5 120 C74.5 110 67.5 99 60.5 95 C57 93 53 93 49.5 95 C42.5 99 35.5 110 34.5 120 C33 136 40 148 55 148 Z" />
                </clipPath>
              </defs>

              {/* Silk strand anchored right between his upside-down boots */}
              <line x1="55" y1="0" x2="55" y2="54" stroke="var(--text-main)" strokeWidth="1.8" strokeOpacity="0.88" />
              <circle cx="55" cy="14" r="2.6" fill="var(--text-main)" opacity="0.85" />

              {/* === RIGHT LEG (bent back slightly behind left) === */}
              <g>
                {/* Thigh (navy) */}
                <path
                  d="M62 56 L77 35 L68 28 L55 50 Z"
                  fill={`url(#${navyGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Calf + Boot (crimson webbed) */}
                <path
                  d="M77 35 L65 13 L56 17 L66 36 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                {/* Foot wrapped across silk line */}
                <path
                  d="M66 13 C64 8 56 8 52 12 C51 14 55 17 61 17 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2"
                />
                <g stroke="#14040a" strokeWidth="0.9" strokeOpacity="0.65">
                  <path d="M62 27 L73 25" />
                  <path d="M60 21 L69 19" />
                </g>
              </g>

              {/* === LEFT LEG (foreground hooked sharply around silk) === */}
              <g>
                {/* Thigh (navy with athletic quad highlight) */}
                <path
                  d="M46 57 L29 36 L40 28 L55 49 Z"
                  fill={`url(#${navyGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                <path d="M44 50 L33 36" stroke="#4f5fa8" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.65" />

                {/* Calf + Boot (crimson webbed) */}
                <path
                  d="M29 36 L46 14 L56 19 L40 38 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Boot foot hooked at silk knot */}
                <path
                  d="M45 14 C48 9 56 10 59 14 C59 17 53 19 46 18 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2"
                />
                <g stroke="#14040a" strokeWidth="0.95" strokeOpacity="0.72">
                  <path d="M35 28 L47 30" />
                  <path d="M40 21 L52 24" />
                  <line x1="38" y1="34" x2="50" y2="16" />
                </g>
              </g>

              {/* === UPSIDE-DOWN BELT & TRUNKS === */}
              <path
                d="M42 54 Q55 59 68 54 L66 64 Q55 60 44 64 Z"
                fill={`url(#${redGradId})`}
                stroke="#0c0408"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Pointed belt center chevron */}
              <path d="M51 57 L55 66 L59 57 Z" fill={`url(#${redGradId})`} stroke="#0c0408" strokeWidth="1.4" />

              {/* === LEFT ARM (tucked behind waist, gripping hip) === */}
              <path
                d="M36 86 C23 84 18 72 23 62 L32 66 C30 73 34 78 40 79 Z"
                fill={`url(#${navyGradId})`}
                stroke="#0c0408"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <circle cx="26" cy="61" r="6" fill={`url(#${redGradId})`} stroke="#0c0408" strokeWidth="1.9" />

              {/* === UPSIDE-DOWN TORSO (tapered heroic V-shape) === */}
              <path
                d="M39 60 Q55 55 71 60 L78 90 Q55 100 32 90 Z"
                fill={`url(#${navyGradId})`}
                stroke="#0c0408"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Crimson center torso & shoulders panel */}
              <path
                d="M44 60 Q55 58 66 60 L73 91 Q55 98 37 91 Z"
                fill={`url(#${redGradId})`}
                stroke="#0c0408"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              {/* Chest cel shadow */}
              <path
                d="M39 84 Q55 76 71 84 L72 90 Q55 96 38 90 Z"
                fill="#5e0415"
                opacity="0.52"
              />
              {/* Torso web mesh */}
              <g stroke="#14040a" strokeWidth="0.9" strokeOpacity="0.72" fill="none">
                <line x1="55" y1="59" x2="55" y2="95" />
                <path d="M47 60 Q45 77 44 93" />
                <path d="M63 60 Q65 77 66 93" />
                <path d="M43 68 Q55 66 67 68" />
                <path d="M41 78 Q55 75 69 78" />
                <path d="M38 88 Q55 85 72 88" />
              </g>

              {/* Upside-down 8-leg chest spider emblem */}
              <g fill="#0c0408" stroke="#0c0408" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="55" cy="79" rx="2.6" ry="3.8" />
                <circle cx="55" cy="84" r="1.6" />
                <path d="M53 82 L47 86 L45 92" strokeWidth="1.2" fill="none" />
                <path d="M57 82 L63 86 L65 92" strokeWidth="1.2" fill="none" />
                <path d="M52.5 80 L45 81 L42 86" strokeWidth="1.1" fill="none" />
                <path d="M57.5 80 L65 81 L68 86" strokeWidth="1.1" fill="none" />
                <path d="M53 77 L47 73 L45 68" strokeWidth="1.1" fill="none" />
                <path d="M57 77 L63 73 L65 68" strokeWidth="1.1" fill="none" />
              </g>

              {/* === RIGHT ARM (extended down giving iconic THWIP / wave sign!) === */}
              <g>
                <path
                  d="M74 87 C88 89 96 102 92 120 L80 118 C83 106 78 97 69 95 Z"
                  fill={`url(#${navyGradId})`}
                  stroke="#0c0408"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                {/* Red glove forearm */}
                <path
                  d="M93 112 L91 124 L79 122 L81 110 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="1.8"
                />
                {/* Iconic THWIP hand (index, pinky & thumb extended!) */}
                <path
                  d="M80 121 L76 130 C75 132 77.5 133.5 79 131.5 L83 126 L82 136 C82 138.5 85 138.8 85.6 136 L87 128 L90 129 C91.8 129 92 126 90 125 L93 134 C93.8 136.5 96.8 135.8 96 132.8 L92 121 Z"
                  fill={`url(#${redGradId})`}
                  stroke="#0c0408"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </g>

              {/* Neck */}
              <path d="M47 91 L63 91 L62 100 L48 100 Z" fill="#8c0822" stroke="#0c0408" strokeWidth="1.8" />

              {/* === UPSIDE-DOWN SCULPTED ANIME/COMIC HEAD === */}
              <g clipPath={`url(#${headClipId})`}>
                <rect x="30" y="92" width="50" height="60" fill={`url(#${redGradId})`} />

                {/* Cel-shadow on right temple & cranium rim */}
                <path
                  d="M66 144 C76 136 78 118 70 100 C65 94 58 93 52 96 C62 99 67 109 67 122 C67 132 64 140 59 146 Z"
                  fill="#630516"
                  opacity="0.54"
                />
                {/* Specular highlight on bottom-left chin/forehead */}
                <path
                  d="M39 124 C38 135 43 144 52 146"
                  stroke="#ff9aa8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeOpacity="0.82"
                />

                {/* Curved 3D upside-down mask web grid */}
                <g stroke="#14040a" strokeWidth="0.95" strokeOpacity="0.8" fill="none">
                  <line x1="55" y1="93" x2="55" y2="148" />
                  <path d="M55 120 Q46 134 42 144" />
                  <path d="M55 120 Q64 134 68 144" />
                  <path d="M55 120 Q43 128 36 132" />
                  <path d="M55 120 Q67 128 74 132" />
                  <path d="M55 120 Q43 118 34 118" />
                  <path d="M55 120 Q67 118 76 118" />
                  <path d="M55 120 Q45 110 38 106" />
                  <path d="M55 120 Q65 110 72 106" />
                  <path d="M36 128 Q55 125 74 128" />
                  <path d="M40 139 Q55 136 70 139" />
                  <path d="M38 111 Q55 114 72 111" />
                  <path d="M43 102 Q55 104 67 102" />
                </g>
              </g>

              {/* Outer comic ink outline around upside-down head */}
              <path
                d="M55 148 C70 148 77 136 75.5 120 C74.5 110 67.5 99 60.5 95 C57 93 53 93 49.5 95 C42.5 99 35.5 110 34.5 120 C33 136 40 148 55 148 Z"
                stroke="#0c0408"
                strokeWidth="2.4"
                fill="none"
              />

              {/* Upside-down iconic sharp angular white lenses */}
              <path
                d="M36.5 128 C42 127.5 48 124 52.2 117.6 C46.8 113.5 40 115.2 37 120.5 C35.8 123 35.5 125.8 36.5 128 Z"
                fill="#0c0408"
                stroke="#0c0408"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M39 125.6 C43.2 125 47.4 122.4 50 118.4 C45.8 115.6 41 117.2 39 121 C38.2 122.8 38.2 124.4 39 125.6 Z"
                fill={`url(#${eyeGradId})`}
              />
              <path d="M40.5 124 Q44 123 46.5 120.4" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />

              <path
                d="M73.5 128 C68 127.5 62 124 57.8 117.6 C63.2 113.5 70 115.2 73 120.5 C74.2 123 74.5 125.8 73.5 128 Z"
                fill="#0c0408"
                stroke="#0c0408"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M71 125.6 C66.8 125 62.6 122.4 60 118.4 C64.2 115.6 69 117.2 71 121 C71.8 122.8 71.8 124.4 71 125.6 Z"
                fill={`url(#${eyeGradId})`}
              />
              <path d="M69.5 124 Q66 123 63.5 120.4" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
