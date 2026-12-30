import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

interface SymbioteThemeToggleProps {
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
}

/**
 * Venom symbiote-inspired theme toggle:
 * - Gooey SVG metaball track with viscous trailing ink blobs stretching between states
 * - Full-viewport liquid tendril canvas sweep originating from the toggle button
 * - Switches the underlying theme seamlessly at full coverage with zero flash
 */
export function SymbioteThemeToggle({ themeMode, onToggleTheme }: SymbioteThemeToggleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [isMorphing, setIsMorphing] = useState(false);

  const rawId = useId();
  const filterId = `symbiote-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const isDark = themeMode === 'dark';

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerSymbioteWave = useCallback(
    (originX: number, originY: number, nextTheme: 'dark' | 'light') => {
      const canvas = canvasRef.current;
      if (!canvas) {
        onToggleTheme();
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onToggleTheme();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxRadius =
        Math.max(
          Math.hypot(originX, originY),
          Math.hypot(width - originX, originY),
          Math.hypot(originX, height - originY),
          Math.hypot(width - originX, height - originY)
        ) * 1.18;

      const fillHex = nextTheme === 'dark' ? '#2b010b' : '#ffe7ea';
      const rimHex = nextTheme === 'dark' ? '#d4193c' : '#8f001a';
      const innerSheen = nextTheme === 'dark' ? 'rgba(255, 107, 122, 0.22)' : 'rgba(212, 25, 60, 0.16)';

      const duration = 820;
      const swapAt = 0.54;
      let swapped = false;
      const startTime = performance.now();

      const drawSymbioteBlob = (
        radius: number,
        progress: number,
        phase: number,
        tendrilStrength: number,
        color: string,
        alpha: number
      ) => {
        const segments = 96;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();

        for (let i = 0; i <= segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          // Organic multi-frequency symbiote tendrils that reach out while expanding
          const lobe1 = Math.sin(angle * 5 + phase * 2.4) * 0.12;
          const lobe2 = Math.cos(angle * 9 - phase * 3.1) * 0.075;
          const lobe3 = Math.sin(angle * 15 + phase * 4.2) * 0.045;
          const tendril = Math.pow(Math.max(0, Math.sin(angle * 7 + phase * 1.6)), 3) * 0.22;
          const wobble = (lobe1 + lobe2 + lobe3 + tendril) * tendrilStrength;

          const r = Math.max(0, radius * (1 + wobble));
          const x = originX + Math.cos(angle) * r;
          const y = originY + Math.sin(angle) * r;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        if (progress < 0.72) {
          ctx.lineWidth = Math.max(1.5, 4 * tendrilStrength);
          ctx.strokeStyle = innerSheen;
          ctx.stroke();
        }
        ctx.restore();
      };

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);

        ctx.clearRect(0, 0, width, height);

        if (t <= swapAt) {
          // Expansion phase: viscous symbiote creeps rapidly over viewport
          const p = t / swapAt;
          const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          const tendrilStrength = Math.sin(p * Math.PI);

          // Leading crimson wet edge slightly ahead of main ink body
          drawSymbioteBlob(maxRadius * (eased * 1.035), p, p * 1.2, tendrilStrength * 1.15, rimHex, 0.42 * (1 - p * 0.4));
          // Main symbiote ink body
          drawSymbioteBlob(maxRadius * eased, p, p * 1.2, tendrilStrength, fillHex, 1);
        } else {
          if (!swapped) {
            swapped = true;
            onToggleTheme();
          }
          // Dissolve / settle phase: reveal freshly transformed theme smoothly
          const p = (t - swapAt) / (1 - swapAt);
          const easedOut = 1 - Math.pow(1 - p, 3);
          ctx.fillStyle = fillHex;
          ctx.globalAlpha = Math.max(0, 1 - easedOut);
          ctx.fillRect(0, 0, width, height);
          ctx.globalAlpha = 1;
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, width, height);
          animatingRef.current = false;
          setIsMorphing(false);
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [onToggleTheme]
  );

  const handleClick = () => {
    if (animatingRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onToggleTheme();
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const originX = rect ? rect.left + rect.width / 2 : window.innerWidth - 60;
    const originY = rect ? rect.top + rect.height / 2 : 32;
    const nextTheme: 'dark' | 'light' = isDark ? 'light' : 'dark';

    animatingRef.current = true;
    setIsMorphing(true);
    triggerSymbioteWave(originX, originY, nextTheme);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={isDark}
        className="symbiote-toggle group relative inline-flex h-11 w-[74px] shrink-0 items-center overflow-hidden rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-1 transition-[border-color,box-shadow,transform] duration-200 hover:border-[var(--border-strong)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
      >
        {/* Subtle static guide icons inside track */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-between px-2.5 text-[var(--text-muted)]/60"
        >
          <Sun className="h-3.5 w-3.5" />
          <Moon className="h-3.5 w-3.5" />
        </span>

        {/* Gooey SVG Metaball Layer (Venom Symbiote Ink Track) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 74 44"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -8"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>

          <g filter={`url(#${filterId})`}>
            {/* Primary symbiote head orb */}
            <circle
              cx={isDark ? 52 : 22}
              cy={22}
              r={isMorphing ? 15.5 : 14}
              fill="var(--btn-primary)"
              className="symbiote-blob-lead"
            />
            {/* Secondary trailing viscous droplet */}
            <circle
              cx={isDark ? 52 : 22}
              cy={22}
              r={isMorphing ? 11.5 : 9}
              fill="var(--btn-primary)"
              className="symbiote-blob-mid"
            />
            {/* Third organic tendril tail */}
            <circle
              cx={isDark ? 52 : 22}
              cy={22}
              r={isMorphing ? 8.5 : 6}
              fill="var(--accent-link)"
              className="symbiote-blob-tail"
            />
          </g>
        </svg>

        {/* Crisp rotating icon seated above the symbiote orb */}
        <span
          aria-hidden="true"
          className="pointer-events-none relative z-10 flex h-8 w-8 items-center justify-center text-[var(--btn-primary-text)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: isDark ? 'translateX(32px) rotate(0deg)' : 'translateX(2px) rotate(-180deg)',
          }}
        >
          {isDark ? (
            <Moon className="h-4 w-4 transition-opacity duration-300" />
          ) : (
            <Sun className="h-4 w-4 transition-opacity duration-300" />
          )}
        </span>
      </button>

      {/* Full-viewport liquid symbiote transition canvas (portaled outside sticky header containing block) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9990] h-full w-full"
          />,
          document.body
        )}
    </>
  );
}
