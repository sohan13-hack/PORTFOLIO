import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Bolt {
  points: Point[];
  branches: Point[][];
  age: number;
  maxAge: number;
  thickness: number;
}

function generateArc(x1: number, y1: number, x2: number, y2: number, displace: number, depth: number): Point[] {
  if (depth === 0) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace;
  const left = generateArc(x1, y1, midX, midY, displace * 0.55, depth - 1);
  const right = generateArc(midX, midY, x2, y2, displace * 0.55, depth - 1);
  return left.slice(0, -1).concat(right);
}

export function VenomStrikeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    let width = 0;
    let height = 0;
    let bolts: Bolt[] = [];
    let rafId = 0;
    let lastTime = 0;
    let active = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const strokePolyline = (pts: Point[]) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    };

    const render = (now: number) => {
      if (!active) return;
      const dt = lastTime ? Math.min(48, now - lastTime) : 16;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (bolts.length === 0) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      const light = isLight();
      const glowColor = light ? 'rgba(212, 25, 60, ' : 'rgba(212, 25, 60, ';
      const midColor = light ? 'rgba(143, 0, 26, ' : 'rgba(255, 107, 122, ';
      const coreColor = light ? 'rgba(255, 231, 234, ' : 'rgba(255, 231, 234, ';

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const remaining: Bolt[] = [];

      for (const bolt of bolts) {
        bolt.age += dt;
        if (bolt.age >= bolt.maxAge) continue;

        const progress = bolt.age / bolt.maxAge;
        // Slight crisp stutter flicker like animated Miles Morales bio-electricity
        const flicker = Math.sin(progress * Math.PI * 5) > -0.65 ? 1 : 0.35;
        const alpha = Math.max(0, (1 - progress) * flicker);

        // Outer electric glow
        ctx.strokeStyle = `${glowColor}${alpha * 0.45})`;
        ctx.lineWidth = bolt.thickness * 4.2;
        strokePolyline(bolt.points);

        // Mid arc
        ctx.strokeStyle = `${midColor}${alpha * 0.85})`;
        ctx.lineWidth = bolt.thickness * 1.9;
        strokePolyline(bolt.points);

        // Hot core filament
        ctx.strokeStyle = `${coreColor}${alpha * 0.95})`;
        ctx.lineWidth = bolt.thickness * 0.85;
        strokePolyline(bolt.points);

        // Sub-branches
        for (const branch of bolt.branches) {
          ctx.strokeStyle = `${midColor}${alpha * 0.7})`;
          ctx.lineWidth = bolt.thickness * 1.05;
          strokePolyline(branch);

          ctx.strokeStyle = `${coreColor}${alpha * 0.8})`;
          ctx.lineWidth = bolt.thickness * 0.5;
          strokePolyline(branch);
        }

        remaining.push(bolt);
      }

      bolts = remaining;
      if (bolts.length > 0) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const spawnStrike = (originX: number, originY: number) => {
      const boltCount = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < boltCount; i++) {
        const angle = (Math.PI * 2 * i) / boltCount + (Math.random() - 0.5) * 0.85;
        const dist = 42 + Math.random() * 54;
        const endX = originX + Math.cos(angle) * dist;
        const endY = originY + Math.sin(angle) * dist;
        const points = generateArc(originX, originY, endX, endY, 26, 3);

        const branches: Point[][] = [];
        const branchIdx = Math.floor(points.length * (0.35 + Math.random() * 0.3));
        const bp = points[branchIdx];
        if (bp) {
          const bAngle = angle + (Math.random() > 0.5 ? 0.65 : -0.65);
          const bDist = 18 + Math.random() * 24;
          branches.push(
            generateArc(
              bp.x,
              bp.y,
              bp.x + Math.cos(bAngle) * bDist,
              bp.y + Math.sin(bAngle) * bDist,
              14,
              2,
            ),
          );
        }

        bolts.push({
          points,
          branches,
          age: 0,
          maxAge: 260 + Math.random() * 110,
          thickness: 1.1 + Math.random() * 0.55,
        });
      }

      // Cap active bolts cleanly
      if (bolts.length > 6) {
        bolts = bolts.slice(-6);
      }

      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(render);
      }
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest('.cherry-pill-btn');
      if (!btn || btn.hasAttribute('disabled')) return;
      const rect = canvas.getBoundingClientRect();
      spawnStrike(e.clientX - rect.left, e.clientY - rect.top);
    };

    const handleCustomEvent = (e: Event) => {
      const custom = e as CustomEvent<{ x?: number; y?: number }>;
      const rect = canvas.getBoundingClientRect();
      const x = (custom.detail?.x ?? window.innerWidth * 0.5) - rect.left;
      const y = (custom.detail?.y ?? window.innerHeight * 0.5) - rect.top;
      spawnStrike(x, y);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('click', handleClick, { passive: true });
    window.addEventListener('sohan:venom-strike', handleCustomEvent);

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('click', handleClick);
      window.removeEventListener('sohan:venom-strike', handleCustomEvent);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[56]"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
