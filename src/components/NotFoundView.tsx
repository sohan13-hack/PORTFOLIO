import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { searchSiteIndex } from '../utils/siteHelpers';

interface NotFoundViewProps {
  onGoHome: () => void;
  onNavigateTarget: (target: string) => void;
}

const KEY_LINKS = [
  { label: 'AI Toolkit', target: '#toolkit' },
  { label: 'Projects', target: '#projects' },
  { label: 'Process', target: '#process' },
  { label: 'FAQ', target: '#faq' },
  { label: 'Contact', target: '#contact' },
  { label: 'Privacy Policy', target: '/privacy' },
];

export function NotFoundView({ onGoHome, onNavigateTarget }: NotFoundViewProps) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => (query.trim() ? searchSiteIndex(query) : []), [query]);

  return (
    <main
      id="main-content"
      className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-8 text-center"
    >
      <div
        className="flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-8"
        style={{ boxShadow: '0 20px 56px -16px var(--glow-soft)' }}
      >
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs font-medium tracking-[0.18em] text-[var(--accent-link)] uppercase">
            404 — Page not found
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-4xl">
            This route doesn&apos;t exist.
          </h1>
          <p className="text-base leading-relaxed text-[var(--text-muted)]">
            Search Sohan Jana&apos;s portfolio below or jump straight to a section.
          </p>
        </div>

        {/* 404 Site Search Box */}
        <div className="w-full text-left">
          <label htmlFor="notfound-search" className="sr-only">
            Search Sohan Jana portfolio
          </label>
          <div className="flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-input)] px-4 focus-within:border-[var(--focus-ring)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]/40">
            <Search className="h-4 w-4 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
            <input
              id="notfound-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, tools, FAQ, contact..."
              className="min-h-[44px] w-full min-w-0 bg-transparent text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)]/75 focus:outline-none"
            />
          </div>

          {query.trim() && (
            <div className="mt-3 flex flex-col gap-2" aria-live="polite">
              {results.length > 0 ? (
                results.slice(0, 4).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onNavigateTarget(entry.target)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-2 text-left text-sm text-[var(--text-main)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <span className="font-medium">{entry.title}</span>
                    <ArrowRight className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                  </button>
                ))
              ) : (
                <p className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-3 text-center text-sm text-[var(--text-muted)]">
                  No results found for &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Key Links */}
        <nav aria-label="Helpful links" className="flex flex-wrap justify-center gap-2">
          {KEY_LINKS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => onNavigateTarget(item.target)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 font-mono text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full cherry-pill-btn px-6 py-2 font-display text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to portfolio</span>
        </button>
      </div>
    </main>
  );
}
