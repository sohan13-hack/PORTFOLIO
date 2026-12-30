import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/portfolioData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-t border-[var(--border-color)] py-6 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col gap-2 lg:col-span-5">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-link)] uppercase">
              FAQ
            </p>
            <h2 className="font-display text-[clamp(1.5rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--text-main)]">
              Common questions.
            </h2>
            <p className="max-w-md text-base leading-relaxed text-[var(--text-muted)]">
              Straight answers on how these sites are designed, tested, and shared.
            </p>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-button-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-colors duration-150 ${
                    isOpen
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-2xl p-4 text-left font-display text-base font-semibold text-[var(--text-main)] sm:px-6 sm:py-4 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 text-[var(--accent-icon)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[var(--border-color)] p-4 text-sm leading-relaxed text-[var(--text-muted)] sm:px-6 sm:py-4 sm:text-base"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
