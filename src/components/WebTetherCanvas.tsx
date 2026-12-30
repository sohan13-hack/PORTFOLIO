import { useEffect, useRef } from 'react';

interface ActiveTether {
  el: Element;
  progress: number;
  targetProgress: number;
  lastRect: DOMRect;
  sagOffset: number;
  sagVel: number;
}

export function WebTetherCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return;

    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    let width = 0;
    let height = 0;
    let rafId = 0;
    let active = true;
    let current: ActiveTether | null = null;
    let pointerX = 0;
    let pointerPrevX = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pickTarget = (node: EventTarget | null): Element | null => {
      if (!(node instanceof Element)) return null;
      return node.closest('.cherry-pill-btn, [data-web-tether="true"]');
    };

    const startLoop = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(render);
    };

    const render = () => {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);

      if (!current) {
        rafId = 0;
        return;
      }

      // Smoothly extend or retract tether progress
      const speed = current.targetProgress > current.progress ? 0.24 : 0.16;
      current.progress += (current.targetProgress - current.progress) * speed;

      // Update rect while connected so scrolling stays locked to DOM
      if (current.el.isConnected) {
        current.lastRect = current.el.getBoundingClientRect();
      }

      // Slight lateral elastic sway driven by pointer velocity
      const pvX = Math.max(-20, Math.min(20, pointerX - pointerPrevX));
      pointerPrevX = pointerX;
      current.sagVel += pvX * 0.22 - current.sagOffset * 0.12;
      current.sagVel *= 0.8;
      current.sagOffset += current.sagVel;

      const p = current.progress;
      if (p < 0.02 && current.targetProgress === 0) {
        current = null;
        rafId = 0;
        return;
      }

      const r = current.lastRect;
      // Ignore offscreen targets
      if (r.bottom < -40 || r.top > height + 40) {
        current.targetProgress = 0;
        rafId = window.requestAnimationFrame(render);
        return;
      }

      const light = isLight();
      const strandColor = light ? 'rgba(143, 0, 26, ' : 'rgba(255, 107, 122, ';
      const coreColor = light ? 'rgba(212, 25, 60, ' : 'rgba(255, 231, 234, ';

      const isCard = r.height > 88;
      const anchorY = isCard ? Math.max(0, r.top + 12) : r.top + r.height * 0.5;
      const anchors = [
        {
          // Nearest upper-left edge anchor
          ox: Math.max(0, r.left - (isCard ? 85 : 64)),
          oy: Math.max(0, Math.min(anchorY - 68, 0) < 0 ? 0 : Math.max(0, r.top - (isCard ? 96 : 72))),
          tx: r.left + (isCard ? 10 : 6),
          ty: anchorY,
        },
        {
          // Nearest upper-right edge anchor
          ox: Math.min(width, r.right + (isCard ? 85 : 64)),
          oy: Math.max(0, r.top - (isCard ? 96 : 72)),
          tx: r.right - (isCard ? 10 : 6),
          ty: anchorY,
        },
      ];

      ctx.lineCap = 'round';

      anchors.forEach((a, idx) => {
        const curX = a.ox + (a.tx - a.ox) * p;
        const curY = a.oy + (a.ty - a.oy) * p;
        const midX = (a.ox + curX) * 0.5 + current!.sagOffset * (idx === 0 ? 0.55 : -0.45);
        const midY = (a.oy + curY) * 0.5 + (1 - p) * 18 + Math.abs(current!.sagOffset) * 0.25;

        // Soft tinted silk strand
        ctx.strokeStyle = `${strandColor}${0.42 * p})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a.ox, a.oy);
        ctx.quadraticCurveTo(midX, midY, curX, curY);
        ctx.stroke();

        // Crisp highlight silk filament
        ctx.strokeStyle = `${coreColor}${0.62 * p})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(a.ox, a.oy);
        ctx.quadraticCurveTo(midX, midY, curX, curY);
        ctx.stroke();

        // Anchor node splat on element corner
        if (p > 0.35) {
          const dotAlpha = Math.min(1, (p - 0.35) / 0.65);
          ctx.fillStyle = `${coreColor}${0.75 * dotAlpha})`;
          ctx.beginPath();
          ctx.arc(curX, curY, 2.2 * dotAlpha, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `${strandColor}${0.48 * dotAlpha})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(curX, curY, 4.5 * dotAlpha, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      rafId = window.requestAnimationFrame(render);
    };

    const handlePointerOver = (e: PointerEvent) => {
      const target = pickTarget(e.target);
      if (!target) return;
      if (current && current.el === target) {
        current.targetProgress = 1;
        startLoop();
        return;
      }
      current = {
        el: target,
        progress: 0,
        targetProgress: 1,
        lastRect: target.getBoundingClientRect(),
        sagOffset: 0,
        sagVel: 0,
      };
      pointerX = e.clientX;
      pointerPrevX = e.clientX;
      startLoop();
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!current) return;
      const fromTarget = pickTarget(e.target);
      if (fromTarget !== current.el) return;
      const toTarget = pickTarget(e.relatedTarget);
      if (toTarget === current.el) return;
      current.targetProgress = 0;
      startLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
    };

    const handleScroll = () => {
      if (current) startLoop();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[54] hidden md:block"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
