import { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Play, RotateCcw } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { trackEvent } from '../utils/analytics';

const BEST_SCORE_KEY = 'sohan_weblab_best_v1';
const ROUND_DURATION_MS = 20000;
const CALLOUT_WORDS = ['THWIP!', 'SNAP!', 'CLEAN!', 'ZAP!', 'LOCKED!'];

type GamePhase = 'idle' | 'playing' | 'finished';

interface Target {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  isBonus: boolean;
}

interface ShotStrand {
  tx: number;
  ty: number;
  age: number;
  maxAge: number;
  hit: boolean;
}

interface Callout {
  x: number;
  y: number;
  text: string;
  age: number;
  maxAge: number;
  isBullseye: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
}

function readBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score: number) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage quota errors
  }
}

export function WebLabSection() {
  const { ref: sectionRef, visible } = useScrollReveal<HTMLElement>(0.1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);
  const [timeLeftSec, setTimeLeftSec] = useState(20);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [isNewBest, setIsNewBest] = useState(false);

  const stateRef = useRef({
    phase: 'idle' as GamePhase,
    width: 640,
    height: 360,
    targets: [] as Target[],
    strands: [] as ShotStrand[],
    callouts: [] as Callout[],
    particles: [] as Particle[],
    pointerX: -999,
    pointerY: -999,
    pointerInside: false,
    nextId: 1,
    spawnCooldown: 0,
    elapsedMs: 0,
    lastFrameTime: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hits: 0,
    shots: 0,
    lastDisplaySec: 20,
    reducedMotion: false,
  });

  const finishRound = useCallback(() => {
    const s = stateRef.current;
    s.phase = 'finished';
    setPhase('finished');
    setTimeLeftSec(0);

    const prevBest = readBestScore();
    if (s.score > prevBest) {
      writeBestScore(s.score);
      setBestScore(s.score);
      setIsNewBest(true);
    } else {
      setIsNewBest(false);
    }

    trackEvent('weblab_round_complete', {
      score: s.score,
      hits: s.hits,
      shots: s.shots,
    });
  }, []);

  const spawnTarget = useCallback((isIdleDemo = false) => {
    const s = stateRef.current;
    const padX = Math.max(46, s.width * 0.08);
    const padY = Math.max(44, s.height * 0.14);
    const isBonus = !isIdleDemo && Math.random() < 0.24;
    const radius = isBonus ? 20 : 25 + Math.random() * 8;
    const x = padX + Math.random() * Math.max(40, s.width - padX * 2);
    const y = padY + Math.random() * Math.max(40, s.height - padY * 2 - 36);
    const speed = isIdleDemo ? 0.22 : s.reducedMotion ? 0 : isBonus ? 1.45 : 0.72 + Math.random() * 0.65;
    const angle = Math.random() * Math.PI * 2;

    s.targets.push({
      id: s.nextId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      age: 0,
      maxAge: isIdleDemo ? 6800 : isBonus ? 2550 : 3400,
      isBonus,
    });
  }, []);

  const startRound = useCallback(() => {
    const s = stateRef.current;
    s.phase = 'playing';
    s.targets = [];
    s.strands = [];
    s.callouts = [];
    s.particles = [];
    s.score = 0;
    s.streak = 0;
    s.bestStreak = 0;
    s.hits = 0;
    s.shots = 0;
    s.elapsedMs = 0;
    s.spawnCooldown = 140;
    s.lastDisplaySec = Math.ceil(ROUND_DURATION_MS / 1000);
    s.lastFrameTime = 0;

    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setHits(0);
    setShots(0);
    setIsNewBest(false);
    setTimeLeftSec(Math.ceil(ROUND_DURATION_MS / 1000));
    setPhase('playing');

    spawnTarget(false);
    spawnTarget(false);
    trackEvent('weblab_round_start');
  }, [spawnTarget]);

  const fireShot = useCallback(
    (localX: number, localY: number, clientX: number, clientY: number) => {
      const s = stateRef.current;
      if (s.phase !== 'playing') return;

      s.shots += 1;
      setShots(s.shots);

      // Find closest target under the shot (generous forgiving hit margin for fun feel)
      let hitIndex = -1;
      let hitDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < s.targets.length; i++) {
        const t = s.targets[i];
        const dist = Math.hypot(localX - t.x, localY - t.y);
        if (dist <= t.radius + 12 && dist < hitDist) {
          hitDist = dist;
          hitIndex = i;
        }
      }

      const hit = hitIndex !== -1;
      s.strands.push({
        tx: localX,
        ty: localY,
        age: 0,
        maxAge: 280,
        hit,
      });

      if (hit) {
        const target = s.targets[hitIndex];
        s.targets.splice(hitIndex, 1);

        const isBullseye = hitDist <= target.radius * 0.48;
        s.streak += 1;
        s.hits += 1;
        if (s.streak > s.bestStreak) s.bestStreak = s.streak;

        const multiplier = Math.min(4, 1 + Math.floor((s.streak - 1) / 3));
        const basePoints = target.isBonus ? 25 : isBullseye ? 20 : 10;
        const gained = basePoints * multiplier;
        s.score += gained;

        setScore(s.score);
        setStreak(s.streak);
        setBestStreak(s.bestStreak);
        setHits(s.hits);

        const word = target.isBonus
          ? `+${gained} BONUS`
          : isBullseye
            ? `${CALLOUT_WORDS[Math.floor(Math.random() * CALLOUT_WORDS.length)]} +${gained}`
            : `+${gained}`;

        s.callouts.push({
          x: target.x,
          y: target.y - 6,
          text: word,
          age: 0,
          maxAge: 620,
          isBullseye: isBullseye || target.isBonus,
        });

        // Subtle Cherry Cola spark burst
        const burstCount = s.reducedMotion ? 0 : isBullseye || target.isBonus ? 12 : 7;
        for (let p = 0; p < burstCount; p++) {
          const angle = (Math.PI * 2 * p) / burstCount + (Math.random() - 0.5) * 0.4;
          const speed = 1.6 + Math.random() * 2.8;
          s.particles.push({
            x: target.x,
            y: target.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            maxAge: 340 + Math.random() * 140,
            size: 1.8 + Math.random() * 1.8,
          });
        }

        // Cross-page synergy: trigger bio-electric Venom Strike on bullseye, bonus, or streak milestones
        if (!s.reducedMotion && (isBullseye || target.isBonus || s.streak % 4 === 0)) {
          window.dispatchEvent(
            new CustomEvent('sohan:venom-strike', { detail: { x: clientX, y: clientY } })
          );
        }

        if (s.targets.length < 2) {
          spawnTarget(false);
        }
      } else {
        s.streak = 0;
        setStreak(0);
        s.callouts.push({
          x: localX,
          y: localY,
          text: 'MISS',
          age: 0,
          maxAge: 380,
          isBullseye: false,
        });
      }
    },
    [spawnTarget]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    let rafId = 0;
    let active = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(240, rect.width || 640);
      const height = Math.max(240, rect.height || 360);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.width = width;
      s.height = height;
    };

    const seedIdleTargets = () => {
      s.targets = [];
      for (let i = 0; i < 3; i++) {
        spawnTarget(true);
      }
    };

    const drawBackgroundGrid = (light: boolean) => {
      const step = 28;
      ctx.fillStyle = light ? 'rgba(143, 0, 26, 0.08)' : 'rgba(255, 107, 122, 0.09)';
      for (let y = step * 0.5; y < s.height; y += step) {
        for (let x = step * 0.5; x < s.width; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Faint web anchor arc around bottom shooter mount
      const ox = s.width * 0.5;
      const oy = s.height + 2;
      ctx.strokeStyle = light ? 'rgba(143, 0, 26, 0.14)' : 'rgba(255, 107, 122, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ox, oy, 36, Math.PI, Math.PI * 2);
      ctx.stroke();
    };

    const render = (now: number) => {
      if (!active) return;
      const dt = s.lastFrameTime ? Math.min(48, now - s.lastFrameTime) : 16;
      s.lastFrameTime = now;

      const light = isLight();
      const accent = light ? '#8f001a' : '#ff6b7a';
      const primary = '#d4193c';
      const ink = light ? '#2b010b' : '#ffe7ea';

      ctx.clearRect(0, 0, s.width, s.height);
      drawBackgroundGrid(light);

      // Update game timer & spawning
      if (s.phase === 'playing') {
        s.elapsedMs += dt;
        const leftMs = Math.max(0, ROUND_DURATION_MS - s.elapsedMs);
        const displaySec = Math.ceil(leftMs / 1000);
        if (displaySec !== s.lastDisplaySec) {
          s.lastDisplaySec = displaySec;
          setTimeLeftSec(displaySec);
        }
        if (leftMs <= 0) {
          finishRound();
        } else {
          s.spawnCooldown -= dt;
          if (s.spawnCooldown <= 0 && s.targets.length < 4) {
            spawnTarget(false);
            s.spawnCooldown = Math.max(580, 1080 - s.elapsedMs * 0.018);
          }
        }
      } else if (s.phase === 'idle' && s.targets.length < 3) {
        spawnTarget(true);
      }

      // Move & draw targets
      const nextTargets: Target[] = [];
      for (const t of s.targets) {
        t.age += dt;
        if (s.phase === 'playing' && t.age >= t.maxAge) {
          s.streak = 0;
          setStreak(0);
          continue;
        }
        if (s.phase === 'idle' && t.age >= t.maxAge) {
          continue;
        }

        if (!s.reducedMotion) {
          t.x += t.vx * (dt / 16);
          t.y += t.vy * (dt / 16);

          if (t.x < t.radius + 14 || t.x > s.width - t.radius - 14) t.vx *= -1;
          if (t.y < t.radius + 14 || t.y > s.height - t.radius - 36) t.vy *= -1;
        }

        const lifeRatio = Math.max(0, 1 - t.age / t.maxAge);
        const popIn = Math.min(1, t.age / 180);
        const drawR = t.radius * (0.75 + 0.25 * popIn) * (s.phase === 'idle' ? 0.92 : 1);
        const alpha = s.phase === 'idle' ? 0.42 : Math.min(1, lifeRatio * 3.2);

        ctx.save();
        ctx.globalAlpha = alpha;

        // Countdown ring around active targets
        if (s.phase === 'playing') {
          ctx.strokeStyle = t.isBonus ? ink : accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x, t.y, drawR + 5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * lifeRatio);
          ctx.stroke();
        }

        // Outer concentric ring
        ctx.fillStyle = t.isBonus ? primary : light ? 'rgba(255, 245, 246, 0.92)' : 'rgba(84, 0, 18, 0.88)';
        ctx.strokeStyle = t.isBonus ? ink : accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(t.x, t.y, drawR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner radial web crosshair ticks
        ctx.strokeStyle = t.isBonus ? 'rgba(255, 231, 234, 0.65)' : light ? 'rgba(143, 0, 26, 0.45)' : 'rgba(255, 107, 122, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(t.x - drawR, t.y);
        ctx.lineTo(t.x + drawR, t.y);
        ctx.moveTo(t.x, t.y - drawR);
        ctx.lineTo(t.x, t.y + drawR);
        ctx.stroke();

        // Bullseye center
        ctx.fillStyle = t.isBonus ? '#ffe7ea' : primary;
        ctx.beginPath();
        ctx.arc(t.x, t.y, drawR * 0.34, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
        nextTargets.push(t);
      }
      s.targets = nextTargets;

      // Draw silk shot strands from bottom shooter
      const originX = s.width * 0.5;
      const originY = s.height + 2;
      const nextStrands: ShotStrand[] = [];
      for (const strand of s.strands) {
        strand.age += dt;
        if (strand.age >= strand.maxAge) continue;
        const p = strand.age / strand.maxAge;
        const alpha = 1 - p;
        const twang = s.reducedMotion ? 0 : Math.sin(p * Math.PI * 5) * (1 - p) * 10;

        ctx.strokeStyle = strand.hit
          ? light
            ? `rgba(143, 0, 26, ${alpha * 0.9})`
            : `rgba(255, 231, 234, ${alpha * 0.92})`
          : `rgba(255, 107, 122, ${alpha * 0.55})`;
        ctx.lineWidth = strand.hit ? 2.2 : 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.quadraticCurveTo(
          (originX + strand.tx) * 0.5 + twang,
          (originY + strand.ty) * 0.5,
          strand.tx,
          strand.ty
        );
        ctx.stroke();

        // Tiny radial web splat on impact
        if (strand.hit) {
          ctx.strokeStyle = light
            ? `rgba(212, 25, 60, ${alpha * 0.65})`
            : `rgba(255, 107, 122, ${alpha * 0.65})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(strand.tx, strand.ty, 6 + p * 18, 0, Math.PI * 2);
          ctx.stroke();
        }

        nextStrands.push(strand);
      }
      s.strands = nextStrands;

      // Update & draw sparks
      const nextParticles: Particle[] = [];
      for (const pt of s.particles) {
        pt.age += dt;
        if (pt.age >= pt.maxAge) continue;
        pt.x += pt.vx * (dt / 16);
        pt.y += pt.vy * (dt / 16);
        pt.vy += 0.08 * (dt / 16);
        const alpha = 1 - pt.age / pt.maxAge;
        ctx.fillStyle = light
          ? `rgba(212, 25, 60, ${alpha})`
          : `rgba(255, 231, 234, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        nextParticles.push(pt);
      }
      s.particles = nextParticles;

      // Draw crisp comic callouts
      const nextCallouts: Callout[] = [];
      for (const c of s.callouts) {
        c.age += dt;
        if (c.age >= c.maxAge) continue;
        const p = c.age / c.maxAge;
        const alpha = Math.min(1, (1 - p) * 1.4);
        const floatY = s.reducedMotion ? 0 : p * 22;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = c.isBullseye
          ? 'italic 700 18px "Fraunces", Georgia, serif'
          : '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = c.isBullseye ? (light ? '#8f001a' : '#ffe7ea') : accent;
        ctx.fillText(c.text, c.x, c.y - floatY);
        ctx.restore();
        nextCallouts.push(c);
      }
      s.callouts = nextCallouts;

      // Subtle hover targeting reticle inside arena
      if (s.phase === 'playing' && s.pointerInside) {
        ctx.save();
        ctx.strokeStyle = light ? 'rgba(143, 0, 26, 0.5)' : 'rgba(255, 107, 122, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(s.pointerX, s.pointerY, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s.pointerX - 18, s.pointerY);
        ctx.lineTo(s.pointerX - 8, s.pointerY);
        ctx.moveTo(s.pointerX + 8, s.pointerY);
        ctx.lineTo(s.pointerX + 18, s.pointerY);
        ctx.moveTo(s.pointerX, s.pointerY - 18);
        ctx.lineTo(s.pointerX, s.pointerY - 8);
        ctx.moveTo(s.pointerX, s.pointerY + 8);
        ctx.lineTo(s.pointerX, s.pointerY + 18);
        ctx.stroke();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    resize();
    seedIdleTargets();
    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [finishRound, spawnTarget]);

  const accuracy = shots > 0 ? Math.round((hits / shots) * 100) : 0;

  return (
    <section
      id="lab"
      ref={sectionRef}
      className="relative border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      <div
        className={`reveal-up ${visible ? 'reveal-visible' : ''} mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10`}
      >
        {/* Editorial Heading & Live Scoreboard */}
        <div className="flex flex-col gap-6 border-b border-[var(--border-color)]/70 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-[var(--accent-link)]">
              Interactive lab
            </p>
            <h2 className="chromatic-hover font-display text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-main)]">
              Test your{' '}
              <em className="type-italic-accent type-flourish">reflexes.</em>
            </h2>
          </div>

          {/* Hairline Score Readout */}
          <dl className="grid grid-cols-4 gap-5 border-t border-[var(--border-color)]/60 pt-4 font-mono text-xs tabular-nums sm:gap-8 lg:border-t-0 lg:pt-0">
            <div className="flex flex-col gap-1">
              <dt className="text-[11px] text-[var(--text-muted)]">Score</dt>
              <dd className="text-lg font-semibold text-[var(--text-main)]">{score}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-[11px] text-[var(--text-muted)]">Streak</dt>
              <dd className="text-lg font-semibold text-[var(--accent-link)]">
                {streak > 0 ? `${streak}x` : '0x'}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-[11px] text-[var(--text-muted)]">Time</dt>
              <dd className="text-lg font-semibold text-[var(--text-main)]">{timeLeftSec}s</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-[11px] text-[var(--text-muted)]">Best</dt>
              <dd className="text-lg font-semibold text-[var(--text-main)]">{bestScore}</dd>
            </div>
          </dl>
        </div>

        {/* Framed Interactive Arena */}
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
          {/* Subtle top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)]/70 bg-[var(--bg-surface-elevated)]/55 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
              <Crosshair className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
              <span>thwip-target-arena · tap or click rings</span>
            </span>
            {phase === 'playing' && (
              <span className="font-mono text-[11px] tabular-nums text-[var(--accent-link)]">
                {hits} hits · {accuracy}% acc
              </span>
            )}
          </div>

          <div className="relative h-[300px] w-full sm:h-[360px] lg:h-[390px]">
            <canvas
              ref={canvasRef}
              data-skip-global-web="true"
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                stateRef.current.pointerX = e.clientX - rect.left;
                stateRef.current.pointerY = e.clientY - rect.top;
                stateRef.current.pointerInside = true;
              }}
              onPointerLeave={() => {
                stateRef.current.pointerInside = false;
              }}
              onPointerDown={(e) => {
                if (stateRef.current.phase !== 'playing') return;
                const rect = e.currentTarget.getBoundingClientRect();
                fireShot(e.clientX - rect.left, e.clientY - rect.top, e.clientX, e.clientY);
              }}
              role="img"
              aria-label="Interactive web-shooting target arena"
              className={`block h-full w-full touch-none select-none ${
                phase === 'playing' ? 'cursor-crosshair' : ''
              }`}
              style={{ width: '100%', height: '100%' }}
            />

            {/* Idle / Finish Overlay Prompt */}
            {phase !== 'playing' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[var(--bg-page)]/45 p-6 text-center backdrop-blur-[2px]">
                {phase === 'idle' ? (
                  <>
                    <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text-main)] sm:text-3xl">
                      Snap the drifting rings in{' '}
                      <em className="italic text-[var(--accent-link)]">20 seconds.</em>
                    </p>
                    <p className="max-w-[42ch] text-sm text-[var(--text-muted)]">
                      Bullseyes and crimson bonus targets build your streak multiplier and spark a Venom Strike.
                    </p>
                    <button
                      type="button"
                      onClick={startRound}
                      className="pointer-events-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg cherry-pill-btn px-6 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Start 20s run</span>
                    </button>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-link)]">
                      {isNewBest ? 'New personal best' : 'Round complete'}
                    </p>
                    <p className="font-display text-4xl font-semibold tabular-nums text-[var(--text-main)] sm:text-5xl">
                      {score} pts
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {hits} hits · {accuracy}% accuracy · {bestStreak}x max streak
                    </p>
                    <button
                      type="button"
                      onClick={startRound}
                      className="pointer-events-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg cherry-pill-btn px-6 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Play again</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
