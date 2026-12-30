const ISSUE_ITEMS = [
  'ISSUE #01',
  'EARTH-616',
  'Interactive 3D',
  'Cherry Cola Edition',
  'Vibe Coded',
  'Web-Shooter Ready',
  'Live Previews',
  'Zero Templates',
];

/**
 * Razor-thin comic-spine editorial ticker band with alternating optical serif accents.
 * Pauses smoothly on hover/focus.
 */
export function IssueTickerBand() {
  return (
    <div
      aria-label="Portfolio comic edition ticker"
      className="marquee-wrap relative overflow-hidden border-y border-[var(--border-color)]/75 bg-[var(--bg-surface)]/70 py-2.5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20"
        style={{
          background: 'linear-gradient(90deg, var(--bg-page) 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20"
        style={{
          background: 'linear-gradient(270deg, var(--bg-page) 0%, transparent 100%)',
        }}
      />

      <div className="flex w-max animate-marquee-fast items-center">
        {[0, 1].map((loopIdx) => (
          <div
            key={loopIdx}
            aria-hidden={loopIdx === 1}
            className="flex shrink-0 items-center"
          >
            {ISSUE_ITEMS.map((item, idx) => (
              <div key={`${loopIdx}-${item}`} className="flex items-center">
                <span
                  className={`px-4 text-xs whitespace-nowrap sm:px-6 ${
                    idx % 2 === 1
                      ? 'font-display italic text-[var(--accent-link)] text-sm font-medium'
                      : 'font-mono tracking-[0.12em] uppercase text-[var(--text-main)]/85 text-[11px]'
                  }`}
                >
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rotate-45 bg-[var(--btn-primary)] opacity-80"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
