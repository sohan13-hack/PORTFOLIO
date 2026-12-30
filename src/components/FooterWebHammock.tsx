/**
 * Delicate symmetrical corner spider-webs anchoring the top corners of the footer.
 */
export function FooterWebHammock() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        fill="none"
        className="pointer-events-none absolute top-0 left-0 h-28 w-28 text-[var(--accent-link)] opacity-[0.14] transition-opacity duration-300 group-hover/footer:opacity-25 sm:h-36 sm:w-36"
      >
        <g stroke="currentColor" strokeWidth="1">
          <line x1="0" y1="0" x2="165" y2="18" />
          <line x1="0" y1="0" x2="135" y2="85" />
          <line x1="0" y1="0" x2="78" y2="145" />
          <line x1="0" y1="0" x2="18" y2="168" />
          <path d="M54 6 Q48 26 32 42 Q20 52 6 58" />
          <path d="M104 12 Q92 48 64 78 Q38 100 10 112" />
          <path d="M150 16 Q132 72 90 118 Q54 146 16 158" />
        </g>
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        fill="none"
        className="pointer-events-none absolute top-0 right-0 h-28 w-28 -scale-x-100 text-[var(--accent-link)] opacity-[0.14] transition-opacity duration-300 group-hover/footer:opacity-25 sm:h-36 sm:w-36"
      >
        <g stroke="currentColor" strokeWidth="1">
          <line x1="0" y1="0" x2="165" y2="18" />
          <line x1="0" y1="0" x2="135" y2="85" />
          <line x1="0" y1="0" x2="78" y2="145" />
          <line x1="0" y1="0" x2="18" y2="168" />
          <path d="M54 6 Q48 26 32 42 Q20 52 6 58" />
          <path d="M104 12 Q92 48 64 78 Q38 100 10 112" />
          <path d="M150 16 Q132 72 90 118 Q54 146 16 158" />
        </g>
      </svg>
    </>
  );
}
