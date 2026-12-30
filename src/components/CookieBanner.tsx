import { ShieldCheck } from 'lucide-react';
import { CookieConsentStatus } from '../utils/analytics';

interface CookieBannerProps {
  consent: CookieConsentStatus;
  onAccept: () => void;
  onDecline: () => void;
  onOpenPrivacy: () => void;
}

export function CookieBanner({
  consent,
  onAccept,
  onDecline,
  onOpenPrivacy,
}: CookieBannerProps) {
  if (consent !== null) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie preferences"
      style={{ boxShadow: '0 18px 48px -14px var(--glow-soft)' }}
      className="fixed right-4 bottom-20 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:right-6 sm:bottom-6 sm:left-6 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <p className="font-display text-sm font-bold text-[var(--text-main)]">
              Cookies &amp; Privacy
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
              Analytics scripts stay disabled until you accept. Read our{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="font-medium text-[var(--accent-link)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-5 font-mono text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Decline
          </button>

          <button
            type="button"
            onClick={onAccept}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full cherry-pill-btn px-5 font-display text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
