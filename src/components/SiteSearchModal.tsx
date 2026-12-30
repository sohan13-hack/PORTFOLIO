import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { FAQ_ITEMS, PROJECTS, RIBBON_TOOLS, WORKFLOW_STEPS } from '../data/portfolioData';

interface SiteSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: string) => void;
}

interface FuzzySearchItem {
  id: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  target: string;
  isDefaultQuickJump?: boolean;
}

interface ScoredResult {
  item: FuzzySearchItem;
  score: number;
  matchedTags: string[];
}

const QUICK_TERMS = ['Planet Bloom', 'Apex Exotics', 'TimeVerse', '3D', 'FAQ', 'Contact'];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'my', 'your', 'to', 'for', 'of', 'in', 'on', 'at', 'me', 'i', 'is', 'are', 'and', 'or', 'with', 'about',
]);

const SITE_ITEMS: FuzzySearchItem[] = [
  ...PROJECTS.map((project) => {
    const extraTags: Record<string, string[]> = {
      'planet-bloom': ['plants', 'garden', 'indoor', 'store', 'buy', 'nursery'],
      'apex-exotics': ['cars', 'vehicles', 'luxury', 'motorsport', 'showroom', 'auto'],
      'time-verse': ['clock', 'clocks', 'watch', 'stopwatch', 'timezone', 'earth', 'productivity'],
    };
    return {
      id: `proj-${project.id}`,
      title: project.title,
      category: 'Project',
      description: `${project.categoryLabel} — ${project.description}`,
      tags: Array.from(new Set([...project.keywords, ...(extraTags[project.id] || [])])),
      target: '#projects',
      isDefaultQuickJump: true,
    };
  }),
  ...FAQ_ITEMS.map((faq) => ({
    id: `faq-${faq.id}`,
    title: faq.question,
    category: 'FAQ',
    description: faq.answer,
    tags: ['faq', 'question', 'answer', 'help', 'support', 'mobile', 'preview', 'accessibility', 'reduced motion', 'tools'],
    target: '#faq',
  })),
  ...WORKFLOW_STEPS.map((step) => ({
    id: `step-${step.id}`,
    title: `${step.number}. ${step.label}`,
    category: 'Process',
    description: step.summary,
    tags: ['process', 'workflow', 'step', 'build', 'ship', step.label.toLowerCase()],
    target: '#process',
  })),
  {
    id: 'sec-toolkit',
    title: 'Toolkit & AI Stack',
    category: 'Section',
    description: `I make websites with the help of ${RIBBON_TOOLS.join(', ')}.`,
    tags: ['toolkit', 'ai', 'tools', 'stack', ...RIBBON_TOOLS.map((t) => t.toLowerCase())],
    target: '#toolkit',
    isDefaultQuickJump: true,
  },
  {
    id: 'sec-hero',
    title: 'Home — Sohan Jana',
    category: 'Section',
    description: 'I turn ideas into crafted websites. Interactive 3D particle sphere and live showcase.',
    tags: ['home', 'hero', 'sohan', 'jana', 'vibe coder', '3d', 'sphere', 'intro', 'dark mode', 'light mode', 'theme'],
    target: '#top',
  },
  {
    id: 'sec-contact',
    title: 'Contact & Paper Plane Message Box',
    category: 'Section',
    description: 'Send a direct message via the paper plane receipt printer, email, phone, WhatsApp, or GitHub.',
    tags: ['contact', 'email', 'mail', 'phone', 'call', 'whatsapp', 'github', 'message', 'paper plane', 'receipt', 'hire', 'share'],
    target: '#contact',
    isDefaultQuickJump: true,
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy & Cookie Settings',
    category: 'Page',
    description: 'How session UTM parameters, cookie consent, analytics, and contact messages are handled.',
    tags: ['privacy', 'policy', 'cookies', 'consent', 'analytics', 'utm', 'tracking', 'data'],
    target: '/privacy',
    isDefaultQuickJump: true,
  },
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function singularize(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/**
 * Optimal string alignment (Damerau-Levenshtein) distance for typo & transposition tolerance.
 */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[m][n];
}

/**
 * Tight ordered subsequence score for partial/compressed fuzzy typing (e.g. "tmvrs" -> "timeverse").
 */
function subsequenceScore(query: string, target: string): number {
  if (query.length < 3 || query.length > target.length) return 0;
  let qi = 0;
  let firstIdx = -1;
  let lastIdx = -1;

  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) {
      if (firstIdx === -1) firstIdx = ti;
      lastIdx = ti;
      qi += 1;
    }
  }

  if (qi < query.length) return 0;
  const span = lastIdx - firstIdx + 1;
  const density = query.length / span;
  return density >= 0.45 ? Math.round(density * 18) : 0;
}

