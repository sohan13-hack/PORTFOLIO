import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const STEP_DELIVERABLES: Record<string, string> = {
  idea: 'Output: One crisp sentence defining the hook, mood, and core interaction.',
  prompt: 'Output: Structured layout, color tokens, typography scale, and motion cues.',
  test: 'Output: Real-device checks across phones, tablets, laptops, and keyboard focus.',
  fix: 'Output: Tight contrast, fluid transitions, zero layout shift, and snappy load times.',
  launch: 'Output: Deployed live URL ready to share, preview, and explore right away.',
};

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [litIndex, setLitIndex] = useState(0);
  const { ref: headingRef, visible: headingVisible } = useScrollReveal();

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

      const viewportMid = window.innerHeight * 0.65;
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
      className="border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div
          ref={headingRef}
          className={`reveal-up ${headingVisible ? 'reveal-visible' : ''} flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between`}
        >
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-[var(--accent-link)]">
              Process
            </p>
            <h2 className="font-display text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-main)]">
              How every site{' '}
              <em className="type-italic-accent type-flourish">ships.</em>
            </h2>
          </div>

          <p className="text-sm text-[var(--text-muted)]">
            Idea · Prompt · Test · Fix · Launch
          </p>
        </div>

        {/* Hairline Editorial Timeline with sliding liquid symbiote node */}
        <div className="relative mt-10 sm:mt-14">
          <div
            aria-hidden="true"
            className="relative hidden lg:block h-px w-full bg-[var(--border-color)]/70 mb-7"
          >
            <div
              className="absolute inset-y-0 left-0 h-[2px] -top-[0.5px] bg-[var(--accent-link)] transition-[transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
              style={{
                width: '100%',
                transform: `scaleX(${progressPercent / 100})`,
              }}
            />
            <span
              className="symbiote-progress-node absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--btn-primary)] ring-4 ring-[var(--bg-page)]"
              style={{
                left: `${progressPercent}%`,
                boxShadow: '0 0 14px -2px var(--glow-soft)',
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-7">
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
                  aria-pressed={isCurrent}
                  className={`group flex min-h-[48px] flex-col items-start gap-2.5 border-t pt-5 text-left transition-colors duration-200 lg:border-t-0 lg:pt-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm ${
                    isLit
                      ? 'border-[var(--accent-link)]'
                      : 'border-[var(--border-color)]/70 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                      isLit ? 'text-[var(--accent-link)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {step.number}
                  </span>

                  <h3
                    className={`font-display text-xl font-semibold tracking-[-0.015em] transition-colors duration-200 ${
                      isLit ? 'text-[var(--text-main)]' : 'text-[var(--text-main)]/75 group-hover:text-[var(--text-main)]'
                    }`}
                  >
                    {step.label}
                  </h3>

                  <p className="text-sm leading-[1.6] text-[var(--text-muted)]">
                    {step.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Spotlight Strip */}
          <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border-color)]/65 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] tabular-nums text-[var(--accent-link)]">
                Stage {WORKFLOW_STEPS[litIndex].number} · {WORKFLOW_STEPS[litIndex].label}
              </span>
              <p className="text-sm text-[var(--text-main)]">
                {STEP_DELIVERABLES[WORKFLOW_STEPS[litIndex].id]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLitIndex((prev) => (prev + 1) % WORKFLOW_STEPS.length)}
              className="group/next inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[var(--border-color)] bg-transparent px-4 py-1.5 font-mono text-xs text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-bg)] sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <span>
                {litIndex === WORKFLOW_STEPS.length - 1 ? 'Restart from 01' : `Next: ${WORKFLOW_STEPS[litIndex + 1].label}`}
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 text-[var(--accent-link)] transition-transform duration-150 group-hover/next:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
