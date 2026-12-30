import { Suspense, lazy } from 'react';
import { ArrowDown, RotateCcw } from 'lucide-react';

const ParticleSphereCanvas = lazy(() =>
  import('./ParticleSphereCanvas').then((mod) => ({
    default: mod.ParticleSphereCanvas,
  }))
);

interface HeroProps {
  onReplayIntro: () => void;
}

export function Hero({ onReplayIntro }: HeroProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden py-6 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[680px] max-w-full -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background: 'radial-gradient(ellipse at center, var(--glow-soft) 0%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Typographic Focal Anchor */}
          <div className="flex flex-col gap-4 lg:col-span-7 animate-hero-rise">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs font-medium tracking-[0.18em] text-[var(--accent-link)] uppercase sm:text-sm">
                Vibe Coder
              </p>

              <h1 className="font-display text-[clamp(2rem,8.5vw,6.2rem)] font-black leading-[0.96] tracking-[-0.04em] hero-moving-gradient">
                SOHAN JANA
              </h1>

              <p className="font-display text-[clamp(1.25rem,3vw,2.35rem)] font-bold leading-[1.2] tracking-[-0.02em] text-[var(--text-main)]">
                I turn ideas into websites.
              </p>
            </div>

            <p className="max-w-lg text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Designing and shipping bold, interactive web experiences straight from curiosity to live URL.
            </p>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <a
                href="#projects"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full cherry-pill-btn px-6 py-2 font-display text-sm font-bold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
              >
                <span>See my work</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-6 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <RotateCcw className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                <span>Replay intro</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D Particle Sphere */}
          <div className="flex flex-col gap-2 lg:col-span-5">
            <Suspense
              fallback={
                <div className="flex h-[280px] w-full items-center justify-center sm:h-[380px] lg:h-[480px]">
                  <div
                    className="h-56 w-56 rounded-full opacity-50 blur-2xl sm:h-72 sm:w-72"
                    style={{
                      background:
                        'radial-gradient(circle at 38% 35%, var(--glow-ambient), var(--glow-soft) 55%, transparent 74%)',
                    }}
                  />
                </div>
              }
            >
              <ParticleSphereCanvas />
            </Suspense>
            <p className="text-center font-mono text-xs text-[var(--text-muted)]">
              Move cursor or drag across the sphere to interact
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
