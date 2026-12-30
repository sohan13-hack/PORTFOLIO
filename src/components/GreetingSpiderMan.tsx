import { useState } from 'react';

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
 * Stylized Spider-Verse Spider-Man peeking down on a silk thread in the About section
 * to greet visitors with a waving hand, blinking expressive eyes, and an interactive
 * comic speech bubble.
 */
export function GreetingSpiderMan({ visible = true }: GreetingSpiderManProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [excited, setExcited] = useState(false);

  const handleGreetClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setGreetingIndex((prev) => (prev + 1) % GREETINGS.length);
    setExcited(true);
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('sohan:venom-strike', {
        detail: { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 },
      })
    );
    window.setTimeout(() => setExcited(false), 520);
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-3 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={handleGreetClick}
        data-skip-global-web="true"
        aria-label="Say hi to Spider-Man"
        title="Tap to cycle greetings"
        className="group relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]/90 transition-all duration-200 hover:border-[var(--accent-link)] hover:shadow-[0_12px_30px_-10px_var(--glow-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {/* Subtle halftone print dot backdrop */}
        <span
          aria-hidden="true"
          className="halftone-corner pointer-events-none absolute inset-0 rounded-2xl opacity-30"
        />

        {/* Stylized Greeting Spider-Man SVG */}
        <svg
          viewBox="0 0 84 88"
          className={`relative z-10 h-[72px] w-[72px] overflow-visible ${
            excited ? 'spidey-hop' : 'spidey-idle-bob'
          }`}
          fill="none"
          aria-hidden="true"
        >
          {/* Silk drop thread anchor */}
          <line x1="42" y1="0" x2="42" y2="16" stroke="var(--text-main)" strokeWidth="1.2" strokeOpacity="0.55" />

          {/* Waving Right Hand (animated wave!) */}
          <g className="spidey-wave-arm">
            {/* Upper arm + forearm */}
            <path
              d="M54 52 Q64 46 69 34"
              stroke="var(--btn-primary)"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              d="M54 52 Q64 46 69 34"
              stroke="#2b010b"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
            {/* Waving glove with friendly raised fingers */}
            <circle cx="70" cy="31" r="6" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="1.4" />
            <path d="M67 26 L65 20" stroke="var(--btn-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M70 25 L70 19" stroke="var(--btn-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M73 26 L76 21" stroke="var(--btn-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M65 30 L61 27" stroke="var(--btn-primary)" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Left resting arm */}
          <path
            d="M30 52 Q21 56 18 66"
            stroke="#2b010b"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M30 52 Q21 56 18 66"
            stroke="var(--btn-primary)"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
          <circle cx="17" cy="68" r="5" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="1.3" />

          {/* Torso (Cherry Cola suit with chest spider crest) */}
          <path
            d="M27 50 Q42 44 57 50 L54 74 Q42 78 30 74 Z"
            fill="#2b010b"
            stroke="#2b010b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Crimson center chest panel */}
          <path
            d="M33 48 Q42 45 51 48 L48 74 Q42 76 36 74 Z"
            fill="var(--btn-primary)"
          />
          {/* Mini chest spider icon */}
          <ellipse cx="42" cy="61" rx="2.2" ry="3.2" fill="#2b010b" />
          <path d="M40 59 L36 56 M44 59 L48 56 M40 62 L35 63 M44 62 L49 63 M40 64 L37 68 M44 64 L47 68" stroke="#2b010b" strokeWidth="1.1" strokeLinecap="round" />

          {/* Suit neck collar */}
          <rect x="38" y="42" width="8" height="7" rx="3" fill="var(--btn-primary)" stroke="#2b010b" strokeWidth="1.2" />

          {/* Iconic rounded-teardrop Spider-Man head */}
          <path
            d="M42 14 C56 14 63 23 61 35 C59 44 51 49 42 49 C33 49 25 44 23 35 C21 23 28 14 42 14 Z"
            fill="var(--btn-primary)"
            stroke="#2b010b"
            strokeWidth="1.8"
          />

          {/* Web pattern hairlines across mask */}
          <g stroke="#2b010b" strokeWidth="0.9" strokeOpacity="0.42" fill="none">
            <line x1="42" y1="14" x2="42" y2="49" />
            <path d="M42 29 L24 22" />
            <path d="M42 29 L60 22" />
            <path d="M42 29 L25 38" />
            <path d="M42 29 L59 38" />
            <path d="M31 20 Q42 25 53 20" />
            <path d="M26 30 Q42 35 58 30" />
            <path d="M29 41 Q42 45 55 41" />
          </g>

          {/* Expressive blinking Spider-Man eyes */}
          <g className="spidey-blink-eyes">
            {/* Left lens */}
            <path
              d="M27 28 Q34 30 39 36 Q32 39 27 35 Q25 31 27 28 Z"
              fill="#ffe7ea"
              stroke="#2b010b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Right lens */}
            <path
              d="M57 28 Q50 30 45 36 Q52 39 57 35 Q59 31 57 28 Z"
              fill="#ffe7ea"
              stroke="#2b010b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Tiny comic action sparkles around waving hand */}
          <g stroke="var(--accent-link)" strokeWidth="1.4" strokeLinecap="round" className="opacity-85">
            <path d="M77 16 L80 13" />
            <path d="M79 25 L83 24" />
            <path d="M62 15 L60 11" />
          </g>
        </svg>
      </button>

      {/* Interactive comic speech bubble */}
      <button
        type="button"
        onClick={handleGreetClick}
        data-skip-global-web="true"
        className="relative max-w-[260px] rounded-xl border border-[var(--border-strong)]/80 bg-[var(--bg-surface)] px-4 py-2.5 text-left shadow-[0_10px_28px_-14px_var(--glow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--btn-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        {/* Little comic speech tail pointing left to Spider-Man */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-[6px] h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b border-l border-[var(--border-strong)]/80 bg-[var(--bg-surface)]"
        />
        <span className="block font-display text-sm font-medium leading-snug text-[var(--text-main)]">
          “{GREETINGS[greetingIndex]}”
        </span>
        <span className="mt-1 block font-mono text-[10px] text-[var(--accent-link)]">
          Tap to chat ({greetingIndex + 1}/{GREETINGS.length})
        </span>
      </button>
    </div>
  );
}
