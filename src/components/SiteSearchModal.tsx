import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { SearchEntry, searchSiteIndex } from '../utils/siteHelpers';

interface SiteSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: string) => void;
}

export function SiteSearchModal({ open, onClose, onNavigate }: SiteSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchSiteIndex(query), [query]);

  useEffect(() => {
    if (!open) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSelect = (entry: SearchEntry) => {
    onNavigate(entry.target);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-search-title"
      style={{ backgroundColor: 'var(--overlay-backdrop)' }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 sm:pt-20 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-color)]">
          <h2 id="site-search-title" className="font-display text-lg font-bold text-[var(--text-main)]">
            Search Sohan Jana Portfolio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close site search"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">
          <label htmlFor="global-site-search" className="sr-only">
            Search across pages, headings, projects, FAQs, and sections
          </label>
          <div className="flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-input)] px-4 focus-within:border-[var(--focus-ring)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]/40">
            <Search className="h-4 w-4 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
            <input
              ref={inputRef}
              id="global-site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, tools, FAQ, process, privacy..."
              className="min-h-[44px] w-full min-w-0 bg-transparent text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)]/75 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--accent-icon)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 max-h-[55vh] overflow-y-auto" aria-live="polite">
          {results.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {results.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(entry)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-3 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[var(--btn-secondary-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-link)]">
                          {entry.category}
                        </span>
                        <span className="truncate font-display text-sm font-bold text-[var(--text-main)]">
                          {entry.title}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                        {entry.snippet}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-6 text-center">
              <p className="font-display text-base font-bold text-[var(--text-main)]">
                No results found for &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Try searching for Planet Bloom, Apex Exotics, TimeVerse, FAQ, Contact, or Privacy.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
