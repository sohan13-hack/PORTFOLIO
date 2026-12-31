import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { buildContactMailtoHref, CONTACT_CONFIG } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { trackEvent } from '../utils/analytics';
import { CopyButton } from './CopyButton';
import { PaperPlaneMessageBox, SentMessagePayload } from './PaperPlaneMessageBox';

export function ContactSection() {
  const { ref, visible } = useScrollReveal();
  const emailRowRef = useRef<HTMLDivElement>(null);
  const [lastSent, setLastSent] = useState<SentMessagePayload | null>(null);
  const [emailHighlighted, setEmailHighlighted] = useState(false);

  useEffect(() => {
    if (!emailHighlighted) return;
    const timer = window.setTimeout(() => setEmailHighlighted(false), 6000);
    return () => window.clearTimeout(timer);
  }, [emailHighlighted]);

  const handleMessageSent = (payload: SentMessagePayload) => {
    setLastSent(payload);
    setEmailHighlighted(true);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    emailRowRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const emailHref = lastSent
    ? buildContactMailtoHref(lastSent.from, lastSent.message, lastSent.receiptId)
    : buildContactMailtoHref();

  return (
    <section
      id="contact"
      className="relative border-t border-[var(--border-color)]/70 py-14 sm:py-24 lg:py-28"
    >
      <div
        ref={ref}
        className={`reveal-up ${visible ? 'reveal-visible' : ''} relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10`}
      >
        <div className="flex max-w-4xl flex-col gap-3">
          <p className="text-sm font-medium text-[var(--accent-link)]">
            Contact
          </p>
          <h2 className="font-display text-[clamp(2rem,5.5vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[var(--text-main)]">
            Let&apos;s build{' '}
            <em className="type-italic-accent type-flourish">something.</em>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* Calm Hairline-Divided Contact Index: Email & GitHub */}
          <div className="flex flex-col divide-y divide-[var(--border-color)]/75 border-y border-[var(--border-color)]/75 lg:col-span-5 lg:self-start">
            {/* Email Row */}
            <div
              id="contact-email"
              ref={emailRowRef}
              className={`flex flex-col gap-2 py-5 transition-colors duration-300 ${
                emailHighlighted
                  ? 'rounded-xl bg-[var(--bg-surface)] px-3 ring-1 ring-[var(--accent-link)]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  {lastSent ? 'Email · Message attached' : 'Email'}
                </span>
                <Mail className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={emailHref}
                  className="editorial-link font-display text-lg font-medium text-[var(--accent-link)] break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {CONTACT_CONFIG.email}
                </a>

                <CopyButton
                  text={CONTACT_CONFIG.email}
                  ariaLabel="Copy email address"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'email' })}
                />
              </div>

              {lastSent && (
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  Ready for {lastSent.from}: click the email above to compose with your note pre-filled.
                </p>
              )}
            </div>

            {/* GitHub Row */}
            <div className="flex flex-col gap-2 py-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={CONTACT_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link font-display text-lg font-medium text-[var(--accent-link)] break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {CONTACT_CONFIG.githubUrl}
                </a>

                <CopyButton
                  text={CONTACT_CONFIG.githubUrl}
                  ariaLabel="Copy GitHub profile link"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'github' })}
                />
              </div>
            </div>
          </div>

          {/* Paper Plane Message Box */}
          <PaperPlaneMessageBox onMessageSent={handleMessageSent} />
        </div>
      </div>
    </section>
  );
}
