import { RIBBON_TOOLS } from '../data/portfolioData';

export function ToolkitSection() {
  return (
    <section
      id="toolkit"
      className="border-t border-[var(--border-color)] py-6 sm:py-24 lg:py-28"
    >
      {/* Scrolling AI Ribbon */}
      <div
        aria-label="AI tools ribbon"
        className="relative overflow-hidden border-y border-[var(--border-color)] bg-[var(--bg-surface)] py-4"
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
              {RIBBON_TOOLS.map((tool) => (
                <div key={`${loopIndex}-${tool}`} className="flex items-center">
                  <span className="px-4 font-display text-lg font-bold tracking-tight text-[var(--text-main)] sm:px-8 sm:text-2xl">
                    {tool}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-base text-[var(--accent-icon)]"
                  >
                    •
                  </span>
                </div>
              ))}
              {RIBBON_TOOLS.map((tool) => (
                <div key={`${loopIndex}-dup-${tool}`} className="flex items-center">
                  <span className="px-4 font-display text-lg font-bold tracking-tight text-[var(--text-muted)] sm:px-8 sm:text-2xl">
                    {tool}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-base text-[var(--accent-icon)]"
                  >
                    •
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Clear Toolkit Statement aligned to 16px side margin */}
      <div className="mx-auto mt-6 max-w-[1280px] px-4 sm:mt-16 sm:px-6 lg:px-10">
        <div className="flex max-w-4xl flex-col gap-2">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-link)] uppercase">
            AI Toolkit
          </p>
          <h2 className="font-display text-[clamp(1.5rem,3.6vw,3rem)] font-bold leading-[1.16] tracking-[-0.02em] text-[var(--text-main)]">
            I make websites with the help of Claude, Gemini, ChatGPT and Google AI Studio.
          </h2>
        </div>
      </div>
    </section>
  );
}
