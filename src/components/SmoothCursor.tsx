import { CSSProperties, useEffect, useRef } from 'react';

export interface SmoothCursorProps {
  pointsCount?: number;
  lineWidth?: number;
  springStrength?: number;
  dampening?: number;
  color?: string;
  glowColor?: string;
  blur?: number;
  trailOpacity?: number;
  smoothFactor?: number;
  velocityScale?: boolean;
  mixBlendMode?: GlobalCompositeOperation;
  blendMode?: CSSProperties['mixBlendMode'];
  hoverScale?: number;
  pressScale?: number;
  showOnTouch?: boolean;
  zIndex?: number;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface ClickPulse {
  x: number;
  y: number;
  start: number;
}

function readTokenColor(varName: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return raw || fallback;
}

function getTargetKind(target: EventTarget | null): 'none' | 'text' | 'interactive' {
  if (!(target instanceof Element)) return 'none';
  if (
    target.closest(
      'textarea, [contenteditable="true"], input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])'
    )
  ) {
    return 'text';
  }
  if (
    target.closest('a, button, select, summary, label, [role="button"], [tabindex="0"], [data-cursor="interactive"]')
  ) {
    return 'interactive';
  }
  return 'none';
}

export function SmoothCursor({
  pointsCount = 16,
  lineWidth = 0.28,
  springStrength = 0.65,
  dampening = 0.38,
  color,
  glowColor,
  blur = 2,
  trailOpacity = 0.22,
  smoothFactor = 0.85,
  velocityScale = false,
  mixBlendMode = 'source-over',
  blendMode,
  hoverScale = 0.45,
  pressScale = 0.7,
  showOnTouch = false,
  zIndex = 9999,
  dpr = 2,
  className = '',
  style,
}: SmoothCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');
    if (
      reducedMotionQuery.matches ||
      (!showOnTouch && (coarsePointerQuery.matches || !finePointerQuery.matches))
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.documentElement.classList.add('custom-cursor-active');

    let activeColor = color || readTokenColor('--accent-link', '#ff6b7a');
    let activeGlow = glowColor || readTokenColor('--accent-icon', '#d4193c');
    let activeDotCore = readTokenColor('--text-main', '#ffe7ea');
    let activeHalo = readTokenColor('--bg-page', '#2b010b');

    const syncThemeColors = () => {
      if (!color) activeColor = readTokenColor('--accent-link', '#ff6b7a');
      if (!glowColor) activeGlow = readTokenColor('--accent-icon', '#d4193c');
      activeDotCore = readTokenColor('--text-main', '#ffe7ea');
      activeHalo = readTokenColor('--bg-page', '#2b010b');
    };

    const themeObserver = new MutationObserver(syncThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const count = Math.max(4, pointsCount);
    const points: TrailPoint[] = Array.from({ length: count }, () => ({
      x: -200,
      y: -200,
    }));
    const clickPulses: ClickPulse[] = [];

    const pointer = {
      x: -200,
      y: -200,
      lastX: -200,
      lastY: -200,
      visible: false,
      targetKind: 'none' as 'none' | 'text' | 'interactive',
      pressed: false,
    };

    let width = 0;
    let height = 0;
    let rectLeft = 0;
    let rectTop = 0;
    let currentDpr = Math.min(window.devicePixelRatio || 1, dpr);

    // Measure actual CSS box so canvas backing buffer maps 1:1 to clientX/clientY
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || document.documentElement.clientWidth || window.innerWidth);
      height = Math.max(1, rect.height || document.documentElement.clientHeight || window.innerHeight);
      rectLeft = rect.left;
      rectTop = rect.top;
      currentDpr = Math.min(window.devicePixelRatio || 1, dpr);
      canvas.width = Math.max(1, Math.round(width * currentDpr));
      canvas.height = Math.max(1, Math.round(height * currentDpr));
      ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    };
    resize();

    const toLocalCoords = (clientX: number, clientY: number) => ({
      x: clientX - rectLeft,
      y: clientY - rectTop,
    });

    const seedPoints = (x: number, y: number) => {
      for (let i = 0; i < count; i++) {
        points[i].x = x;
        points[i].y = y;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && !showOnTouch) return;
      const pos = toLocalCoords(e.clientX, e.clientY);
      if (!pointer.visible) {
        seedPoints(pos.x, pos.y);
        pointer.lastX = pos.x;
        pointer.lastY = pos.y;
        pointer.visible = true;
      }
      pointer.x = pos.x;
      pointer.y = pos.y;
      points[0].x = pos.x;
      points[0].y = pos.y;
      pointer.targetKind = getTargetKind(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && !showOnTouch) return;
      const pos = toLocalCoords(e.clientX, e.clientY);
      if (!pointer.visible) {
        seedPoints(pos.x, pos.y);
        pointer.visible = true;
      }
      pointer.x = pos.x;
      pointer.y = pos.y;
      pointer.lastX = pos.x;
      pointer.lastY = pos.y;
      points[0].x = pos.x;
      points[0].y = pos.y;
      pointer.targetKind = getTargetKind(e.target);
      pointer.pressed = true;
      clickPulses.push({ x: pos.x, y: pos.y, start: performance.now() });
      if (clickPulses.length > 4) clickPulses.shift();
    };

    const onPointerUp = () => {
      pointer.pressed = false;
    };

    const onPointerLeave = () => {
      pointer.visible = false;
      pointer.pressed = false;
      pointer.targetKind = 'none';
    };

    const onWindowBlur = () => {
      pointer.pressed = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('blur', onWindowBlur, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let frameId = 0;
    let currentScaleMod = 1;
    let currentRingRadius = 6;
    let currentRingAlpha = 0.35;
    let lastTime = performance.now();

    const PULSE_DURATION = 260;
    // Direct exponential follow rate (higher = tighter hug behind cursor, zero overshoot gap)
    const followRate = Math.min(0.88, Math.max(0.45, springStrength + (0.5 - dampening) * 0.25));

    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick);
      const dt = Math.min(32, Math.max(4, now - lastTime));
      lastTime = now;
      const frameFactor = 1 - Math.pow(1 - followRate, dt / 16.6667);

      ctx.clearRect(0, 0, width, height);

      if (!pointer.visible) return;

      const isInteractive = pointer.targetKind === 'interactive';
      const isText = pointer.targetKind === 'text';

      const targetScale =
        (isInteractive || isText ? hoverScale : 1) * (pointer.pressed ? pressScale : 1);
      currentScaleMod += (targetScale - currentScaleMod) * 0.35;

      const targetRingRadius = pointer.pressed ? 5 : isInteractive ? 11 : 6.5;
      currentRingRadius += (targetRingRadius - currentRingRadius) * 0.38;

      const targetRingAlpha = isText ? 0 : pointer.pressed ? 1 : isInteractive ? 0.95 : 0.62;
      currentRingAlpha += (targetRingAlpha - currentRingAlpha) * 0.32;

      const speed = Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;

      const velBoost = velocityScale ? Math.min(1.18, 1 + speed * 0.004) : 1;

      // Pin head strictly to exact pointer hotspot (zero lag, zero gap)
      points[0].x = pointer.x;
      points[0].y = pointer.y;

      // Tight, frame-rate independent follow directly behind the cursor
      for (let i = 1; i < count; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        curr.x += (prev.x - curr.x) * frameFactor;
        curr.y += (prev.y - curr.y) * frameFactor;
      }

      ctx.save();
      ctx.globalCompositeOperation = mixBlendMode;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (blur > 0) {
        ctx.shadowColor = activeGlow;
        ctx.shadowBlur = blur * 1.5;
      }

      // Draw continuous tapered trail anchored directly at pointer hotspot
      const baseAlphaBoost = isText ? 1.2 : isInteractive ? 1.9 : 2.8;
      for (let i = 0; i < count - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const t = 1 - i / (count - 1);
        const segWidth = Math.max(
          0.65,
          lineWidth * count * Math.pow(t, 1.25) * currentScaleMod * velBoost * 0.32
        );

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);

        if (i < count - 2 && smoothFactor > 0.2) {
          const p3 = points[i + 2];
          const midX = (p2.x + p3.x) * 0.5;
          const midY = (p2.y + p3.y) * 0.5;
          ctx.quadraticCurveTo(
            p2.x,
            p2.y,
            p2.x + (midX - p2.x) * smoothFactor,
            p2.y + (midY - p2.y) * smoothFactor
          );
        } else {
          ctx.lineTo(p2.x, p2.y);
        }

        ctx.strokeStyle = activeColor;
        ctx.globalAlpha = Math.min(0.85, Math.max(0.05, t * trailOpacity * baseAlphaBoost));
        ctx.lineWidth = segWidth;
        ctx.stroke();
      }

      ctx.shadowBlur = 0;

      // Organic symbiote ink-ripple pulse centered at exact click coordinate
      for (let i = clickPulses.length - 1; i >= 0; i--) {
        const pulse = clickPulses[i];
        const progress = (now - pulse.start) / PULSE_DURATION;
        if (progress >= 1) {
          clickPulses.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - progress, 3);
        const baseRadius = 4 + eased * 14;
        const tendrilAmp = (1 - eased) * 2.8;
        const phase = progress * 5.2;
        const segs = 40;

        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const angle = (s / segs) * Math.PI * 2;
          const wave =
            Math.sin(angle * 6 + phase) * 0.6 +
            Math.cos(angle * 10 - phase * 1.4) * 0.4;
          const r = baseRadius + wave * tendrilAmp;
          const x = pulse.x + Math.cos(angle) * r;
          const y = pulse.y + Math.sin(angle) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = activeColor;
        ctx.globalAlpha = (1 - eased) * 0.88;
        ctx.lineWidth = Math.max(0.8, 2.2 * (1 - eased * 0.6));
        ctx.stroke();
      }

      // Precision targeting ring centered exactly on pointer hotspot
      if (currentRingAlpha > 0.02) {
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, currentRingRadius, 0, Math.PI * 2);
        ctx.strokeStyle = activeHalo;
        ctx.globalAlpha = currentRingAlpha * 0.45;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, currentRingRadius, 0, Math.PI * 2);
        ctx.strokeStyle = activeColor;
        ctx.globalAlpha = currentRingAlpha;
        ctx.lineWidth = isInteractive ? 1.5 : 1.1;
        ctx.stroke();
      }

      // Exact center hotspot dot (hidden over text inputs so I-beam stays clear)
      if (!isText) {
        const dotRadius = pointer.pressed ? 2.2 : isInteractive ? 2.6 : 2.2;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, dotRadius + 1.4, 0, Math.PI * 2);
        ctx.fillStyle = activeHalo;
        ctx.globalAlpha = 0.88;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = isInteractive ? activeColor : activeDotCore;
        ctx.globalAlpha = 1;
        ctx.fill();
      }

      ctx.restore();
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      document.documentElement.classList.remove('custom-cursor-active');
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [
    pointsCount,
    lineWidth,
    springStrength,
    dampening,
    color,
    glowColor,
    blur,
    trailOpacity,
    smoothFactor,
    velocityScale,
    mixBlendMode,
    hoverScale,
    pressScale,
    showOnTouch,
    dpr,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full ${className}`}
      style={{
        zIndex,
        width: '100%',
        height: '100%',
        mixBlendMode: blendMode,
        ...style,
      }}
    />
  );
}
