import { FAQ_ITEMS, PROJECTS, RIBBON_TOOLS, WORKFLOW_STEPS } from '../data/portfolioData';

export interface SearchEntry {
  id: string;
  title: string;
  category: string;
  snippet: string;
  target: string;
  keywords: string;
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

export const SITE_SEARCH_INDEX: SearchEntry[] = [
  ...PROJECTS.map((project) => {
    const extraAliases: Record<string, string> = {
      'planet-bloom': 'plants garden flowers green store buy ecommerce pot indoor nursery simulator care',
      'apex-exotics': 'cars vehicles exotic luxury auto motorsport speed spec compare supercars showroom',
      'time-verse': 'clock clocks watch stopwatch timezones world timezone countdowns productivity focus timer earth globe',
    };
    return {
      id: `proj-${project.id}`,
      title: project.title,
      category: 'Project',
      snippet: `${project.categoryLabel} — ${project.description}`,
      target: '#projects',
      keywords: `${project.title} ${project.description} ${project.categoryLabel} ${project.keywords.join(' ')} ${extraAliases[project.id] || ''} website site work portfolio`.toLowerCase(),
    };
  }),
  {
    id: 'sec-hero',
    title: 'Home — Sohan Jana',
    category: 'Section',
    snippet: 'I turn ideas into crafted websites. Interactive 3D particle sphere and live showcase.',
    target: '#top',
    keywords: 'hero home top start sohan jana vibe coder 3d sphere particle intro replay animation dark mode light mode theme',
  },
  {
    id: 'sec-toolkit',
    title: 'Toolkit & AI Stack',
    category: 'Section',
    snippet: `I make websites with the help of ${RIBBON_TOOLS.join(', ')}.`,
    target: '#toolkit',
    keywords: `toolkit ai stack tools software build ${RIBBON_TOOLS.join(' ')} openai anthropic google`.toLowerCase(),
  },
  ...WORKFLOW_STEPS.map((step) => ({
    id: `step-${step.id}`,
    title: `${step.number}. ${step.label}`,
    category: 'Process',
    snippet: step.summary,
    target: '#process',
    keywords: `process workflow step how it works build ship ${step.number} ${step.label} ${step.summary}`.toLowerCase(),
  })),
  ...FAQ_ITEMS.map((faq) => ({
    id: `faq-${faq.id}`,
    title: faq.question,
    category: 'FAQ',
    snippet: faq.answer,
    target: '#faq',
    keywords: `faq question help answer info mobile accessibility reduced motion preview ${faq.question} ${faq.answer}`.toLowerCase(),
  })),
  {
    id: 'sec-contact',
    title: 'Contact & Paper Plane Message Box',
    category: 'Section',
    snippet: 'Send a direct message via the paper plane receipt printer, email, or GitHub.',
    target: '#contact',
    keywords: 'contact email mail github dm message box msg paper plane receipt hire reach out link copy share',
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy & Cookie Settings',
    category: 'Page',
    snippet: 'How session UTM parameters, cookie consent, analytics, and contact messages are handled.',
    target: '/privacy',
    keywords: 'privacy policy cookies cookie consent analytics tracking utm data retention reset settings',
  },
  {
    id: 'page-license',
    title: 'MIT License',
    category: 'Page',
    snippet: 'Open-source MIT License terms and attribution notice for Sohan Jana portfolio.',
    target: '/license',
    keywords: 'mit license licence open source copyright terms legal footer attribution',
  },
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'my', 'your', 'to', 'for', 'of', 'in', 'on', 'at', 'me', 'i', 'is', 'are', 'and', 'or', 'with', 'about', 'show', 'find', 'search',
]);