function maxAllowedTypos(len: number): number {
  if (len <= 2) return 0;
  if (len <= 4) return 1;
  if (len <= 8) return 2;
  return 3;
}

function scoreTokenAgainstText(token: string, rawText: string, words: string[]): number {
  if (!token || !rawText) return 0;

  const stem = singularize(token);

  // 1. Exact word match
  if (words.includes(token)) return 40;

  // 2. Prefix or singular/plural stem match
  if (
    words.some(
      (w) =>
        w === stem ||
        singularize(w) === stem ||
        (token.length >= 2 && w.startsWith(token)) ||
        (stem.length >= 3 && w.startsWith(stem))
    )
  ) {
    return 30;
  }

  // 3. Case-insensitive substring match
  if (token.length >= 2 && rawText.includes(token)) return 22;
  if (stem.length >= 3 && rawText.includes(stem)) return 18;

  // 4. Fuzzy edit-distance match per word (handles typos & swapped letters)
  const tolerance = maxAllowedTypos(token.length);
  if (tolerance > 0) {
    let bestFuzzy = 0;
    for (const word of words) {
      if (Math.abs(word.length - token.length) > tolerance) continue;
      const dist = editDistance(token, word);
      if (dist <= tolerance) {
        const candidate = Math.max(8, 22 - dist * 6);
        if (candidate > bestFuzzy) bestFuzzy = candidate;
      }
      if (stem !== token && Math.abs(word.length - stem.length) <= tolerance) {
        const stemDist = editDistance(stem, word);
        if (stemDist <= tolerance) {
          const candidate = Math.max(8, 20 - stemDist * 6);
          if (candidate > bestFuzzy) bestFuzzy = candidate;
        }
      }
    }
    if (bestFuzzy > 0) return bestFuzzy;
  }

  // 5. Compact ordered subsequence match (e.g. "plnt" -> "planet")
  let bestSub = 0;
  for (const word of words) {
    const s = subsequenceScore(token, word);
    if (s > bestSub) bestSub = s;
  }
  return bestSub;
}

const KEYWORD_WEIGHTS = {
  titleExactPhrase: 400,
  titlePrefixPhrase: 280,
  titleContainsPhrase: 200,
  titleSubsequencePhrase: 50,
  titleExactKeyword: 120,
  titleFieldMultiplier: 2.8,
  categoryExactKeyword: 55,
  categoryFieldMultiplier: 1.0,
  tagExactKeyword: 48,
  tagFieldMultiplier: 1.25,
  descriptionExactPhrase: 40,
  descriptionExactKeyword: 24,
  descriptionFieldMultiplier: 0.75,
  projectTieBreakBonus: 5,
} as const;

