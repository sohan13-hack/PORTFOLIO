import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { CONTACT_CONFIG } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { trackEvent } from '../utils/analytics';
import { CopyButton } from './CopyButton';
import { PaperPlaneMessageBox } from './PaperPlaneMessageBox';

export function ContactSection() {
  const sampleCampaignUrl = `${CONTACT_CONFIG.siteUrl}/?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio_launch`;
  const { ref, visible } = useScrollReveal();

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
          {/* Calm Hairline-Divided Contact Index */}
          <div className="flex flex-col divide-y divide-[var(--border-color)]/75 border-y border-[var(--border-color)]/75 lg:col-span-5 lg:self-start">
            {/* Email Row */}
            <div className="flex flex-col gap-2 py-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>Email</span>
                <Mail className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${CONTACT_CONFIG.email}`}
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

              {CONTACT_CONFIG.isEmailTodo && (
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  TODO: set VITE_CONTACT_EMAIL
                </p>
              )}
            </div>

            {/* Phone Row */}
            <div className="flex flex-col gap-2 py-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>Phone</span>
                <Phone className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`tel:${CONTACT_CONFIG.phoneHref}`}
                  className="editorial-link font-display text-lg font-medium text-[var(--accent-link)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {CONTACT_CONFIG.phoneDisplay}
                </a>

                <CopyButton
                  text={CONTACT_CONFIG.phoneHref}
                  ariaLabel="Copy phone number"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'phone' })}
                />
              </div>

              {CONTACT_CONFIG.isPhoneTodo && (
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  TODO: set VITE_CONTACT_PHONE_HREF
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

              {CONTACT_CONFIG.isGithubTodo && (
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  TODO: set VITE_GITHUB_URL
                </p>
              )}
            </div>

            {/* Share URL Row */}
            <div className="flex flex-col gap-3 py-5">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>Campaign share link</span>
                <CopyButton
                  text={sampleCampaignUrl}
                  label="Copy link"
                  ariaLabel="Copy tagged portfolio share URL"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'share_url' })}
                />
              </div>
              <pre className="rounded-lg border border-[var(--border-color)]/70 bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-main)]">
                <code>{sampleCampaignUrl}</code>
              </pre>
            </div>
          </div>

          {/* Paper Plane Message Box */}
          <PaperPlaneMessageBox />
        </div>
      </div>
    </section>
  );
}
