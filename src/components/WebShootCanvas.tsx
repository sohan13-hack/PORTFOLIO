import { useEffect, useRef } from 'react';

interface WebShot {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  createdAt: number;
  duration: number;
  sagSign: number;
  seed: number;
}

/**
 * Interactive Spider-Man web-shooter canvas:
 * Clicking shoots an elastic silk strand from the nearest screen edge to the exact click point,
 * complete with spring recoil, slight gravity sag, and a delicate radial anchor splat.
 */
export function WebShootCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rectLeft = 0;
    let rectTop = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || document.documentElement.clientWidth || window.innerWidth);
      height = Math.max(1, rect.height || document.documentElement.clientHeight || window.innerHeight);
      rectLeft = rect.left;
      rectTop = rect.top;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      return {
        silk:
          theme === 'light'
            ? styles.getPropertyValue('--accent-link').trim() || '#8f001a'
            : styles.getPropertyValue('--text-main').trim() || '#ffe7ea',
        accent: styles.getPropertyValue('--accent-link').trim() || '#ff6b7a',
      };
    };

    let colors = readColors();
    const themeObserver = new MutationObserver(() => {
      colors = readColors();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const shots: WebShot[] = [];

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      // Avoid firing web clutter when editing text fields or interacting inside dialogs
      if (
        target instanceof Element &&
        target.closest(
          'input, textarea, select, [contenteditable="true"], [role="dialog"], [data-skip-global-web="true"]'
        )
      ) {
        return;
      }

      const x = e.clientX - rectLeft;
      const y = e.clientY - rectTop;

      // Launch from nearest upper corner for an authentic swinging arc
      const fromLeft = x < width * 0.5;
      const startX = fromLeft ? Math.max(0, x * 0.12) : Math.min(width, width - (width - x) * 0.12);
      const startY = 0;

      shots.push({
        startX,
        startY,
        targetX: x,
        targetY: y,
        createdAt: performance.now(),
        duration: 720,
        sagSign: fromLeft ? 1 : -1,
        seed: Math.random() * Math.PI * 2,
      });

      if (shots.length > 5) shots.shift();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let frameId = 0;

    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, width, height);

      if (shots.length === 0) return;

      for (let i = shots.length - 1; i >= 0; i--) {
        const shot = shots[i];
        const age = now - shot.createdAt;
        if (age >= shot.duration) {
          shots.splice(i, 1);
          continue;
        }

        const t = age / shot.duration;
        // Fast snap out to target (first 16%), then elastic tension hold and fade
        const shootProgress = Math.min(1, t / 0.16);
        const easedShoot = 1 - Math.pow(1 - shootProgress, 3);

        const tipX = shot.startX + (shot.targetX - shot.startX) * easedShoot;
        const tipY = shot.startY + (shot.targetY - shot.startY) * easedShoot;

        // Damped harmonic elastic twang once anchored
        const afterAnchor = Math.max(0, t - 0.16) / 0.84;
        const vibration = Math.sin(afterAnchor * Math.PI * 5 + shot.seed) * Math.exp(-afterAnchor * 4.5);
        const midX = (shot.startX + tipX) * 0.5 + vibration * 16 * shot.sagSign;
        const midY = (shot.startY + tipY) * 0.5 + afterAnchor * 22 + Math.abs(vibration) * 6;

        const alpha = t < 0.7 ? 0.52 : 0.52 * (1 - (t - 0.7) / 0.3);

        ctx.save();
        ctx.lineCap = 'round';

        // Secondary subtle twisted silk strand
        ctx.beginPath();
        ctx.moveTo(shot.startX, shot.startY);
        ctx.quadraticCurveTo(
          midX - vibration * 8 * shot.sagSign,
          midY + 6,
          tipX,
          tipY
        );
        ctx.strokeStyle = colors.accent;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Primary taut silk strand
        ctx.beginPath();
        ctx.moveTo(shot.startX, shot.startY);
        ctx.quadraticCurveTo(midX, midY, tipX, tipY);
        ctx.strokeStyle = colors.silk;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Delicate radial anchor splat right at the click point once stuck
        if (shootProgress >= 0.92) {
          const splatAge = Math.min(1, (t - 0.14) / 0.3);
          const splatR = 5 + splatAge * 13;
          const splatAlpha = alpha * 0.85;

          ctx.strokeStyle = colors.silk;
          ctx.globalAlpha = splatAlpha;
          ctx.lineWidth = 1.1;

          for (let ray = 0; ray < 6; ray++) {
            const angle = (ray / 6) * Math.PI * 2 + shot.seed;
            const len = splatR * (0.75 + 0.35 * Math.sin(ray * 2.1 + shot.seed));
            ctx.beginPath();
            ctx.moveTo(shot.targetX, shot.targetY);
            ctx.lineTo(
              shot.targetX + Math.cos(angle) * len,
              shot.targetY + Math.sin(angle) * len
            );
            ctx.stroke();
          }

          // Concentric silk ring connector
          ctx.beginPath();
          ctx.arc(shot.targetX, shot.targetY, splatR * 0.52, 0, Math.PI * 2);
          ctx.globalAlpha = splatAlpha * 0.65;
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] h-full w-full"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
