import { RIBBON_TOOLS } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function ToolkitSection() {
  const { ref, visible } = useScrollReveal();

  return (
    <section
      id="toolkit"
      className="border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      {/* Editorial Marquee Ribbon (pauses gently on hover) */}
      <div
        aria-label="AI tools ribbon"
        className="marquee-wrap relative overflow-hidden border-y border-[var(--border-color)]/70 bg-[var(--bg-surface)]/55 py-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-24"
          style={{
            background: 'linear-gradient(90deg, var(--bg-page) 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-24"
          style={{
            background: 'linear-gradient(270deg, var(--bg-page) 0%, transparent 100%)',
          }}
        />

        <div className="flex w-max animate-marquee items-center">
          {[0, 1].map((loopIndex) => (
            <div
              key={loopIndex}
              aria-hidden={loopIndex === 1}
              className="flex shrink-0 items-center"
            >
              {RIBBON_TOOLS.map((tool, toolIdx) => (
                <div key={`${loopIndex}-${tool}`} className="flex items-center">
                  <span
                    className={`px-5 font-display text-xl tracking-[-0.015em] sm:px-9 sm:text-2xl ${
                      toolIdx % 2 === 1
                        ? 'italic font-medium text-[var(--accent-link)]'
                        : 'font-semibold text-[var(--text-main)]'
                    }`}
                  >
                    {tool}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-sm text-[var(--text-muted)]/60"
                  >
                    —
                  </span>
                </div>
              ))}
              {RIBBON_TOOLS.map((tool, toolIdx) => (
                <div key={`${loopIndex}-dup-${tool}`} className="flex items-center">
                  <span
                    className={`px-5 font-display text-xl tracking-[-0.015em] sm:px-9 sm:text-2xl ${
                      toolIdx % 2 === 0
                        ? 'italic font-medium text-[var(--text-muted)]'
                        : 'font-semibold text-[var(--text-main)]/85'
                    }`}
                  >
                    {tool}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-sm text-[var(--text-muted)]/60"
                  >
                    —
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Toolkit Statement */}
      <div
        ref={ref}
        className={`reveal-up ${visible ? 'reveal-visible' : ''} mx-auto mt-12 max-w-[1280px] px-4 sm:mt-16 sm:px-6 lg:px-10`}
      >
        <div className="flex max-w-4xl flex-col gap-3">
          <p className="text-sm font-medium text-[var(--accent-link)]">
            Toolkit
          </p>
          <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.85rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-[var(--text-main)]">
            I make websites with the help of Claude, Gemini, ChatGPT and Google AI Studio.
          </h2>
        </div>
      </div>
    </section>
  );
}