function normalizeText(value: string): string {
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

function wordMatches(text: string, words: string[], rawTerm: string): 'exact' | 'stem' | 'substr' | 'none' {
  if (words.includes(rawTerm)) return 'exact';
  const stem = singularize(rawTerm);
  if (words.some((w) => w === stem || singularize(w) === stem || w.startsWith(rawTerm) || (stem.length >= 3 && w.startsWith(stem)))) {
    return 'stem';
  }
  if (rawTerm.length >= 2 && text.includes(rawTerm)) return 'substr';
  if (stem.length >= 3 && text.includes(stem)) return 'substr';
  return 'none';
}

export function searchSiteIndex(rawQuery: string): SearchEntry[] {
  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    // Show curated overview when query is empty (projects + main sections)
    return SITE_SEARCH_INDEX.filter(
      (entry) =>
        entry.category === 'Project' ||
        entry.id === 'sec-toolkit' ||
        entry.id === 'sec-contact' ||
        entry.id === 'page-privacy'
    );
  }

  const allTerms = normalizedQuery.split(' ').filter(Boolean);
  const meaningfulTerms = allTerms.filter((t) => !STOP_WORDS.has(t));
  const terms = meaningfulTerms.length > 0 ? meaningfulTerms : allTerms;

  const scored = SITE_SEARCH_INDEX.map((entry, idx) => {
    const titleNorm = normalizeText(entry.title);
    const categoryNorm = normalizeText(entry.category);
    const snippetNorm = normalizeText(entry.snippet);
    const keywordsNorm = normalizeText(entry.keywords);

    const titleWords = titleNorm.split(' ');
    const categoryWords = categoryNorm.split(' ');
    const snippetWords = snippetNorm.split(' ');
    const keywordWords = keywordsNorm.split(' ');

    let score = 0;
    let matchedTerms = 0;

    if (titleNorm === normalizedQuery) {
      score += 140;
    } else if (titleNorm.startsWith(normalizedQuery)) {
      score += 95;
    } else if (titleNorm.includes(normalizedQuery)) {
      score += 75;
    } else if (categoryNorm === normalizedQuery) {
      score += 65;
    }

    for (const term of terms) {
      const tTitle = wordMatches(titleNorm, titleWords, term);
      const tCat = wordMatches(categoryNorm, categoryWords, term);
      const tKey = wordMatches(keywordsNorm, keywordWords, term);
      const tSnip = wordMatches(snippetNorm, snippetWords, term);

      let termMatched = false;

      if (tTitle === 'exact') {
        score += 42;
        termMatched = true;
      } else if (tTitle === 'stem') {
        score += 32;
        termMatched = true;
      } else if (tTitle === 'substr') {
        score += 22;
        termMatched = true;
      }

      if (tCat === 'exact') {
        score += 28;
        termMatched = true;
      } else if (tCat === 'stem') {
        score += 18;
        termMatched = true;
      }

      if (tKey === 'exact') {
        score += 18;
        termMatched = true;
      } else if (tKey === 'stem') {
        score += 12;
        termMatched = true;
      } else if (tKey === 'substr') {
        score += 7;
        termMatched = true;
      }

      if (tSnip === 'exact') {
        score += 14;
        termMatched = true;
      } else if (tSnip === 'stem') {
        score += 9;
        termMatched = true;
      } else if (tSnip === 'substr') {
        score += 5;
        termMatched = true;
      }

      if (termMatched) matchedTerms += 1;
    }

    if (matchedTerms > 0 && entry.category === 'Project') {
      score += 4;
    }

    return { entry, idx, score, matchedTerms };
  }).filter((item) => item.matchedTerms > 0);

  if (scored.length === 0) return [];

  const fullMatches = scored.filter((item) => item.matchedTerms === terms.length);
  const candidates = fullMatches.length > 0 ? fullMatches : scored;

  candidates.sort((a, b) => {
    if (b.matchedTerms !== a.matchedTerms) return b.matchedTerms - a.matchedTerms;
    if (b.score !== a.score) return b.score - a.score;
    return a.idx - b.idx;
  });

  return candidates.map((item) => item.entry);
}
