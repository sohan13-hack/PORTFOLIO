import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const { ref, visible } = useScrollReveal();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      <div
        ref={ref}
        className={`reveal-up ${visible ? 'reveal-visible' : ''} mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10`}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <p className="text-sm font-medium text-[var(--accent-link)]">
              FAQ
            </p>
            <h2 className="font-display text-[clamp(1.75rem,3.6vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[var(--text-main)]">
              Common{' '}
              <em className="type-italic-accent type-flourish">questions.</em>
            </h2>
            <p className="max-w-md text-base leading-[1.65] text-[var(--text-muted)]">
              Straight answers on how these sites are designed, tested, and shared.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-color)]/75 border-y border-[var(--border-color)]/75 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-button-${item.id}`;

              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-medium text-[var(--text-main)] transition-colors hover:text-[var(--accent-link)] sm:text-[19px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 text-[var(--accent-icon)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    data-open={isOpen}
                    className="faq-panel"
                  >
                    <div className="faq-panel-inner">
                      <p className="pb-5 pr-8 text-[15px] leading-[1.68] text-[var(--text-muted)]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
