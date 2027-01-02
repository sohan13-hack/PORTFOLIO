import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import { LAST_UPDATED_DATE } from '../data/portfolioData';
import { CookieConsentStatus } from '../utils/analytics';
import { ConfirmModal } from './ConfirmModal';
import { PasswordInput } from './PasswordInput';

interface PrivacyPolicyViewProps {
  consent: CookieConsentStatus;
  onResetConsent: () => void;
  onAcceptConsent: () => void;
  onGoHome: () => void;
}

export function PrivacyPolicyView({
  consent,
  onResetConsent,
  onAcceptConsent,
  onGoHome,
}: PrivacyPolicyViewProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passError, setPassError] = useState<string | undefined>(undefined);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const verifyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current !== null) {
        window.clearTimeout(verifyTimerRef.current);
      }
    };
  }, []);

  const handlePasscodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPassSuccess(null);
    if (passcode.trim().length < 4) {
      setPassError('Error: Enter at least 4 characters to check lab preview status.');
      return;
    }
    setPassError(undefined);
    setVerifying(true);
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
    }
    verifyTimerRef.current = window.setTimeout(() => {
      setVerifying(false);
      setPassSuccess('Private preview check ready — set preview codes on your backend when enabled.');
      setPasscode('');
      verifyTimerRef.current = null;
    }, 350);
  };

  return (
    <main id="main-content" className="mx-auto max-w-[960px] px-4 py-8 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-5 font-mono text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            <span>Back to portfolio</span>
          </button>

          <span className="font-mono text-xs text-[var(--text-muted)]">
            Last updated: {LAST_UPDATED_DATE}
          </span>
        </div>

        <article className="flex flex-col gap-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-[var(--accent-icon)]" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-3xl">
              Privacy Policy &amp; Cookie Settings
            </h1>
          </div>

          <section className="flex flex-col gap-2">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              1. Analytics &amp; Cookie Consent
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Analytics scripts remain disabled until you click Accept on the cookie banner. Your theme preference
              (dark or light mode) is stored locally in browser storage so the page loads without flashing the wrong colors.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              2. Session UTM Attribution
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Campaign tags (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, and `utm_content`) are read from the page URL during your active browser session so contact notes record which campaign brought you here.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
              3. Paper Plane Messages
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Messages submitted via the Paper Plane Message Box are validated on the server and handed off directly to your email app so you can send your note straight to Sohan Jana.
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[var(--accent-link)]">
                CURRENT CONSENT STATUS
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--text-main)]">
                {consent === 'accepted'
                  ? 'Accepted (Analytics enabled when configured)'
                  : consent === 'declined'
                  ? 'Declined (Analytics scripts blocked)'
                  : 'Not set yet (Banner visible)'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {consent !== 'accepted' && (
                <button
                  type="button"
                  onClick={onAcceptConsent}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full cherry-pill-btn px-5 font-display text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  Accept cookies
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-5 font-mono text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <RotateCcw className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                <span>Reset consent</span>
              </button>
            </div>
          </div>

          {/* Client Preview Passcode Utility with Accessible Password Visibility Toggle */}
          <form
            onSubmit={handlePasscodeSubmit}
            noValidate
            className="flex flex-col gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4"
          >
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                Private Reviewer Passcode Check
              </h2>
            </div>
            <PasswordInput
              id="reviewer-passcode"
              label="Reviewer Passcode"
              value={passcode}
              onChange={(val) => {
                setPasscode(val);
                if (passError) setPassError(undefined);
              }}
              error={passError}
              placeholder="Enter preview passcode"
            />
            {passSuccess && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--success-bg)',
                  borderColor: 'var(--success-border)',
                  color: 'var(--success-text)',
                }}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success-icon)' }} aria-hidden="true" />
                <span>{passSuccess}</span>
              </p>
            )}
            <button
              type="submit"
              disabled={verifying}
              className="inline-flex min-h-[44px] self-start items-center justify-center gap-2 rounded-full cherry-pill-btn px-5 font-display text-xs font-bold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {verifying && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              )}
              <span>{verifying ? 'Checking...' : 'Check passcode'}</span>
            </button>
          </form>
        </article>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset cookie preference?"
        description="Clearing your saved preference immediately disables analytics tracking and shows the cookie consent banner again."
        confirmLabel="Reset preference"
        destructive
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetConsent();
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </main>
  );
}
