import { Suspense, lazy } from 'react';
import { ArrowDown } from 'lucide-react';
import { PortalBackdrop } from './PortalBackdrop';
import { SpideyEyesBadge } from './SpideyEyesBadge';

const ParticleSphereCanvas = lazy(() =>
  import('./ParticleSphereCanvas').then((mod) => ({
    default: mod.ParticleSphereCanvas,
  }))
);

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden py-12 sm:py-20 lg:py-24"
    >
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Typographic Focal Anchor */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="flex flex-col gap-3">
              <p className="hero-stagger-1 text-sm font-medium text-[var(--accent-link)]">
                Independent web builder · Vibe coder
              </p>

              <h1 className="overflow-hidden font-display text-[clamp(2.85rem,7.2vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-[var(--text-main)]">
                <span className="type-mask-reveal">
                  Sohan Jana<span className="text-[var(--accent-link)]">.</span>
                </span>
              </h1>

              <p className="hero-stagger-3 font-display text-[clamp(1.35rem,2.6vw,2.15rem)] font-medium leading-[1.22] tracking-[-0.015em] text-[var(--text-main)]/90">
                I turn ideas into{' '}
                <em className="type-italic-accent type-flourish flourish-active chromatic-hover">
                  crafted
                </em>{' '}
                websites.
              </p>
            </div>

            <p className="hero-stagger-3 max-w-[54ch] text-base leading-[1.68] text-[var(--text-muted)] sm:text-[17px]">
              Designing and shipping bold, interactive web experiences straight from curiosity to live URL.
            </p>

            <div className="hero-stagger-4 flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg cherry-pill-btn px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
              >
                <span>See my work</span>
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <SpideyEyesBadge />
            </div>
          </div>

          {/* Interactive 3D Particle Sphere framed inside Spider-Verse Portal Rings */}
          <div className="hero-stagger-3 flex flex-col gap-3 lg:col-span-5">
            <div className="relative">
              <PortalBackdrop />
              <div className="relative z-10">
                <Suspense
                  fallback={
                    <div className="flex h-[280px] w-full items-center justify-center sm:h-[380px] lg:h-[460px]">
                      <div className="h-48 w-48 rounded-full border border-[var(--border-color)]/60 sm:h-64 sm:w-64" />
                    </div>
                  }
                >
                  <ParticleSphereCanvas />
                </Suspense>
              </div>
            </div>
            <p className="text-center text-xs text-[var(--text-muted)]">
              Drag or glide across the sphere to interact
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
