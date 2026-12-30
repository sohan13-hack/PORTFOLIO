import { useEffect, useRef, useState } from 'react';
import { WORKFLOW_STEPS } from '../data/portfolioData';

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [litIndex, setLitIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setLitIndex(WORKFLOW_STEPS.length - 1);
      return;
    }

    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const viewportMid = window.innerHeight * 0.62;
      let highestLit = 0;

      stepRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          highestLit = Math.max(highestLit, idx);
        }
      });

      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.bottom <= window.innerHeight * 0.85) {
        highestLit = WORKFLOW_STEPS.length - 1;
      }

      setLitIndex((prev) => Math.max(prev, highestLit));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const progressPercent = (litIndex / (WORKFLOW_STEPS.length - 1)) * 100;

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-t border-[var(--border-color)] py-6 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-link)] uppercase">
              Process
            </p>
            <h2 className="font-display text-[clamp(1.65rem,4vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-main)]">
              How every site ships.
            </h2>
          </div>

          <p className="font-mono text-xs text-[var(--text-muted)] sm:text-sm">
            Idea &gt; Prompt &gt; Test &gt; Fix &gt; Launch
          </p>
        </div>

        <div className="relative mt-4 sm:mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-8 left-6 right-6 h-[2px] bg-[var(--border-color)]"
          >
            <div
              className="h-full transition-all duration-300 ease-out"
              style={{
                width: `${progressPercent}%`,
                background: 'linear-gradient(90deg, var(--btn-primary), var(--accent-link))',
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isLit = idx <= litIndex;
              const isCurrent = idx === litIndex;

              return (
                <button
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setLitIndex(idx)}
                  style={{
                    boxShadow: isCurrent
                      ? '0 16px 36px -14px var(--glow-soft)'
                      : 'none',
                  }}
                  className={`relative flex min-h-[48px] flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition-all duration-300 sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                    isLit
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex w-full flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isLit ? 'text-[var(--accent-link)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {step.number}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 ${
                          isCurrent
                            ? 'bg-[var(--btn-primary)]'
                            : isLit
                            ? 'bg-[var(--accent-link)]'
                            : 'bg-[var(--border-color)]'
                        }`}
                      />
                    </div>

                    <h3 className="font-display text-lg font-bold text-[var(--text-main)] sm:text-xl">
                      {step.label}
                    </h3>

                    <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                      {step.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
