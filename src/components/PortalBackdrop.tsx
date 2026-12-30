/**
 * Animated Spider-Verse dimensional collider portal rings rendered behind
 * the Hero 3D particle sphere. Pure SVG + CSS compositor rotation.
 */
export function PortalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      <div className="relative h-[300px] w-[300px] sm:h-[390px] sm:w-[390px] lg:h-[440px] lg:w-[440px]">
        {/* Ambient Cherry Cola dimensional glow */}
        <div
          className="absolute inset-[10%] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, var(--btn-primary) 0%, transparent 68%)',
          }}
        />

        {/* Outer angled collider ring */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          className="portal-ring-outer absolute inset-0 h-full w-full text-[var(--accent-link)]"
        >
          <circle
            cx="200"
            cy="200"
            r="186"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.28"
            strokeDasharray="18 10 4 10"
          />
          <circle
            cx="200"
            cy="200"
            r="172"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeOpacity="0.18"
            strokeDasharray="6 14"
          />
          {/* Subtle collider chevron notches */}
          <path d="M200 4 L205 18 L195 18 Z" fill="currentColor" fillOpacity="0.45" />
          <path d="M396 200 L382 205 L382 195 Z" fill="currentColor" fillOpacity="0.45" />
          <path d="M200 396 L195 382 L205 382 Z" fill="currentColor" fillOpacity="0.45" />
          <path d="M4 200 L18 195 L18 205 Z" fill="currentColor" fillOpacity="0.45" />
        </svg>

        {/* Inner counter-rotating glitch ring */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          className="portal-ring-inner absolute inset-[12%] h-[76%] w-[76%] text-[var(--text-main)]"
        >
          <circle
            cx="200"
            cy="200"
            r="182"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeOpacity="0.2"
            strokeDasharray="46 18 12 18 2 14"
          />
          <circle
            cx="200"
            cy="200"
            r="156"
            stroke="var(--btn-primary)"
            strokeWidth="2.2"
            strokeOpacity="0.34"
            strokeDasharray="34 72"
          />
        </svg>

        {/* Subtle Spider-Verse tilted axis ellipse */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          className="portal-ring-tilt absolute inset-0 h-full w-full text-[var(--accent-link)] opacity-35"
        >
          <ellipse
            cx="200"
            cy="200"
            rx="192"
            ry="68"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="10 12"
            transform="rotate(-24 200 200)"
          />
        </svg>
      </div>
    </div>
  );
}
