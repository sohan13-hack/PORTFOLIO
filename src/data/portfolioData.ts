export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  url: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  categoryLabel: string;
}

export interface WorkflowStep {
  id: string;
  number: string;
  label: string;
  summary: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const LAST_UPDATED_DATE = 'December 30, 2026';

const rawGithub =
  import.meta.env.VITE_GITHUB_USERNAME?.trim() ||
  import.meta.env.VITE_GITHUB_URL?.trim() ||
  'YOUR_GITHUB_HANDLE';

const cleanGithubUsername = rawGithub
  .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
  .replace(/^@/, '')
  .replace(/\/+$/, '') || 'YOUR_GITHUB_HANDLE';

const resolvedGithubUrl = /^https?:\/\//i.test(rawGithub)
  ? rawGithub
  : `https://github.com/${cleanGithubUsername}`;

// Public contact details: email and GitHub only
export const CONTACT_CONFIG = {
  email: import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'hello@sohanjana.dev',
  githubUsername: cleanGithubUsername,
  githubUrl: resolvedGithubUrl,
};

export function buildContactMailtoHref(
  senderName?: string,
  messageBody?: string,
  receiptId?: string
): string {
  const base = `mailto:${CONTACT_CONFIG.email}`;
  if (!senderName && !messageBody) {
    return base;
  }
  const cleanName = senderName?.trim() || 'Portfolio Visitor';
  const cleanBody = messageBody?.trim() || '';
  const subject = receiptId
    ? `Message from ${cleanName} (${receiptId})`
    : `Message from ${cleanName}`;
  const body = [
    cleanBody,
    '',
    `— Sent by ${cleanName} via Sohan Jana's portfolio`,
  ].join('\n');
  const params = new URLSearchParams({ subject, body });
  return `${base}?${params.toString().replace(/\+/g, '%20')}`;
}

export const RIBBON_TOOLS = ['Claude', 'Gemini', 'ChatGPT', 'Google AI Studio'];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'planet-bloom',
    title: 'Planet Bloom',
    description: 'Plant shop with 3D care simulator.',
    keywords: ['plant', 'shop', 'botanical', '3d', 'simulator', 'care', 'ecommerce'],
    url: 'https://plant-bloom.sohanjana2013.workers.dev/',
    image: '/src/assets/images/project_planet_bloom_1798642787929.webp',
    imageWidth: 1280,
    imageHeight: 714,
    imageAlt: 'Planet Bloom indoor plant shop with interactive 3D plant care simulator',
    categoryLabel: 'E-Commerce · 3D Care Simulator',
  },
  {
    id: 'apex-exotics',
    title: 'Apex Exotics',
    description: 'Supercar showcase with 3D views and compare mode.',
    keywords: ['supercar', 'car', 'automotive', '3d', 'compare', 'showcase'],
    url: 'https://apex-exotics.sohanjana2013.workers.dev/',
    image: '/src/assets/images/project_apex_exotics_1798642788099.webp',
    imageWidth: 1280,
    imageHeight: 714,
    imageAlt: 'Apex Exotics dark studio supercar showcase with 3D angle views and spec comparison',
    categoryLabel: 'Automotive · 3D Showcase & Compare',
  },
  {
    id: 'time-verse',
    title: 'TimeVerse',
    description: '3D globe and time tools including world clock, focus timer, and countdowns.',
    keywords: ['globe', 'time', 'world clock', 'focus', 'timer', 'countdown', '3d'],
    url: 'https://time-verse.sohanjana2013.workers.dev/',
    image: '/src/assets/images/project_time_verse_1798642788003.webp',
    imageWidth: 1280,
    imageHeight: 714,
    imageAlt: 'TimeVerse 3D globe interface with live world clocks, focus timer, and countdowns',
    categoryLabel: 'Utility · 3D Globe & Time Tools',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'idea',
    number: '01',
    label: 'Idea',
    summary: 'Start with a crisp visual hook and one unmistakable core experience.',
  },
  {
    id: 'prompt',
    number: '02',
    label: 'Prompt',
    summary: 'Translate layout, motion, lighting, and interaction into sharp direction.',
  },
  {
    id: 'test',
    number: '03',
    label: 'Test',
    summary: 'Stress-test responsiveness across mobile, tablet, laptop, and wide desktop.',
  },
  {
    id: 'fix',
    number: '04',
    label: 'Fix',
    summary: 'Refine typography, contrast, touch feel, and performance down to every frame.',
  },
  {
    id: 'launch',
    number: '05',
    label: 'Launch',
    summary: 'Ship a fast, resilient live site ready for anyone to explore immediately.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-vibe-coding',
    question: 'What does vibe coding mean here?',
    answer:
      'It means moving rapidly from a rough creative idea to a working interactive website by pairing clear product direction with AI-assisted iteration, testing, and refinement.',
  },
  {
    id: 'which-tools',
    question: 'Which tools are used to build these websites?',
    answer:
      'I build websites with the help of Claude, Gemini, ChatGPT, and Google AI Studio, testing every layout directly in the browser.',
  },
  {
    id: 'live-previews',
    question: 'Can I preview the projects right on this page?',
    answer:
      'Yes. Click Quick View on any project card to inspect a live preview or screenshot inside the modal, or click Visit live site to open the deployed site in a new tab.',
  },
  {
    id: 'mobile-accessibility',
    question: 'Are these layouts built for mobile and reduced motion?',
    answer:
      'Yes. The 3D particle sphere uses fewer particles on phones, tilt effects disable on touch screens, and all core content stays readable even if animations or WebGL are turned off.',
  },
];
