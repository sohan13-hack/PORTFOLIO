import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextWithFallback } from '../utils/siteHelpers';

interface CopyButtonProps {
  text: string;
  label?: string;
  ariaLabel: string;
  onCopied?: () => void;
  className?: string;
}

export function CopyButton({
  text,
  label = 'Copy',
  ariaLabel,
  onCopied,
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(text);
    if (!ok) return;

    setCopied(true);
    onCopied?.();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${className}`}
    >
      {copied ? (
        <Check className="h-4 w-4 text-[var(--success-icon)]" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
      )}
      <span>{copied ? 'Copied!' : label}</span>
    </button>
  );
}
