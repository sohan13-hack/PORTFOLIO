import { useEffect, useState } from 'react';

interface Chapter {
  id: string;
  label: string;
  index: string;
}

const CHAPTERS: Chapter[] = [
  { id: 'top', label: 'Intro', index: '01' },
  { id: 'about', label: 'About', index: '02' },
  { id: 'toolkit', label: 'Toolkit', index: '03' },
  { id: 'projects', label: 'Work', index: '04' },
  { id: 'process', label: 'Process', index: '05' },
  { id: 'lab', label: 'Lab', index: '06' },
  { id: 'faq', label: 'FAQ', index: '07' },
  { id: 'contact', label: 'Contact', index: '08' },
];

/**
 * Minimal left-edge silk thread chapter navigator (desktop xl+).
 * Tracks scroll position live and zips smoothly to any section on click.
 */
export function SpiderScrollChapters() {
  const [activeId, setActiveId] = useState('top');

  useEffect(() => {
    const updateActive = () => {
      const marker = window.innerHeight * 0.36;
      let current = 'top';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= marker) {
          current = ch.id;
        }
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60
      ) {
        current = 'contact';
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('sohan:venom-strike', {
        detail: { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 },
      })
    );
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Page chapters"
      className="fixed top-1/2 left-2.5 z-[34] hidden -translate-y-1/2 flex-col items-start gap-2.5 xl:flex"
    >
      {/* Vertical silk backbone */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 bottom-2 left-[6px] w-px"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, var(--border-color) 18%, var(--border-color) 82%, transparent 100%)',
        }}
      />

      {CHAPTERS.map((ch) => {
        const isActive = activeId === ch.id;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            onClick={(e) => handleJump(e, ch.id)}
            aria-current={isActive ? 'location' : undefined}
            aria-label={`Jump to ${ch.label}`}
            className="group relative flex items-center gap-2.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
          >
            <span
              className={`relative z-10 flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-all duration-200 ${
                isActive
                  ? 'scale-110 border-[var(--accent-link)] bg-[var(--btn-primary)] shadow-[0_0_12px_-1px_var(--glow-soft)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-page)] group-hover:border-[var(--accent-link)] group-hover:scale-110'
              }`}
            >
              {isActive && (
                <span className="h-1 w-1 rounded-full bg-[var(--btn-primary-text)]" />
              )}
            </span>

            {/* Label reveals smoothly on hover so the left margin stays ultra-clean */}
            <span
              className={`pointer-events-none rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)]/95 px-2 py-0.5 font-mono text-[10px] tracking-wide whitespace-nowrap text-[var(--text-main)] shadow-sm backdrop-blur-sm transition-all duration-200 ${
                'translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
              }`}
            >
              <span className="text-[var(--accent-link)]">{ch.index}</span> {ch.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
