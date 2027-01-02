import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Scale } from 'lucide-react';
import { copyTextWithFallback } from '../utils/siteHelpers';

interface LicenseViewProps {
  onGoHome: () => void;
}

export function buildMitLicenseText(year: number): string {
  return `MIT License

Copyright (c) ${year} Sohan Jana

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;
}

export function LicenseView({ onGoHome }: LicenseViewProps) {
  const currentYear = new Date().getFullYear();
  const licenseText = buildMitLicenseText(currentYear);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextWithFallback(licenseText);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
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

          <span className="font-mono text-xs text-[var(--accent-link)]">
            Open Source · MIT
          </span>
        </div>

        <article className="flex flex-col gap-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Scale className="h-6 w-6 text-[var(--accent-icon)]" aria-hidden="true" />
              <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-3xl">
                MIT License
              </h1>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[var(--success-icon)]" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                  <span>Copy license</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            This portfolio is open source under the permissive MIT License. You are free to inspect, reuse, modify, and share the code with attribution.
          </p>

          <pre className="overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 font-mono text-xs leading-relaxed text-[var(--text-main)] whitespace-pre-wrap sm:p-6 sm:text-sm">
            {licenseText}
          </pre>
        </article>
      </div>
    </main>
  );
}
