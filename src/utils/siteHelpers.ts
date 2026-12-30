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
  {
    id: 'sec-hero',
    title: 'Home — Sohan Jana (Vibe Coder)',
    category: 'Section',
    snippet: 'I turn ideas into websites. Interactive 3D particle sphere and live showcase.',
    target: '#top',
    keywords: 'hero home sohan jana vibe coder 3d sphere intro',
  },
  {
    id: 'sec-toolkit',
    title: 'AI Toolkit',
    category: 'Section',
    snippet: `I make websites with the help of ${RIBBON_TOOLS.join(', ')}.`,
    target: '#toolkit',
    keywords: `toolkit ai tools ${RIBBON_TOOLS.join(' ')}`.toLowerCase(),
  },
  ...PROJECTS.map((project) => ({
    id: `proj-${project.id}`,
    title: project.title,
    category: 'Project',
    snippet: `${project.categoryLabel} — ${project.description}`,
    target: '#projects',
    keywords: `${project.title} ${project.description} ${project.categoryLabel} ${project.keywords.join(' ')}`.toLowerCase(),
  })),
  ...WORKFLOW_STEPS.map((step) => ({
    id: `step-${step.id}`,
    title: `Process ${step.number}: ${step.label}`,
    category: 'Process',
    snippet: step.summary,
    target: '#process',
    keywords: `process workflow ${step.label} ${step.summary}`.toLowerCase(),
  })),
  ...FAQ_ITEMS.map((faq) => ({
    id: `faq-${faq.id}`,
    title: faq.question,
    category: 'FAQ',
    snippet: faq.answer,
    target: '#faq',
    keywords: `faq question ${faq.question} ${faq.answer}`.toLowerCase(),
  })),
  {
    id: 'sec-contact',
    title: 'Contact & Paper Plane Message Box',
    category: 'Section',
    snippet: 'Send a direct 90-character message, call, WhatsApp, email, or copy share links.',
    target: '#contact',
    keywords: 'contact email phone whatsapp github paper plane message box copy link',
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy & Cookie Settings',
    category: 'Page',
    snippet: 'How session UTM parameters, cookie consent, and contact messages are handled.',
    target: '/privacy',
    keywords: 'privacy policy cookies analytics consent utm data retention',
  },
];

export function searchSiteIndex(rawQuery: string): SearchEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return SITE_SEARCH_INDEX.slice(0, 6);
  const terms = q.split(/\s+/).filter(Boolean);
  return SITE_SEARCH_INDEX.filter((entry) => {
    const haystack = `${entry.title} ${entry.category} ${entry.snippet} ${entry.keywords}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