function fuzzySearchItems(rawQuery: string): ScoredResult[] {
  const normalizedQuery = normalize(rawQuery);
  if (!normalizedQuery) {
    return SITE_ITEMS.filter((item) => item.isDefaultQuickJump).map((item) => ({
      item,
      score: 0,
      matchedTags: [],
    }));
  }

  const allTokens = normalizedQuery.split(' ').filter(Boolean);
  const meaningfulTokens = allTokens.filter((t) => !STOP_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : allTokens;

  const scored: {
    item: FuzzySearchItem;
    score: number;
    matchedTokens: number;
    exactTitleKeywordHits: number;
    titleMatchTier: number;
    matchedTags: string[];
    order: number;
  }[] = [];

  SITE_ITEMS.forEach((item, order) => {
    const titleNorm = normalize(item.title);
    const categoryNorm = normalize(item.category);
    const descNorm = normalize(item.description);
    const titleWords = titleNorm.split(' ').filter(Boolean);
    const categoryWords = categoryNorm.split(' ').filter(Boolean);
    const descWords = descNorm.split(' ').filter(Boolean);
    const normalizedTags = item.tags.map((tag) => ({
      raw: tag,
      norm: normalize(tag),
      words: normalize(tag).split(' ').filter(Boolean),
    }));

    let score = 0;
    let matchedTokens = 0;
    let exactTitleKeywordHits = 0;
    let titleMatchTier = 0;
    const matchedTagSet = new Set<string>();

    // Phrase-level exact keyword weights (title matches dominate all other fields)
    if (titleNorm === normalizedQuery) {
      score += KEYWORD_WEIGHTS.titleExactPhrase;
      titleMatchTier = 3;
    } else if (titleNorm.startsWith(normalizedQuery)) {
      score += KEYWORD_WEIGHTS.titlePrefixPhrase;
      titleMatchTier = Math.max(titleMatchTier, 2);
    } else if (titleNorm.includes(normalizedQuery)) {
      score += KEYWORD_WEIGHTS.titleContainsPhrase;
      titleMatchTier = Math.max(titleMatchTier, 2);
    } else if (
      subsequenceScore(normalizedQuery.replace(/\s+/g, ''), titleNorm.replace(/\s+/g, '')) > 0
    ) {
      score += KEYWORD_WEIGHTS.titleSubsequencePhrase;
      titleMatchTier = Math.max(titleMatchTier, 1);
    }

    if (descNorm.includes(normalizedQuery)) {
      score += KEYWORD_WEIGHTS.descriptionExactPhrase;
    }

    for (const token of tokens) {
      const titleScore = scoreTokenAgainstText(token, titleNorm, titleWords);
      const catScore = scoreTokenAgainstText(token, categoryNorm, categoryWords);
      const descScore = scoreTokenAgainstText(token, descNorm, descWords);

      const isExactTitleKeyword = titleWords.includes(token);
      const isExactCatKeyword = categoryWords.includes(token);
      const isExactDescKeyword = descWords.includes(token);

      if (isExactTitleKeyword) {
        exactTitleKeywordHits += 1;
        titleMatchTier = Math.max(titleMatchTier, 2);
        score += KEYWORD_WEIGHTS.titleExactKeyword;
      } else if (titleScore > 0) {
        titleMatchTier = Math.max(titleMatchTier, 1);
      }

      if (isExactCatKeyword) {
        score += KEYWORD_WEIGHTS.categoryExactKeyword;
      }

      if (isExactDescKeyword) {
        score += KEYWORD_WEIGHTS.descriptionExactKeyword;
      }

      let bestTagScore = 0;
      let hasExactTagKeyword = false;
      for (const tag of normalizedTags) {
        const tagScore = scoreTokenAgainstText(token, tag.norm, tag.words);
        if (tagScore > 0) {
          if (tag.norm === token || tag.words.includes(token)) {
            hasExactTagKeyword = true;
          }
          if (tagScore > bestTagScore) bestTagScore = tagScore;
          matchedTagSet.add(tag.raw);
        }
      }

      if (hasExactTagKeyword) {
        score += KEYWORD_WEIGHTS.tagExactKeyword;
      }

      const weightedFieldScore = Math.round(
        titleScore * KEYWORD_WEIGHTS.titleFieldMultiplier +
          catScore * KEYWORD_WEIGHTS.categoryFieldMultiplier +
          bestTagScore * KEYWORD_WEIGHTS.tagFieldMultiplier +
          descScore * KEYWORD_WEIGHTS.descriptionFieldMultiplier
      );

      if (
        weightedFieldScore > 0 ||
        isExactTitleKeyword ||
        isExactCatKeyword ||
        isExactDescKeyword ||
        hasExactTagKeyword
      ) {
        score += weightedFieldScore;
        matchedTokens += 1;
      }
    }

    if (matchedTokens > 0) {
      if (item.category === 'Project') {
        score += KEYWORD_WEIGHTS.projectTieBreakBonus;
      }
      scored.push({
        item,
        score,
        matchedTokens,
        exactTitleKeywordHits,
        titleMatchTier,
        matchedTags: Array.from(matchedTagSet).slice(0, 3),
        order,
      });
    }
  });

  if (scored.length === 0) return [];

  const fullMatches = scored.filter((entry) => entry.matchedTokens === tokens.length);
  const candidates = fullMatches.length > 0 ? fullMatches : scored;

  candidates.sort((a, b) => {
    if (b.matchedTokens !== a.matchedTokens) return b.matchedTokens - a.matchedTokens;
    if (b.exactTitleKeywordHits !== a.exactTitleKeywordHits) {
      return b.exactTitleKeywordHits - a.exactTitleKeywordHits;
    }
    if (b.titleMatchTier !== a.titleMatchTier) return b.titleMatchTier - a.titleMatchTier;
    if (b.score !== a.score) return b.score - a.score;
    return a.order - b.order;
  });

  return candidates.map(({ item, score, matchedTags }) => ({ item, score, matchedTags }));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const cleanTerms = query
    .trim()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-zA-Z0-9]/g, ''))
    .filter((t) => t.length >= 2);

  if (cleanTerms.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${cleanTerms.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = cleanTerms.some((term) => part.toLowerCase() === term.toLowerCase());
        return isMatch ? (
          <mark
            key={idx}
            className="rounded-[3px] bg-[var(--btn-secondary-hover)] px-0.5 text-[var(--text-main)]"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        );
      })}
    </>
  );
}

