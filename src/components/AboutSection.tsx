import { useState } from 'react';
import { PROJECTS, RIBBON_TOOLS } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  applyPrintMode,
  getSavedPrintMode,
  PrintMode,
} from './ComicPrintOverlay';
import { GreetingSpiderMan } from './GreetingSpiderMan';
import { VerletCornerWeb } from './VerletCornerWeb';

const PRINT_MODES: { id: PrintMode; label: string }[] = [
  { id: 'clean', label: 'Clean' },
  { id: 'halftone', label: 'Halftone' },
  { id: 'noir', label: 'Noir' },
];

const ABOUT_HIGHLIGHTS = [
  { label: 'Focus', value: 'Interactive 3D & creative web experiences' },
  { label: 'Core tools', value: RIBBON_TOOLS.join(', ') },
  { label: 'Design style', value: 'Bold typography, crisp motion, zero fluff' },
  { label: 'Live work', value: `${PROJECTS.length} shipped interactive websites` },
];

export function AboutSection() {
  const { ref: sectionRef, visible } = useScrollReveal<HTMLElement>(0.12);
  const [cardHovered, setCardHovered] = useState(false);
  const [printMode, setPrintMode] = useState<PrintMode>(() => getSavedPrintMode());

  const handleSelectPrintMode = (mode: PrintMode) => {
    setPrintMode(mode);
    applyPrintMode(mode);
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle Ben-Day halftone corner texture (Spider-Verse print depth) */}
      <div
        aria-hidden="true"
        className="halftone-corner pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-20 sm:h-96 sm:w-96"
      />

      {/* Interactive Verlet physics corner spider-web */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-56 w-56 sm:h-72 sm:w-72"
      >
        <VerletCornerWeb corner="top-right" className="h-full w-full" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hanging Creator ID Card with Pendulum Swing & Spider-Sense Pulse */}
          <div
            className={`reveal-up ${visible ? 'reveal-visible' : ''} flex justify-center lg:col-span-5 lg:justify-start`}
          >
            <div
              onMouseEnter={() => setCardHovered(true)}
              onMouseLeave={() => setCardHovered(false)}
              onFocus={() => setCardHovered(true)}
              onBlur={() => setCardHovered(false)}
              tabIndex={0}
              aria-label="Sohan Jana creator profile card"
              className="group relative flex w-full max-w-[340px] flex-col items-center pt-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-xl"
            >
              {/* Thin vertical silk strand anchoring the swinging card */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 h-11 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[var(--accent-link)]/60 to-[var(--text-main)]/85"
              />
              <span
                aria-hidden="true"
                className="absolute top-10 left-1/2 z-20 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-link)] bg-[var(--bg-page)]"
              />

              {/* Spider-Sense radiating impulse lines around card crest on hover/focus */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 70"
                fill="none"
                className={`spider-on-twos pointer-events-none absolute -top-2 left-1/2 z-10 h-14 w-48 -translate-x-1/2 text-[var(--accent-link)] transition-opacity duration-200 ${
                  cardHovered ? 'opacity-100 spider-sense-burst' : 'opacity-0'
                }`}
              >
                <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M40 52 L24 38 L34 32 L18 16" />
                  <path d="M68 38 L58 20 L66 15 L56 4" />
                  <path d="M152 38 L162 20 L154 15 L164 4" />
                  <path d="M180 52 L196 38 L186 32 L202 16" />
                </g>
              </svg>

              {/* Swinging Card */}
              <div
                className={`web-pendulum relative w-full overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 transition-[border-color,box-shadow] duration-300 group-hover:border-[var(--border-strong)] ${
                  cardHovered ? 'shadow-[0_22px_48px_-18px_var(--glow-soft)]' : ''
                }`}
              >
                {/* Faint comic halftone overlay on bottom-right edge */}
                <div
                  aria-hidden="true"
                  className="halftone-corner pointer-events-none absolute bottom-0 right-0 h-28 w-28 opacity-25 rotate-90"
                />

                <div className="relative z-10 flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)]/70 pb-4">
                    <div>
                      <p className="font-mono text-[11px] tabular-nums text-[var(--accent-link)]">
                        CREATOR · 01
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text-main)]">
                        Sohan Jana
                      </h3>
                    </div>
                    {/* Minimal stylized geometric spider-web monogram */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] font-display text-base font-bold text-[var(--accent-link)]">
                      SJ
                    </div>
                  </div>

                  <p className="text-sm leading-[1.65] text-[var(--text-muted)]">
                    Turning rough curiosity into responsive, interactive websites with real personality — tested directly in the browser until every frame feels right.
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)]/60 pt-3 font-mono text-[11px] text-[var(--text-muted)]">
                    <span>Print finish</span>
                    <div
                      role="group"
                      aria-label="Comic print finish"
                      className="flex items-center gap-2.5"
                    >
                      {PRINT_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectPrintMode(m.id);
                          }}
                          aria-pressed={printMode === m.id}
                          className={`py-0.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm ${
                            printMode === m.id
                              ? 'text-[var(--accent-link)] underline underline-offset-4 font-semibold'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Bio & Hairline Highlights */}
          <div
            className={`reveal-up ${visible ? 'reveal-visible' : ''} flex flex-col gap-6 lg:col-span-7`}
            style={{ transitionDelay: '90ms' }}
          >
            <div className="flex flex-col gap-4">
              <GreetingSpiderMan visible={visible} />

              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-[var(--accent-link)]">
                  About
                </p>
                <h2 className="chromatic-hover font-display text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-main)]">
                  Behind the{' '}
                  <em className="type-italic-accent type-flourish">webs.</em>
                </h2>
              </div>
            </div>

            <div className="flex max-w-[60ch] flex-col gap-4 text-base leading-[1.72] text-[var(--text-muted)]">
              <p>
                I&apos;m Sohan Jana — an independent web builder who loves turning fresh ideas into interactive sites that actually feel fun to explore. Rather than shipping flat templates, I pair strong typography, responsive layouts, and playful motion with modern AI workflows to iterate rapidly and ship fast.
              </p>
              <p>
                Every project starts with one unmistakable hook — whether it&apos;s an interactive 3D care simulator, a supercar compare room, or a live globe of world clocks — and gets polished across phones, tablets, and desktops until the details click.
              </p>
            </div>

            {/* Clean hairline-divided highlights grid (zero pill enclosures) */}
            <dl className="mt-2 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[var(--border-color)]/70 pt-6 sm:grid-cols-2">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 border-b border-[var(--border-color)]/45 pb-3"
                >
                  <dt className="font-mono text-[11px] text-[var(--accent-link)]">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text-main)]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
