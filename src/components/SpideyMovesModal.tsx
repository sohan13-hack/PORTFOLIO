import { useEffect } from 'react';
import { Sparkles, X, Zap } from 'lucide-react';

interface SpideyMovesModalProps {
  open: boolean;
  onClose: () => void;
}

const MOVES = [
  {
    key: 'Click',
    label: 'Shoot a silk web strand',
    action: () => {
      window.dispatchEvent(new CustomEvent('sohan:spider-sense'));
    },
    actionLabel: 'Pulse sense',
  },
  {
    key: 'Double-click',
    label: 'Comic onomatopoeia burst (THWIP! / ZAP!)',
    action: () => {
      window.dispatchEvent(
        new CustomEvent('sohan:venom-strike', {
          detail: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42 },
        })
      );
    },
    actionLabel: 'Spark arc',
  },
  {
    key: 'G key',
    label: 'Trigger Spider-Verse dimension glitch slice',
    action: () => {
      window.dispatchEvent(new CustomEvent('sohan:dimension-glitch'));
    },
    actionLabel: 'Glitch now',
  },
  {
    key: 'Whip cursor',
    label: 'Flash corner Spider-Sense impulse rays',
    action: () => {
      window.dispatchEvent(new CustomEvent('sohan:spider-sense'));
    },
    actionLabel: 'Test sense',
  },
  {
    key: 'Print mode',
    label: 'Switch Clean, Halftone, or Noir Ink in About card',
    action: null,
    actionLabel: '',
  },
];

export function SpideyMovesModal({ open, onClose }: SpideyMovesModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spidey-moves-title"
      style={{ backgroundColor: 'var(--overlay-backdrop)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="halftone-wipe-overlay" />

        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)]/70 pb-4">
          <div className="flex flex-col gap-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-link)] uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive controls</span>
            </p>
            <h2
              id="spidey-moves-title"
              className="font-display text-2xl font-semibold text-[var(--text-main)]"
            >
              Spidey moves
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Spidey moves guide"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-main)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-[var(--border-color)]/60">
          {MOVES.map((m) => (
            <li
              key={m.key}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-xs font-semibold text-[var(--accent-link)]">
                  {m.key}
                </span>
                <span className="text-[var(--text-muted)]">{m.label}</span>
              </div>

              {m.action && (
                <button
                  type="button"
                  onClick={() => {
                    m.action();
                    onClose();
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-transparent px-3 font-mono text-[11px] text-[var(--text-main)] transition-colors hover:border-[var(--accent-link)] hover:text-[var(--accent-link)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  <span>{m.actionLabel}</span>
                </button>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-4 border-t border-[var(--border-color)]/60 pt-3 font-mono text-[11px] text-[var(--text-muted)]">
          Press <span className="text-[var(--accent-link)]">?</span> anytime to toggle this guide.
        </p>
      </div>
    </div>
  );
}
