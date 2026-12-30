import { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
}

/**
 * Emits tiny Cherry Cola bio-electric embers and silk specks along fast pointer drags.
 * Capped to 24 lightweight particles, desktop fine-pointer only.
 */
export function WebSparksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    let width = 0;
    let height = 0;
    let sparks: Spark[] = [];
    let rafId = 0;
    let lastTime = 0;
    let active = true;
    let lastPos: { x: number; y: number } | null = null;
    let rectLeft = 0;
    let rectTop = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      rectLeft = rect.left;
      rectTop = rect.top;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      if (!active) return;
      const dt = lastTime ? Math.min(48, now - lastTime) : 16;
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      if (sparks.length === 0) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      const light = isLight();
      const next: Spark[] = [];

      for (const s of sparks) {
        s.age += dt;
        if (s.age >= s.maxAge) continue;
        s.x += s.vx * (dt / 16);
        s.y += s.vy * (dt / 16);
        s.vy += 0.045 * (dt / 16);
        const alpha = (1 - s.age / s.maxAge) * 0.85;

        ctx.fillStyle = light
          ? `rgba(143, 0, 26, ${alpha})`
          : `rgba(255, 231, 234, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - s.age / s.maxAge * 0.5), 0, Math.PI * 2);
        ctx.fill();

        next.push(s);
      }

      sparks = next;
      rafId = window.requestAnimationFrame(render);
    };

    const handleMove = (e: PointerEvent) => {
      const x = e.clientX - rectLeft;
      const y = e.clientY - rectTop;
      if (lastPos) {
        const dist = Math.hypot(x - lastPos.x, y - lastPos.y);
        if (dist > 26) {
          const count = dist > 60 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            sparks.push({
              x: x + (Math.random() - 0.5) * 10,
              y: y + (Math.random() - 0.5) * 10,
              vx: (Math.random() - 0.5) * 1.6,
              vy: (Math.random() - 0.5) * 1.4 - 0.4,
              age: 0,
              maxAge: 340 + Math.random() * 180,
              size: 1.4 + Math.random() * 1.4,
            });
          }
          if (sparks.length > 24) sparks = sparks.slice(-24);
          if (!rafId) {
            lastTime = 0;
            rafId = window.requestAnimationFrame(render);
          }
        }
      }
      lastPos = { x, y };
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[53] hidden md:block"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
