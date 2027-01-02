import { useEffect, useId, useRef, useState } from 'react';

const GREETINGS = [
  'Hey! Welcome to Sohan’s web.',
  'Click anywhere to shoot a web!',
  'Press G for a dimension glitch.',
  'Try the target lab right below!',
  'Friendly neighborhood portfolio.',
];

interface GreetingSpiderManProps {
  visible?: boolean;
}

/**
 * Detailed comic/anime-style Spider-Man waist-up portrait in the About section
 * featuring anatomically sculpted mask, curved 3D web mesh, cel-shading,
 * midnight-navy suit panels, rim lighting, classic chest spider crest,
 * expressive blinking angular lenses, and an animated waving hand.
 */
export function GreetingSpiderMan({ visible = true }: GreetingSpiderManProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [excited, setExcited] = useState(false);
  const hopTimerRef = useRef<number | null>(null);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const maskGradId = `spidey-mask-${rawId}`;
  const eyeGradId = `spidey-eye-${rawId}`;
  const navyGradId = `spidey-navy-${rawId}`;
  const clipHeadId = `spidey-head-clip-${rawId}`;
  const clipTorsoId = `spidey-torso-clip-${rawId}`;

  useEffect(() => {
    return () => {
      if (hopTimerRef.current !== null) {
        window.clearTimeout(hopTimerRef.current);
      }
    };
  }, []);

  const handleGreetClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setGreetingIndex((prev) => (prev + 1) % GREETINGS.length);
    setExcited(true);
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('sohan:venom-strike', {
        detail: { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.42 },
      })
    );
    if (hopTimerRef.current !== null) {
      window.clearTimeout(hopTimerRef.current);
    }
    hopTimerRef.current = window.setTimeout(() => {
      setExcited(false);
      hopTimerRef.current = null;
    }, 520);
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={handleGreetClick}
        data-skip-global-web="true"
        aria-label="Say hi to Spider-Man"
        title="Tap to cycle greetings"
        className="group relative flex h-28 w-28 shrink-0 items-end justify-center overflow-hidden rounded-2xl border border-[var(--border-strong)]/80 bg-[#2b010b] shadow-[0_14px_34px_-14px_var(--glow-soft)] transition-all duration-200 hover:border-[var(--accent-link)] hover:shadow-[0_18px_40px_-12px_var(--glow-soft)] sm:h-32 sm:w-32 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {/* Dramatic comic speed-burst & Ben-Day halftone panel backdrop */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #8f001a 0%, #42000e 58%, #210008 100%)',
          }}
        />
        <span
          aria-hidden="true"
          className="halftone-corner pointer-events-none absolute inset-0 opacity-35"
        />

        {/* Subtle anime speed rays */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <g stroke="#ff6b7a" strokeWidth="1" strokeLinecap="round">
            <line x1="60" y1="48" x2="8" y2="8" />
            <line x1="60" y1="48" x2="2" y2="42" />
            <line x1="60" y1="48" x2="112" y2="6" />
            <line x1="60" y1="48" x2="118" y2="46" />
            <line x1="60" y1="48" x2="34" y2="0" />
            <line x1="60" y1="48" x2="86" y2="0" />
          </g>
        </svg>

        {/* Detailed Comic / Anime Waist-Up Spider-Man SVG */}
        <svg
          viewBox="0 0 140 148"
          className={`relative z-10 h-[118px] w-[118px] sm:h-[132px] sm:w-[132px] overflow-visible ${
            excited ? 'spidey-hop' : 'spidey-idle-bob'
          }`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={maskGradId} x1="0.2" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor="#ff3352" />
              <stop offset="48%" stopColor="#d4193c" />
              <stop offset="100%" stopColor="#7a061c" />
            </linearGradient>

            <linearGradient id={navyGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#262e59" />
              <stop offset="55%" stopColor="#141938" />
              <stop offset="100%" stopColor="#090c1c" />
            </linearGradient>

            <linearGradient id={eyeGradId} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="68%" stopColor="#f5e6e8" />
              <stop offset="100%" stopColor="#d8bcc2" />
            </linearGradient>

            <clipPath id={clipHeadId}>
              <path d="M70 16 C87 16 96 29 94.5 48 C93.5 60 85 73.5 76.5 78.5 C72.5 80.8 67.5 80.8 63.5 78.5 C55 73.5 46.5 60 45.5 48 C44 29 53 16 70 16 Z" />
            </clipPath>

            <clipPath id={clipTorsoId}>
              <path d="M29 102 C35 89 47 84 58 83 L82 83 C93 84 105 89 111 102 L106 148 L34 148 Z" />
            </clipPath>
          </defs>

          {/* Left Arm (athletic forward stance, behind shoulder rim) */}
          <g>
            {/* Dark navy outer sleeve */}
            <path
              d="M36 96 C26 101 19 114 19 130 L17 148 L36 148 L38 118 Z"
              fill={`url(#${navyGradId})`}
              stroke="#0c0408"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Red outer shoulder / tricep armor stripe */}
            <path
              d="M37 95 C29 98 22 107 20 118 L31 120 C33 111 38 104 42 100 Z"
              fill={`url(#${maskGradId})`}
              stroke="#0c0408"
              strokeWidth="1.6"
            />
            {/* Left shoulder highlight */}
            <path
              d="M34 97 C28 100 24 106 22 113"
              stroke="#ff96a5"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
          </g>

          {/* Anatomical Waving Right Arm & Open Glove (pivot around right shoulder) */}
          <g className="spidey-wave-arm">
            {/* Forearm + bicep curve */}
            <path
              d="M99 95 C110 92 119 80 120 62 L106 60 C106 72 99 81 91 84 Z"
              fill={`url(#${navyGradId})`}
              stroke="#0c0408"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Crimson red forearm glove & cuff band */}
            <path
              d="M106 74 C109 69 110 64 110 56 L123 56 C123 66 120 76 114 82 Z"
              fill={`url(#${maskGradId})`}
              stroke="#0c0408"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Web lines on red forearm cuff */}
            <g stroke="#14040a" strokeWidth="0.9" strokeOpacity="0.72">
              <path d="M108 66 Q115 65 122 67" />
              <path d="M109 73 Q115 72 119 74" />
              <line x1="115" y1="56" x2="113" y2="79" />
            </g>

            {/* Open waving hand with distinct anatomical fingers */}
            <path
              d="M108 58 C105 55 103 49 102 44 C101.5 41 104 40 106 43 L109 50 L108 38 C108 35 111.5 34.5 112 38 L113 48 L114.5 35 C115 32 118.5 32.2 118.5 35.5 L118 47 L121 37 C121.8 34.5 125 35.2 124.5 38.2 L121.5 50 L125.5 43.5 C127 41 129.5 42.5 128 45.8 L123 57 Z"
              fill={`url(#${maskGradId})`}
              stroke="#0c0408"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Subtle palm web & cel highlight */}
            <path d="M111 53 Q116 51 121 53" stroke="#14040a" strokeWidth="0.85" strokeOpacity="0.65" />
            <path d="M106 49 Q109 47 112 49" stroke="#ff96a5" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.7" />

            {/* Crisp comic motion arcs beside waving hand */}
            <path d="M130 34 Q134 40 132 48" stroke="#ff96a5" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
            <path d="M98 31 Q95 36 96 42" stroke="#ffe7ea" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
          </g>

          {/* Muscular Neck & Jaw Cast Shadow */}
          <path
            d="M58 72 L82 72 L85 90 L55 90 Z"
            fill="#8c0822"
            stroke="#0c0408"
            strokeWidth="2.2"
          />
          <path
            d="M58 73 Q70 84 82 73 L82 81 Q70 89 58 81 Z"
            fill="#14040a"
            opacity="0.68"
          />
          {/* Neck web seams */}
          <g stroke="#0c0408" strokeWidth="0.9" strokeOpacity="0.6">
            <line x1="70" y1="74" x2="70" y2="88" />
            <line x1="63" y1="76" x2="61" y2="88" />
            <line x1="77" y1="76" x2="79" y2="88" />
            <path d="M57 83 Q70 86 83 83" />
          </g>

          {/* Athletic Upper Torso & Shoulders */}
          <g clipPath={`url(#${clipTorsoId})`}>
            {/* Midnight-navy side panels base */}
            <rect x="24" y="80" width="92" height="72" fill={`url(#${navyGradId})`} />

            {/* Subtle navy suit hex shadow stripes */}
            <g stroke="#364178" strokeWidth="0.8" strokeOpacity="0.32">
              <line x1="28" y1="100" x2="54" y2="146" />
              <line x1="112" y1="100" x2="86" y2="146" />
            </g>

            {/* Iconic crimson chest & trapezius yolk panel */}
            <path
              d="M26 98 C35 86 49 83 70 83 C91 83 105 86 114 98 L104 114 C94 112 88 122 86 148 L54 148 C52 122 46 112 36 114 Z"
              fill={`url(#${maskGradId})`}
              stroke="#0c0408"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Chest muscle cel-shading cuts */}
            <path
              d="M42 110 Q55 119 69 113 Q85 119 98 110 L96 118 Q84 126 70 119 Q56 126 44 118 Z"
              fill="#630516"
              opacity="0.58"
            />
            <path
              d="M35 96 C44 88 56 85 70 85"
              stroke="#ff9aa8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.62"
            />

            {/* Authentic curved suit web grid across chest */}
            <g stroke="#14040a" strokeWidth="1" strokeOpacity="0.72" fill="none">
              {/* Vertical seams */}
              <line x1="70" y1="83" x2="70" y2="148" />
              <path d="M59 84 Q56 112 58 148" />
              <path d="M81 84 Q84 112 82 148" />
              <path d="M47 87 Q44 102 45 118" />
              <path d="M93 87 Q96 102 95 118" />
              {/* Transverse web arcs */}
              <path d="M32 97 Q52 94 70 98 Q88 94 108 97" />
              <path d="M38 109 Q54 107 70 111 Q86 107 102 109" />
              <path d="M53 123 Q70 121 87 123" />
              <path d="M54 136 Q70 134 86 136" />
            </g>

            {/* Classic Pointed 8-Leg Spider Chest Emblem */}
            <g fill="#0d0307" stroke="#0d0307" strokeLinecap="round" strokeLinejoin="round">
              <ellipse cx="70" cy="111.5" rx="3.4" ry="5" />
              <circle cx="70" cy="105" r="2.1" />
              {/* Upper legs */}
              <path d="M68 107 L61 101 L58 93" strokeWidth="1.5" fill="none" />
              <path d="M72 107 L79 101 L82 93" strokeWidth="1.5" fill="none" />
              <path d="M67 109 L58 105 L54 99" strokeWidth="1.4" fill="none" />
              <path d="M73 109 L82 105 L86 99" strokeWidth="1.4" fill="none" />
              {/* Lower legs */}
              <path d="M67 112 L59 116 L55 124" strokeWidth="1.4" fill="none" />
              <path d="M73 112 L81 116 L85 124" strokeWidth="1.4" fill="none" />
              <path d="M68 115 L63 122 L61 131" strokeWidth="1.4" fill="none" />
              <path d="M72 115 L77 122 L79 131" strokeWidth="1.4" fill="none" />
            </g>
          </g>

          {/* Outer crisp comic ink border around torso */}
          <path
            d="M29 102 C35 89 47 84 58 83 L82 83 C93 84 105 89 111 102 L106 148 L34 148 Z"
            stroke="#0c0408"
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Sculpted Hero Masked Head */}
          <g clipPath={`url(#${clipHeadId})`}>
            <rect x="40" y="12" width="60" height="72" fill={`url(#${maskGradId})`} />

            {/* Deep anime cel-shadow on right temple & lower jaw */}
            <path
              d="M84 18 C95 29 97 52 88 72 C82 80 73 82 65 79 C75 76 84 64 85 48 C86 35 83 24 77 17 Z"
              fill="#630516"
              opacity="0.54"
            />
            <path
              d="M52 67 Q70 77 88 67 L84 82 L56 82 Z"
              fill="#4d0311"
              opacity="0.5"
            />

            {/* Crisp rim highlight along top-left cranium */}
            <path
              d="M49 46 C47 31 54 20 67 18"
              stroke="#ff9ca9"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeOpacity="0.82"
            />

            {/* Accurate 3D-Curved Mask Webbing Mesh radiating from nose bridge */}
            <g stroke="#14040a" strokeWidth="1.05" strokeOpacity="0.82" fill="none">
              {/* Vertical center seam */}
              <line x1="70" y1="14" x2="70" y2="82" />
              {/* Radiating diagonal spokes */}
              <path d="M70 48 Q58 29 53 18" />
              <path d="M70 48 Q82 29 87 18" />
              <path d="M70 48 Q54 37 45 31" />
              <path d="M70 48 Q86 37 95 31" />
              <path d="M70 48 Q54 48 44 48" />
              <path d="M70 48 Q86 48 96 48" />
              <path d="M70 48 Q55 59 47 64" />
              <path d="M70 48 Q85 59 93 64" />
              <path d="M70 48 Q60 66 57 76" />
              <path d="M70 48 Q80 66 83 76" />
              {/* Concentric curved transverse web arcs */}
              <path d="M51 25 Q60 28 70 25 Q80 28 89 25" />
              <path d="M46 37 Q58 40 70 35 Q82 40 94 37" />
              <path d="M45 56 Q58 53 70 57 Q82 53 95 56" />
              <path d="M50 67 Q60 64 70 68 Q80 64 90 67" />
              <path d="M59 75 Q70 73 81 75" />
            </g>
          </g>

          {/* Outer head crisp comic ink outline */}
          <path
            d="M70 16 C87 16 96 29 94.5 48 C93.5 60 85 73.5 76.5 78.5 C72.5 80.8 67.5 80.8 63.5 78.5 C55 73.5 46.5 60 45.5 48 C44 29 53 16 70 16 Z"
            stroke="#0c0408"
            strokeWidth="2.5"
            fill="none"
          />

          {/* Iconic Sharp Angular Expressive Comic/Anime Lenses (animated blink) */}
          <g className="spidey-blink-eyes">
            {/* Left Lens */}
            <path
              d="M47.5 38.5 C54 39.2 61.5 43.2 66.8 50.8 C60 55.8 51.8 53.6 48.2 47.4 C46.8 44.6 46.4 41.2 47.5 38.5 Z"
              fill="#0c0408"
              stroke="#0c0408"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M50.4 41.4 C55.6 42.2 60.8 45.2 64.2 50 C58.8 53.2 52.8 51.2 50.5 46.8 C49.6 44.8 49.6 42.8 50.4 41.4 Z"
              fill={`url(#${eyeGradId})`}
            />
            {/* Crisp anime specular highlight slice inside left lens */}
            <path
              d="M51.8 43.2 Q56.4 44.2 59.5 47.2"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.92"
            />

            {/* Right Lens */}
            <path
              d="M92.5 38.5 C86 39.2 78.5 43.2 73.2 50.8 C80 55.8 88.2 53.6 91.8 47.4 C93.2 44.6 93.6 41.2 92.5 38.5 Z"
              fill="#0c0408"
              stroke="#0c0408"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M89.6 41.4 C84.4 42.2 79.2 45.2 75.8 50 C81.2 53.2 87.2 51.2 89.5 46.8 C90.4 44.8 90.4 42.8 89.6 41.4 Z"
              fill={`url(#${eyeGradId})`}
            />
            {/* Crisp anime specular highlight slice inside right lens */}
            <path
              d="M88.2 43.2 Q83.6 44.2 80.5 47.2"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.92"
            />
          </g>
        </svg>
      </button>

      {/* Interactive comic speech bubble */}
      <button
        type="button"
        onClick={handleGreetClick}
        data-skip-global-web="true"
        className="relative max-w-[270px] rounded-xl border border-[var(--border-strong)]/85 bg-[var(--bg-surface)] px-4 py-3 text-left shadow-[0_12px_30px_-14px_var(--glow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--btn-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-[6px] h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b border-l border-[var(--border-strong)]/85 bg-[var(--bg-surface)]"
        />
        <span className="block font-display text-sm font-semibold leading-snug text-[var(--text-main)]">
          “{GREETINGS[greetingIndex]}”
        </span>
        <span className="mt-1 block font-mono text-[10px] text-[var(--accent-link)]">
          Tap to chat ({greetingIndex + 1}/{GREETINGS.length})
        </span>
      </button>
    </div>
  );
}
