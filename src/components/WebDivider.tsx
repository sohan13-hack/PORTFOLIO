import { useScrollReveal } from '../hooks/useScrollReveal';

/**
 * Scroll-drawn center-knot spider-silk divider spanning cleanly across sections.
 */
export function WebDivider() {
  const { ref, visible } = useScrollReveal<HTMLDivElement>(0.2);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none mx-auto flex w-full max-w-[1280px] items-center justify-center px-4 py-1 sm:px-6 lg:px-10"
    >
      <div className="flex w-full items-center gap-3">
        <span
          className="h-px flex-1 origin-right transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, var(--border-color) 65%, var(--accent-link) 100%)',
            transform: visible ? 'scaleX(1)' : 'scaleX(0)',
          }}
        />
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className={`h-5 w-5 shrink-0 text-[var(--accent-link)] transition-all duration-500 ${
            visible ? 'scale-100 rotate-0 opacity-85' : 'scale-50 rotate-45 opacity-0'
          }`}
        >
          <path d="M14 2 L14 26 M2 14 L26 14 M5.5 5.5 L22.5 22.5 M22.5 5.5 L5.5 22.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
          <polygon points="14,7 21,14 14,21 7,14" stroke="currentColor" strokeWidth="1.2" fill="var(--bg-page)" />
          <circle cx="14" cy="14" r="2" fill="var(--btn-primary)" />
        </svg>
        <span
          className="h-px flex-1 origin-left transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            background:
              'linear-gradient(270deg, transparent 0%, var(--border-color) 65%, var(--accent-link) 100%)',
            transform: visible ? 'scaleX(1)' : 'scaleX(0)',
          }}
        />
      </div>
    </div>
  );
}
