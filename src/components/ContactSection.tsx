import { ArrowUpRight, Code2, Mail, Phone } from 'lucide-react';
import { CONTACT_CONFIG } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';
import { CopyButton } from './CopyButton';
import { PaperPlaneMessageBox } from './PaperPlaneMessageBox';

export function ContactSection() {
  const sampleCampaignUrl = `${CONTACT_CONFIG.siteUrl}/?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio_launch`;

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-[var(--border-color)] py-6 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-80 w-[680px] max-w-full -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background: 'radial-gradient(ellipse at center, var(--glow-soft) 0%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex max-w-4xl flex-col gap-2">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-link)] uppercase">
            Contact
          </p>
          <h2 className="font-display text-[clamp(1.75rem,6.5vw,5.25rem)] font-black leading-[1.04] tracking-[-0.04em] text-[var(--text-main)]">
            Let&apos;s build something.
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-12 lg:gap-8">
          {/* Direct Contact Details + Clickable Links + Copy Buttons */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* Email Card (mailto: link + CopyButton) */}
            <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] sm:p-6">
              <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                <span>Email {CONTACT_CONFIG.isEmailTodo ? '(TODO: set VITE_CONTACT_EMAIL)' : ''}</span>
                <Mail className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${CONTACT_CONFIG.email}`}
                  className="font-display text-base font-bold text-[var(--accent-link)] underline-offset-4 hover:underline break-all sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {CONTACT_CONFIG.email}
                </a>

                <CopyButton
                  text={CONTACT_CONFIG.email}
                  ariaLabel="Copy email address"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'email' })}
                />
              </div>
            </div>

            {/* Phone Card (clickable international tel: link + CopyButton) */}
            <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] sm:p-6">
              <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                <span>Phone {CONTACT_CONFIG.isPhoneTodo ? '(TODO: set VITE_CONTACT_PHONE_HREF)' : ''}</span>
                <Phone className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`tel:${CONTACT_CONFIG.phoneHref}`}
                  className="font-display text-base font-bold text-[var(--accent-link)] underline-offset-4 hover:underline sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {CONTACT_CONFIG.phoneDisplay}
                </a>

                <CopyButton
                  text={CONTACT_CONFIG.phoneHref}
                  ariaLabel="Copy phone number"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'phone' })}
                />
              </div>
            </div>

            {/* GitHub Card */}
            <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] sm:p-6">
              <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                <span>GitHub {CONTACT_CONFIG.isGithubTodo ? '(TODO: set VITE_GITHUB_URL)' : ''}</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={CONTACT_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display text-base font-bold text-[var(--accent-link)] underline-offset-4 hover:underline break-all sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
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

            {/* Share & Campaign UTM Snippet Card with CopyButton */}
            <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
                <span>Campaign Share URL</span>
                <Code2 className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              </div>
              <pre className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-main)]">
                <code>{sampleCampaignUrl}</code>
              </pre>
              <div className="flex justify-end">
                <CopyButton
                  text={sampleCampaignUrl}
                  label="Copy link"
                  ariaLabel="Copy tagged portfolio share URL"
                  onCopied={() => trackEvent('copy_contact_detail', { target: 'share_url' })}
                />
              </div>
            </div>
          </div>

          {/* Paper Plane Message Box */}
          <PaperPlaneMessageBox />
        </div>
      </div>
    </section>
  );
}
