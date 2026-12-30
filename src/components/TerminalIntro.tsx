import { useEffect, useState } from 'react';

interface TerminalIntroProps {
  onComplete: () => void;
}

const TARGET_COMMAND = '> build me something legendary';

export function TerminalIntro({ onComplete }: TerminalIntroProps) {
  const [typedLength, setTypedLength] = useState(0);
  const [isBursting, setIsBursting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    let count = 0;
    let burstTimer: number | null = null;
    let doneTimer: number | null = null;

    const typeInterval = window.setInterval(() => {
      count += 1;
      setTypedLength(count);

      if (count >= TARGET_COMMAND.length) {
        window.clearInterval(typeInterval);
        burstTimer = window.setTimeout(() => {
          setIsBursting(true);
          doneTimer = window.setTimeout(() => {
            onComplete();
          }, 400);
        }, 220);
      }
    }, 24);

    const hardTimeout = window.setTimeout(() => {
      onComplete();
    }, 2100);

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKey);

    return () => {
      window.clearInterval(typeInterval);
      if (burstTimer !== null) window.clearTimeout(burstTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
      window.clearTimeout(hardTimeout);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Opening terminal intro"
      onClick={onComplete}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-page)] px-4 ${
        isBursting ? 'animate-intro-burst pointer-events-none' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, var(--glow-soft) 0%, transparent 72%)',
        }}
      />

      <div
        className="relative w-full max-w-xl rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6"
        style={{ boxShadow: '0 24px 64px -16px var(--glow-soft)' }}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
          <span className="font-mono text-xs text-[var(--text-muted)]">sohan.studio</span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onComplete();
            }}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Skip
          </button>
        </div>

        <div className="mt-4 min-h-[3.5rem] font-mono text-sm leading-relaxed text-[var(--text-main)] sm:text-lg">
          <span className="text-[var(--accent-link)]">{TARGET_COMMAND.slice(0, 1)}</span>
          <span>{TARGET_COMMAND.slice(1, typedLength)}</span>
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-5 w-2 translate-y-0.5 bg-[var(--btn-primary)] animate-caret"
          />
        </div>
      </div>
    </div>
  );
}
