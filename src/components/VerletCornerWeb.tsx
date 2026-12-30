import { useEffect, useRef } from 'react';

interface VerletNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned: boolean;
  restX: number;
  restY: number;
}

interface VerletStick {
  a: number;
  b: number;
  length: number;
  isRadial: boolean;
}

interface VerletCornerWebProps {
  className?: string;
  corner?: 'top-right' | 'top-left';
}

export function VerletCornerWeb({ className = '', corner = 'top-right' }: VerletCornerWebProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    let width = 0;
    let height = 0;
    let nodes: VerletNode[] = [];
    let sticks: VerletStick[] = [];
    let rafId = 0;
    let active = true;
    let needsDraw = true;
    let idleFrames = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      inside: false,
    };

    const buildWeb = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, rect.width || 240);
      height = Math.max(120, rect.height || 240);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = [];
      sticks = [];

      const originX = corner === 'top-right' ? width + 4 : -4;
      const originY = -4;
      const maxRadius = Math.min(width, height) * 0.96;
      const spokeCount = 7;
      const ringCount = 5;

      // Center anchor at corner
      nodes.push({
        x: originX,
        y: originY,
        oldX: originX,
        oldY: originY,
        pinned: true,
        restX: originX,
        restY: originY,
      });

      const ringIndices: number[][] = [];

      for (let r = 1; r <= ringCount; r++) {
        const t = r / ringCount;
        const radius = maxRadius * Math.pow(t, 1.06);
        const row: number[] = [];
        for (let s = 0; s < spokeCount; s++) {
          const frac = s / (spokeCount - 1);
          const angle =
            corner === 'top-right'
              ? Math.PI * 0.5 + frac * Math.PI * 0.5
              : frac * Math.PI * 0.5;
          const x = originX + Math.cos(angle) * radius;
          const y = originY + Math.sin(angle) * radius;
          const pinned = r === ringCount || s === 0 || s === spokeCount - 1;
          nodes.push({
            x,
            y,
            oldX: x,
            oldY: y,
            pinned,
            restX: x,
            restY: y,
          });
          row.push(nodes.length - 1);
        }
        ringIndices.push(row);
      }

      const addStick = (a: number, b: number, isRadial: boolean) => {
        const na = nodes[a];
        const nb = nodes[b];
        const dx = nb.x - na.x;
        const dy = nb.y - na.y;
        // Slight tension on radial spokes so the web pulls taut naturally
        const length = Math.hypot(dx, dy) * (isRadial ? 0.99 : 0.97);
        sticks.push({ a, b, length, isRadial });
      };

      // Hub to first ring
      for (let s = 0; s < spokeCount; s++) {
        addStick(0, ringIndices[0][s], true);
      }

      // Rings & radial spokes
      for (let r = 0; r < ringCount; r++) {
        for (let s = 0; s < spokeCount - 1; s++) {
          addStick(ringIndices[r][s], ringIndices[r][s + 1], false);
        }
        if (r < ringCount - 1) {
          for (let s = 0; s < spokeCount; s++) {
            addStick(ringIndices[r][s], ringIndices[r + 1][s], true);
          }
        }
      }

      needsDraw = true;
    };

    const drawWeb = () => {
      ctx.clearRect(0, 0, width, height);
      const light = isLight();
      const radialColor = light ? 'rgba(143, 0, 26, 0.24)' : 'rgba(255, 107, 122, 0.28)';
      const ringColor = light ? 'rgba(143, 0, 26, 0.16)' : 'rgba(255, 107, 122, 0.18)';
      const nodeColor = light ? 'rgba(212, 25, 60, 0.34)' : 'rgba(255, 231, 234, 0.32)';

      ctx.lineCap = 'round';

      // Draw concentric silk strands with slight sag midpoint for organic tension
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < sticks.length; i++) {
        const s = sticks[i];
        if (s.isRadial) continue;
        const a = nodes[s.a];
        const b = nodes[s.b];
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;
        const originX = corner === 'top-right' ? width : 0;
        const pullX = (originX - midX) * 0.06;
        const pullY = (0 - midY) * 0.06;
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(midX + pullX, midY + pullY, b.x, b.y);
      }
      ctx.stroke();

      // Draw radial spokes
      ctx.strokeStyle = radialColor;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < sticks.length; i++) {
        const s = sticks[i];
        if (!s.isRadial) continue;
        const a = nodes[s.a];
        const b = nodes[s.b];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // Delicate dew/intersection nodes on inner points
      ctx.fillStyle = nodeColor;
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.pinned) continue;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const stepPhysics = () => {
      const friction = 0.89;
      const returnSpring = 0.045;
      let totalEnergy = 0;

      const pvX = pointer.inside ? Math.max(-18, Math.min(18, pointer.x - pointer.prevX)) : 0;
      const pvY = pointer.inside ? Math.max(-18, Math.min(18, pointer.y - pointer.prevY)) : 0;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.pinned) continue;

        let vx = (n.x - n.oldX) * friction;
        let vy = (n.y - n.oldY) * friction;

        // Gentle spring back to rest shape
        vx += (n.restX - n.x) * returnSpring;
        vy += (n.restY - n.y) * returnSpring;

        // Pointer push/stretch influence
        if (pointer.inside) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 84;
          if (dist < radius && dist > 0.01) {
            const influence = Math.pow(1 - dist / radius, 1.6);
            vx += pvX * influence * 0.42 + (dx / dist) * influence * 1.4;
            vy += pvY * influence * 0.42 + (dy / dist) * influence * 1.4;
          }
        }

        n.oldX = n.x;
        n.oldY = n.y;
        n.x += vx;
        n.y += vy;

        totalEnergy += Math.abs(vx) + Math.abs(vy);
      }

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      // Constraint relaxation
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < sticks.length; i++) {
          const s = sticks[i];
          const a = nodes[s.a];
          const b = nodes[s.b];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - s.length) / dist;
          const offsetX = dx * diff * 0.5;
          const offsetY = dy * diff * 0.5;

          if (!a.pinned && !b.pinned) {
            a.x += offsetX;
            a.y += offsetY;
            b.x -= offsetX;
            b.y -= offsetY;
          } else if (!a.pinned) {
            a.x += offsetX * 2;
            a.y += offsetY * 2;
          } else if (!b.pinned) {
            b.x -= offsetX * 2;
            b.y -= offsetY * 2;
          }
        }
      }

      return totalEnergy;
    };

    const tick = () => {
      if (!active) return;
      const energy = stepPhysics();
      drawWeb();

      if (energy < 0.08 && !pointer.inside) {
        idleFrames++;
        if (idleFrames > 30) {
          needsDraw = false;
          rafId = 0;
          return;
        }
      } else {
        idleFrames = 0;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (reducedMotion || rafId) return;
      idleFrames = 0;
      needsDraw = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const wasInside = pointer.inside;
      const pad = 42;
      pointer.inside =
        localX >= -pad && localX <= rect.width + pad && localY >= -pad && localY <= rect.height + pad;

      if (pointer.inside) {
        if (!wasInside) {
          pointer.prevX = localX;
          pointer.prevY = localY;
        }
        pointer.x = localX;
        pointer.y = localY;
        wake();
      }
    };

    const handlePointerLeave = () => {
      pointer.inside = false;
    };

    const handleResize = () => {
      buildWeb();
      drawWeb();
    };

    const themeObserver = new MutationObserver(() => {
      if (needsDraw || reducedMotion || !rafId) {
        drawWeb();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    buildWeb();
    drawWeb();

    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
    } else {
      window.addEventListener('resize', handleResize, { passive: true });
    }

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [corner]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