export function SiteSearchModal({ open, onClose, onNavigate }: SiteSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const results = useMemo(() => fuzzySearchItems(query), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setQuery('');
    setActiveIndex(0);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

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

  useEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  if (!open) return null;

  const handleSelect = (item: FuzzySearchItem) => {
    onNavigate(item.target);
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      handleSelect((results[activeIndex] || results[0]).item);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-search-title"
      style={{ backgroundColor: 'var(--overlay-backdrop)' }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 sm:pt-20 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)]/70 px-5 py-4">
          <h2
            id="site-search-title"
            className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--text-main)]"
          >
            Search portfolio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close site search"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input (type="text" + role="searchbox" prevents duplicate native clear X) */}
        <div className="border-b border-[var(--border-color)]/70 px-5 py-4">
          <label htmlFor="global-site-search" className="sr-only">
            Search across project tags, descriptions, FAQ items, process steps, and pages
          </label>
          <div className="flex min-h-[48px] items-center gap-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-input)] px-3.5 focus-within:border-[var(--focus-ring)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]/35">
            <Search className="h-4 w-4 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
            <input
              ref={inputRef}
              id="global-site-search"
              type="text"
              role="searchbox"
              inputMode="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search projects, tags, descriptions, FAQ, contact..."
              className="min-h-[44px] w-full min-w-0 bg-transparent text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)]/70 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md text-[var(--accent-icon)] transition-colors hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[var(--text-muted)]" aria-live="polite">
              {query.trim()
                ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for "${query.trim()}"`
                : 'Quick jump'}
            </p>
            {!query.trim() && (
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                    className="rounded-md border border-[var(--border-color)]/80 bg-[var(--bg-page)] px-2.5 py-1 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Un-jammed Results List */}
        <div className="max-h-[52vh] overflow-y-auto overscroll-contain p-3">
          {results.length > 0 ? (
            <ul className="flex flex-col gap-1.5" role="listbox" aria-label="Search results">
              {results.map(({ item, matchedTags }, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`flex min-h-[60px] w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        isActive
                          ? 'border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]'
                          : 'border-transparent bg-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-page)]/60'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-display text-sm font-semibold text-[var(--text-main)] sm:text-[15px]">
                            <HighlightedText text={item.title} query={query} />
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--accent-link)]">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                          <HighlightedText text={item.description} query={query} />
                        </p>
                        {query.trim() && matchedTags.length > 0 && (
                          <p className="mt-1.5 font-mono text-[11px] text-[var(--accent-link)]/90">
                            Matched: {matchedTags.join(' · ')}
                          </p>
                        )}
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isActive
                            ? 'translate-x-0.5 text-[var(--accent-link)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-10 text-center">
              <p className="font-display text-base font-semibold text-[var(--text-main)]">
                No results found for &ldquo;{query.trim()}&rdquo;.
              </p>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Try searching for a project name, tag, FAQ topic, process step, contact, or privacy.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-color)] bg-transparent px-4 text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* Keyboard Hint Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)]/60 bg-[var(--bg-page)]/40 px-5 py-2.5 text-[11px] text-[var(--text-muted)]">
          <span>Use ↑ ↓ to move, Enter to open, Esc to close</span>
          <span className="font-mono tabular-nums">{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
