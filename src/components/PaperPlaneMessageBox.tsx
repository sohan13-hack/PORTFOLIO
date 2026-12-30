import { CSSProperties, FormEvent, ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { captureUtmParams, trackEvent, UTM_KEYS } from '../utils/analytics';
import { ConfirmModal } from './ConfirmModal';

const RECIPIENT_NAME = 'Sohan Jana';
const MAX_MESSAGE_LENGTH = 90;
const MAX_NAME_LENGTH = 60;

const QUICK_PROMPTS = [
  { label: '3D idea', text: 'Hey Sohan! I have a cool idea for an interactive 3D site.' },
  { label: 'Quick hello', text: 'Loved the Spider-Verse motion on your portfolio!' },
  { label: 'Collab', text: 'Would love to team up on a fun creative web project.' },
];

type BoxPhase =
  | 'idle'
  | 'submitting'
  | 'error'
  | 'printing'
  | 'tearing'
  | 'folding'
  | 'flying'
  | 'landed'
  | 'popup';

interface ReceiptData {
  receiptId: string;
  from: string;
  to: string;
  message: string;
  dateLabel: string;
  timeLabel: string;
  bars: number[];
}

interface FlightFrame {
  x: number;
  y: number;
  angleDeg: number;
  scale: number;
  opacity: number;
  trailPath: string;
  trailLength: number;
  trailDrawn: number;
}

const CONFETTI_PIECES = [
  { id: 1, left: '14%', delay: '40ms', x: '-42px', y: '68px', rot: '-210deg', color: 'var(--btn-primary)' },
  { id: 2, left: '22%', delay: '90ms', x: '-18px', y: '86px', rot: '165deg', color: 'var(--accent-link)' },
  { id: 3, left: '31%', delay: '20ms', x: '-26px', y: '58px', rot: '240deg', color: 'var(--success-icon)' },
  { id: 4, left: '39%', delay: '120ms', x: '8px', y: '74px', rot: '-145deg', color: 'var(--text-main)' },
  { id: 5, left: '48%', delay: '60ms', x: '-6px', y: '92px', rot: '310deg', color: 'var(--btn-primary)' },
  { id: 6, left: '54%', delay: '110ms', x: '16px', y: '66px', rot: '-260deg', color: 'var(--accent-link)' },
  { id: 7, left: '63%', delay: '30ms', x: '24px', y: '84px', rot: '190deg', color: 'var(--success-icon)' },
  { id: 8, left: '72%', delay: '80ms', x: '36px', y: '62px', rot: '-180deg', color: 'var(--text-main)' },
  { id: 9, left: '80%', delay: '50ms', x: '48px', y: '78px', rot: '250deg', color: 'var(--btn-primary)' },
  { id: 10, left: '88%', delay: '130ms', x: '30px', y: '90px', rot: '-220deg', color: 'var(--accent-link)' },
];

function buildBarcodePattern(seed: string): number[] {
  const widths: number[] = [];
  for (let i = 0; i < 26; i++) {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    widths.push((code % 3) + 1);
  }
  return widths;
}

function cubicBezierPoint(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

function cubicBezierTangent(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  return [
    3 * u * u * (p1[0] - p0[0]) +
      6 * u * t * (p2[0] - p1[0]) +
      3 * t * t * (p3[0] - p2[0]),
    3 * u * u * (p1[1] - p0[1]) +
      6 * u * t * (p2[1] - p1[1]) +
      3 * t * t * (p3[1] - p2[1]),
  ];
}

export function PaperPlaneMessageBox() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [phase, setPhase] = useState<BoxPhase>('idle');
  const [foldStage, setFoldStage] = useState<0 | 1 | 2 | 3>(0);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; message?: string }>({});
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [flightFrame, setFlightFrame] = useState<FlightFrame | null>(null);
  const [showLandingBurst, setShowLandingBurst] = useState(false);
  const utmParams = useMemo(() => captureUtmParams(), []);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const foldAnchorRef = useRef<HTMLDivElement>(null);
  const sendBtnRef = useRef<HTMLButtonElement>(null);
  const shareAgainBtnRef = useRef<HTMLButtonElement>(null);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const clearScheduledAnimations = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledAnimations();
    };
  }, [clearScheduledAnimations]);

  useEffect(() => {
    if (!popupOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopupOpen(false);
      }
    };

    const focusTimer = window.setTimeout(() => {
      shareAgainBtnRef.current?.focus();
    }, 60);

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [popupOpen]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const startFlightAnimation = useCallback(
    (onLanded: () => void) => {
      const originRect = foldAnchorRef.current?.getBoundingClientRect();
      const targetRect = sendBtnRef.current?.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const startPt: [number, number] = originRect
        ? [originRect.left + originRect.width / 2, originRect.top + originRect.height / 2]
        : [vw * 0.55, vh * 0.5];

      const endPt: [number, number] = targetRect
        ? [targetRect.left + targetRect.width / 2, targetRect.top + targetRect.height / 2]
        : [vw * 0.55, vh * 0.72];

      // Leg 1: Fly off screen to top-right
      const offPt: [number, number] = [vw + 90, Math.max(-70, startPt[1] - 240)];
      const leg1C1: [number, number] = [startPt[0] + Math.min(180, vw * 0.25), startPt[1] - 90];
      const leg1C2: [number, number] = [vw * 0.85, Math.max(40, startPt[1] - 210)];

      // Leg 2: Return smoothly from off-screen top/left toward the Send button
      const reEntryPt: [number, number] = [-80, Math.max(64, endPt[1] - 260)];
      const leg2C1: [number, number] = [vw * 0.28, Math.max(48, endPt[1] - 230)];
      const leg2C2: [number, number] = [endPt[0] - Math.min(140, vw * 0.16), endPt[1] - 90];

      const pathD = [
        `M ${startPt[0].toFixed(1)} ${startPt[1].toFixed(1)}`,
        `C ${leg1C1[0].toFixed(1)} ${leg1C1[1].toFixed(1)}, ${leg1C2[0].toFixed(1)} ${leg1C2[1].toFixed(1)}, ${offPt[0].toFixed(1)} ${offPt[1].toFixed(1)}`,
        `M ${reEntryPt[0].toFixed(1)} ${reEntryPt[1].toFixed(1)}`,
        `C ${leg2C1[0].toFixed(1)} ${leg2C1[1].toFixed(1)}, ${leg2C2[0].toFixed(1)} ${leg2C2[1].toFixed(1)}, ${endPt[0].toFixed(1)} ${endPt[1].toFixed(1)}`,
      ].join(' ');

      const totalLength = 1000;
      const flightDuration = 1850;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / flightDuration);

        let pos: [number, number];
        let tangent: [number, number];
        let opacity = 1;
        let scale = 1;

        if (progress <= 0.5) {
          const u = progress / 0.5;
          const eased = 1 - Math.pow(1 - u, 2.2);
          pos = cubicBezierPoint(eased, startPt, leg1C1, leg1C2, offPt);
          tangent = cubicBezierTangent(eased, startPt, leg1C1, leg1C2, offPt);
          scale = 1 + u * 0.12;
          if (u > 0.82) {
            opacity = Math.max(0, 1 - (u - 0.82) / 0.18);
          }
        } else {
          const u = (progress - 0.5) / 0.5;
          const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          pos = cubicBezierPoint(eased, reEntryPt, leg2C1, leg2C2, endPt);
          tangent = cubicBezierTangent(eased, reEntryPt, leg2C1, leg2C2, endPt);
          scale = 1.1 - u * 0.32;
          if (u < 0.12) {
            opacity = u / 0.12;
          }
        }

        const angleDeg = (Math.atan2(tangent[1], tangent[0]) * 180) / Math.PI;
        setFlightFrame({
          x: pos[0],
          y: pos[1],
          angleDeg,
          scale,
          opacity,
          trailPath: pathD,
          trailLength: totalLength,
          trailDrawn: totalLength * progress,
        });

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setFlightFrame(null);
          onLanded();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    []
  );

  const runSuccessSequence = useCallback(
    (confirmedReceipt: ReceiptData) => {
      clearScheduledAnimations();
      setReceipt(confirmedReceipt);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        setFoldStage(0);
        setPhase('landed');
        setPopupOpen(true);
        return;
      }

      // Step 1 & 2: Receipt prints bottom to top out of slot with jitter & blinking LED
      setFoldStage(0);
      setPhase('printing');

      // Step 3: Tears off & receives "READY TO GO" stamp
      scheduleTimer(() => {
        setPhase('tearing');
      }, 1100);

      // Step 4: Continuous 3-stage origami fold on the printed receipt itself
      scheduleTimer(() => {
        setPhase('folding');
        setFoldStage(1);
      }, 1950);

      scheduleTimer(() => {
        setFoldStage(2);
      }, 2420);

      scheduleTimer(() => {
        setFoldStage(3);
      }, 2900);

      // Step 5: Plane flies off screen with fluttering wings & dotted trail, then returns to Send button
      scheduleTimer(() => {
        setPhase('flying');
        startFlightAnimation(() => {
          // Step 6: Landing burst & Send button changes to "✓ Sent"
          setPhase('landed');
          setShowLandingBurst(true);

          scheduleTimer(() => {
            setShowLandingBurst(false);
            // Step 7: Completion popup springs in with drawn checkmark, confetti & glowing button
            setPhase('popup');
            setPopupOpen(true);
          }, 480);
        });
      }, 3350);
    },
    [clearScheduledAnimations, scheduleTimer, startFlightAnimation]
  );

  const validateInputs = (): boolean => {
    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    const nextErrors: { name?: string; message?: string } = {};

    if (trimmedName.length < 2) {
      nextErrors.name = 'Error: Please enter your name (at least 2 characters).';
    } else if (trimmedName.length > MAX_NAME_LENGTH) {
      nextErrors.name = `Error: Name must be ${MAX_NAME_LENGTH} characters or less.`;
    }

    if (trimmedMsg.length < 1) {
      nextErrors.message = 'Error: Please enter a short message (up to 90 characters).';
    } else if (trimmedMsg.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = `Error: Message must stay within ${MAX_MESSAGE_LENGTH} characters.`;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setErrorText('Error: Check the highlighted field above and try again.');
      return false;
    }
    return true;
  };

  const submitMessage = async () => {
    if (phase === 'submitting' || (phase !== 'idle' && phase !== 'error')) {
      return;
    }

    setErrorText(null);
    if (!validateInputs()) {
      return;
    }

    setPhase('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          message: message.trim(),
          company: honeypot,
          utm: utmParams,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        receiptId?: string;
        from?: string;
        to?: string;
        message?: string;
        sentAt?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setPhase('error');
        setErrorText(
          data?.error ||
            'Error: Delivery failed. Your typed message is kept—please retry.'
        );
        return;
      }

      const sentDate = data.sentAt ? new Date(data.sentAt) : new Date();
      const confirmedReceipt: ReceiptData = {
        receiptId: data.receiptId || 'SJ-READY',
        from: data.from || name.trim(),
        to: data.to || RECIPIENT_NAME,
        message: data.message || message.trim(),
        dateLabel: sentDate.toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        }),
        timeLabel: sentDate.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
        }),
        bars: buildBarcodePattern(data.receiptId || `${name}${Date.now()}`),
      };

      trackEvent('paper_plane_message_sent', {
        length: confirmedReceipt.message.length,
      });

      runSuccessSequence(confirmedReceipt);
    } catch {
      setPhase('error');
      setErrorText(
        'Error: Network unreachable. Your message text is safe—press Retry to send again.'
      );
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitMessage();
  };

  const handleReset = () => {
    clearScheduledAnimations();
    setPopupOpen(false);
    setFlightFrame(null);
    setShowLandingBurst(false);
    setReceipt(null);
    setFoldStage(0);
    setErrorText(null);
    setFieldErrors({});
    setName('');
    setMessage('');
    setPhase('idle');
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 50);
  };

  const charsLeft = MAX_MESSAGE_LENGTH - message.length;
  const isAnimating =
    phase === 'printing' ||
    phase === 'tearing' ||
    phase === 'folding' ||
    phase === 'flying';
  const isSentDone = phase === 'landed' || phase === 'popup';
  const inputsDisabled = phase === 'submitting' || isAnimating || isSentDone;

  const showPrinterStage = useMemo(
    () => receipt !== null && (isAnimating || isSentDone),
    [receipt, isAnimating, isSentDone]
  );

  return (
    <div className="relative flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-8 lg:col-span-7">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[var(--text-main)]">
            Paper Plane Message Box
          </h3>
          <span className="font-mono text-xs text-[var(--accent-link)]">
            To: {RECIPIENT_NAME}
          </span>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Write a quick note below. Once sent, your message prints as a dispatch receipt and flies out as a paper plane.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Session UTM Attribution Hidden Fields */}
        {UTM_KEYS.map((utmKey) => (
          <input
            key={utmKey}
            type="hidden"
            name={utmKey}
            value={utmParams[utmKey] || ''}
          />
        ))}

        {/* Hidden spam honeypot field */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="pp-company">Company</label>
          <input
            id="pp-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Name Field */}
        <div className="flex flex-col gap-2">
          <label htmlFor="pp-name" className="font-mono text-xs text-[var(--text-main)]">
            Your name
          </label>
          <input
            ref={nameInputRef}
            id="pp-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={MAX_NAME_LENGTH}
            disabled={inputsDisabled}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
              if (phase === 'error') setPhase('idle');
            }}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'pp-name-error' : undefined}
            placeholder="Enter your name"
            className="min-h-[48px] w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-input)] px-4 py-2 text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)]/75 disabled:opacity-60 focus:border-[var(--focus-ring)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/40"
          />
          {fieldErrors.name && (
            <p
              id="pp-name-error"
              className="flex items-center gap-2 text-xs font-medium"
              style={{ color: 'var(--error-icon)' }}
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.name}</span>
            </p>
          )}
        </div>

        {/* 90-Character Message Field */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="pp-message" className="font-mono text-xs text-[var(--text-main)]">
              Message
            </label>
            <span
              aria-live="polite"
              className={`font-mono text-xs tabular-nums ${
                charsLeft <= 10 ? 'text-[var(--accent-link)] font-semibold' : 'text-[var(--text-muted)]'
              }`}
            >
              {message.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>
          {!inputsDisabled && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Quick fill:
              </span>
              {QUICK_PROMPTS.map((starter) => (
                <button
                  key={starter.label}
                  type="button"
                  onClick={() => {
                    setMessage(starter.text.slice(0, MAX_MESSAGE_LENGTH));
                    if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    if (phase === 'error') setPhase('idle');
                  }}
                  className="editorial-link py-0.5 text-xs font-medium text-[var(--accent-link)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
                >
                  {starter.label}
                </button>
              ))}
            </div>
          )}
          <textarea
            id="pp-message"
            name="message"
            rows={3}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={inputsDisabled}
            value={message}
            onChange={(event) => {
              const nextValue = event.target.value.slice(0, MAX_MESSAGE_LENGTH);
              setMessage(nextValue);
              if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
              if (phase === 'error') setPhase('idle');
            }}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault();
                void submitMessage();
              }
            }}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? 'pp-message-error' : 'pp-message-hint'}
            placeholder="Share a quick idea or hello (max 90 chars)..."
            className="min-h-[104px] w-full resize-none rounded-2xl border border-[var(--border-color)] bg-[var(--bg-input)] p-4 text-base leading-relaxed text-[var(--text-main)] placeholder:text-[var(--text-muted)]/75 disabled:opacity-60 focus:border-[var(--focus-ring)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/40"
          />
          <p id="pp-message-hint" className="font-mono text-xs text-[var(--text-muted)]">
            {charsLeft} characters remaining · {RECIPIENT_NAME} receives your note directly
          </p>
          {fieldErrors.message && (
            <p
              id="pp-message-error"
              className="flex items-center gap-2 text-xs font-medium"
              style={{ color: 'var(--error-icon)' }}
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.message}</span>
            </p>
          )}
        </div>

        {/* Receipt Printer Slot & Continuous Origami Fold Stage (only after confirmed send) */}
        {showPrinterStage && receipt && (
          <div
            aria-live="polite"
            className={`relative flex flex-col items-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 ${
              phase === 'printing' ? 'animate-printer-jitter' : ''
            }`}
          >
            {/* Printer Header Bar */}
            <div className="flex w-full items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full ${
                    phase === 'printing'
                      ? 'bg-[var(--accent-link)] animate-printer-led'
                      : 'bg-[var(--success-icon)]'
                  }`}
                />
                <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
                  {phase === 'printing' && 'Printing receipt out of slot...'}
                  {phase === 'tearing' && 'Receipt torn off · Ready to go'}
                  {phase === 'folding' && foldStage === 1 && 'Folding top corners...'}
                  {phase === 'folding' && foldStage === 2 && 'Creasing paper wings...'}
                  {phase === 'folding' && foldStage === 3 && 'Paper plane ready for takeoff...'}
                  {phase === 'flying' && 'Paper plane in flight'}
                  {isSentDone && 'Delivered to Sohan Jana'}
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                #{receipt.receiptId}
              </span>
            </div>

            {/* Paper Chute ABOVE Printer Slot (clips bottom edge while feeding upward, opens for 3D fold) */}
            <div
              ref={foldAnchorRef}
              className={`relative flex w-full max-w-[272px] justify-center pt-2 ${
                phase === 'printing' ? 'overflow-hidden pb-0' : 'overflow-visible pb-2'
              }`}
              style={{ perspective: '950px' }}
            >
              {/* The Actual Printed Receipt that folds continuously into the Paper Plane */}
              <div
                style={{
                  clipPath:
                    phase === 'folding'
                      ? foldStage === 1
                        ? 'polygon(50% 0%, 50% 0%, 0% 38%, 0% 100%, 100% 100%, 100% 38%, 50% 0%)'
                        : foldStage === 2
                        ? 'polygon(50% 0%, 50% 0%, 14% 72%, 22% 100%, 78% 100%, 86% 72%, 50% 0%)'
                        : 'polygon(50% 0%, 50% 0%, 24% 88%, 45% 76%, 55% 76%, 76% 88%, 50% 0%)'
                      : 'polygon(50% 0%, 0% 0%, 0% 38%, 0% 100%, 100% 100%, 100% 38%, 100% 0%)',
                  transform:
                    phase === 'folding'
                      ? foldStage === 3
                        ? 'rotateX(34deg) rotateZ(63deg) scale(0.46)'
                        : foldStage === 2
                        ? 'rotateX(14deg) scale(0.92)'
                        : 'rotateX(4deg) scale(0.98)'
                      : undefined,
                  opacity:
                    phase === 'flying'
                      ? 0
                      : phase === 'folding' && foldStage === 3
                      ? 0.15
                      : 1,
                  transition:
                    'clip-path 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
                  transformStyle: 'preserve-3d',
                }}
                className={`relative w-full origin-center rounded-t-lg border border-b-0 border-[var(--border-color)] bg-[var(--bg-surface-elevated)] text-[var(--text-main)] shadow-lg ${
                  phase === 'printing' ? 'animate-receipt-print' : ''
                } ${phase === 'tearing' ? 'animate-receipt-tear' : ''}`}
              >
                <div className="flex flex-col gap-2 p-4 pb-3">
                  <div className="flex items-center justify-between border-b border-dashed border-[var(--border-color)] pb-2 font-mono text-xs">
                    <span className="font-bold tracking-wider text-[var(--accent-link)]">
                      DISPATCH SLIP
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {receipt.receiptId}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[var(--text-muted)]">FROM</span>
                      <span className="block truncate font-semibold text-[var(--text-main)]">
                        {receipt.from}
                      </span>
                    </div>
                    <div className="min-w-0 text-right">
                      <span className="block text-[11px] text-[var(--text-muted)]">TO</span>
                      <span className="block truncate font-semibold text-[var(--text-main)]">
                        {receipt.to}
                      </span>
                    </div>
                  </div>

                  <p className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-input)] p-2 font-sans text-xs leading-relaxed text-[var(--text-main)] break-words">
                    &ldquo;{receipt.message}&rdquo;
                  </p>

                  <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    <span>{receipt.dateLabel}</span>
                    <span>{receipt.timeLabel}</span>
                  </div>

                  {/* Barcode */}
                  <div className="flex flex-col items-center gap-1 pt-1">
                    <svg
                      viewBox="0 0 180 24"
                      className="h-6 w-full text-[var(--text-main)]"
                      aria-label="Receipt barcode"
                    >
                      {receipt.bars.reduce<{ x: number; nodes: ReactElement[] }>(
                        (acc, barWidth, index) => {
                          const w = barWidth * 2.2;
                          acc.nodes.push(
                            <rect
                              key={index}
                              x={acc.x}
                              y={2}
                              width={w}
                              height={20}
                              fill="currentColor"
                              opacity={index % 2 === 0 ? 0.92 : 0.48}
                            />
                          );
                          acc.x += w + (index % 3 === 0 ? 3.5 : 2.2);
                          return acc;
                        },
                        { x: 4, nodes: [] }
                      ).nodes}
                    </svg>
                  </div>
                </div>

                {/* Step 3 Stamp: Strictly "READY TO GO", NEVER "SENT" */}
                {(phase === 'tearing' || phase === 'folding' || isSentDone) && (
                  <div
                    aria-label="READY TO GO stamp"
                    className="animate-stamp-slam pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-[var(--btn-primary)] bg-[var(--bg-page)]/90 px-3 py-1 font-display text-xs font-black tracking-wider text-[var(--accent-link)] shadow-md"
                  >
                    READY TO GO
                  </div>
                )}

                {/* Fold Stage 1: Left & Right Top Corner Flaps Folding Inward Over the Receipt */}
                {phase === 'folding' && foldStage >= 1 && (
                  <svg
                    viewBox="0 0 272 280"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <polygon
                      points="136,0 0,106 136,106"
                      fill="var(--bg-surface)"
                      fillOpacity="0.92"
                      stroke="var(--border-strong)"
                      strokeWidth="1.2"
                      className="animate-flap-left"
                    />
                    <polygon
                      points="136,0 272,106 136,106"
                      fill="var(--bg-surface-elevated)"
                      fillOpacity="0.96"
                      stroke="var(--accent-link)"
                      strokeWidth="1.2"
                      className="animate-flap-right"
                    />
                    {/* Center valley spine crease */}
                    <line
                      x1="136"
                      y1="0"
                      x2="136"
                      y2="270"
                      stroke="var(--border-strong)"
                      strokeWidth={foldStage >= 2 ? '2' : '1'}
                      strokeDasharray={foldStage >= 2 ? undefined : '4 4'}
                      opacity={foldStage >= 2 ? 0.9 : 0.6}
                    />
                    {/* Stage 2 wing crease ridges */}
                    {foldStage >= 2 && (
                      <>
                        <line
                          x1="136"
                          y1="0"
                          x2="38"
                          y2="202"
                          stroke="var(--accent-link)"
                          strokeWidth="1.6"
                        />
                        <line
                          x1="136"
                          y1="0"
                          x2="234"
                          y2="202"
                          stroke="var(--btn-primary)"
                          strokeWidth="1.6"
                        />
                      </>
                    )}
                  </svg>
                )}

                {/* Torn Serrated Bottom Edge */}
                <svg
                  viewBox="0 0 280 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="block h-3 w-full text-[var(--bg-surface-elevated)]"
                >
                  <path
                    d="M0 0 H280 V4 L268 11 L256 3 L244 11 L232 3 L220 11 L208 3 L196 11 L184 3 L172 11 L160 3 L148 11 L136 3 L124 11 L112 3 L100 11 L88 3 L76 11 L64 3 L52 11 L40 3 L28 11 L16 3 L4 11 L0 4 Z"
                    fill="currentColor"
                  />
                </svg>
              </div>

              {/* Fold Stage 3 Handoff Plane (materializes at exact takeoff angle & center as folded receipt settles) */}
              {phase === 'folding' && foldStage === 3 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 h-14 w-14"
                  style={{
                    transform: 'translate3d(-50%, -50%, 0) rotate(-26deg) scale(1)',
                    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible drop-shadow-lg">
                    <polygon
                      points="6,14 58,32 18,32"
                      fill="var(--text-main)"
                      stroke="var(--border-strong)"
                      strokeWidth="1.4"
                    />
                    <polygon
                      points="6,50 58,32 18,32"
                      fill="var(--bg-surface-elevated)"
                      stroke="var(--btn-primary)"
                      strokeWidth="1.4"
                    />
                    <polygon points="18,32 58,32 12,41" fill="var(--btn-primary)" />
                  </svg>
                </div>
              )}
            </div>

            {/* Bottom Printer Slot Bezel (receipt prints upward out of this recessed slot) */}
            <div
              aria-hidden="true"
              className="relative z-20 flex w-full max-w-[300px] items-center justify-between gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 shadow-md"
            >
              <span className="h-1.5 flex-1 rounded-full bg-[var(--bg-page)] shadow-inner" />
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  phase === 'printing'
                    ? 'bg-[var(--accent-link)] animate-printer-led'
                    : 'bg-[var(--success-icon)]'
                }`}
              />
            </div>
          </div>
        )}

        {/* Delivery Error Banner (keeps typed text intact and shows Retry) */}
        {errorText && (
          <div
            role="alert"
            aria-live="assertive"
            style={{
              backgroundColor: 'var(--error-bg)',
              borderColor: 'var(--error-border)',
              color: 'var(--error-text)',
            }}
            className="flex items-start gap-2 rounded-2xl border p-4 text-xs font-medium"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: 'var(--error-icon)' }}
              aria-hidden="true"
            />
            <span>{errorText}</span>
          </div>
        )}

        {/* Action Row: Send / Retry / ✓ Sent Button with Landing Burst Anchor */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex w-full sm:w-auto">
            {showLandingBurst && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 z-20"
              >
                <span className="animate-plane-burst block h-20 w-20 rounded-full border-2 border-[var(--accent-link)] bg-[var(--btn-primary)]/25" />
              </div>
            )}

            <button
              ref={sendBtnRef}
              type="submit"
              disabled={phase === 'submitting' || isAnimating || isSentDone}
              style={
                isSentDone
                  ? {
                      backgroundColor: 'var(--success-bg)',
                      borderColor: 'var(--success-border)',
                      color: 'var(--success-text)',
                    }
                  : undefined
              }
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-2 font-display text-sm font-bold transition-all duration-150 sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] ${
                isSentDone
                  ? 'border shadow-md'
                  : 'cherry-pill-btn disabled:cursor-not-allowed disabled:opacity-60'
              }`}
            >
              {phase === 'submitting' && (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                  <span>Sending...</span>
                </>
              )}

              {phase === 'error' && (
                <>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </>
              )}

              {isAnimating && <span>Preparing flight...</span>}

              {isSentDone && <span>&#10003; Sent</span>}

              {phase === 'idle' && (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send</span>
                </>
              )}
            </button>
          </div>

          {(name.trim().length > 0 || message.trim().length > 0) &&
            !isAnimating &&
            !isSentDone &&
            phase !== 'submitting' && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <Trash2 className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                <span>Clear draft</span>
              </button>
            )}

          {isSentDone && !popupOpen && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-6 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              <span>Share another message</span>
            </button>
          )}
        </div>
      </form>

      <ConfirmModal
        open={confirmClearOpen}
        title="Discard message draft?"
        description="This clears your typed name and message from the form so you can start over."
        confirmLabel="Clear draft"
        destructive
        onConfirm={() => {
          setConfirmClearOpen(false);
          handleReset();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {/* Step 5 Viewport Flight Layer: Dotted Trail + Fluttering Paper Plane */}
      {phase === 'flying' && flightFrame && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          <svg className="h-full w-full">
            <defs>
              <mask id="pp-trail-reveal-mask">
                <path
                  d={flightFrame.trailPath}
                  pathLength={flightFrame.trailLength}
                  fill="none"
                  stroke="white"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={flightFrame.trailLength}
                  strokeDashoffset={Math.max(0, flightFrame.trailLength - flightFrame.trailDrawn)}
                />
              </mask>
            </defs>
            <path
              d={flightFrame.trailPath}
              fill="none"
              stroke="var(--accent-link)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="6 9"
              strokeOpacity="0.85"
              mask="url(#pp-trail-reveal-mask)"
            />
          </svg>

          <div
            style={{
              left: 0,
              top: 0,
              opacity: flightFrame.opacity,
              transform: `translate3d(${flightFrame.x - 28}px, ${flightFrame.y - 28}px, 0) rotate(${flightFrame.angleDeg}deg) scale(${flightFrame.scale})`,
            }}
            className="absolute h-14 w-14 drop-shadow-lg"
          >
            <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
              {/* Top Fluttering Wing */}
              <polygon
                points="6,14 58,32 18,32"
                fill="var(--text-main)"
                stroke="var(--border-strong)"
                strokeWidth="1.4"
                className="animate-wing-left"
              />
              {/* Bottom Fluttering Wing */}
              <polygon
                points="6,50 58,32 18,32"
                fill="var(--bg-surface-elevated)"
                stroke="var(--btn-primary)"
                strokeWidth="1.4"
                className="animate-wing-right"
              />
              {/* Center Paper Keel */}
              <polygon points="18,32 58,32 12,41" fill="var(--btn-primary)" />
            </svg>
          </div>
        </div>
      )}

      {/* Step 7 Celebration Popup: Drawn Checkmark, Confetti & Glowing "Share another message" */}
      {popupOpen && receipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pp-sent-title"
          style={{ backgroundColor: 'var(--overlay-backdrop)' }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setPopupOpen(false)}
        >
          <div
            className="animate-popup-spring relative flex w-full max-w-md flex-col items-center gap-4 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center"
            style={{ boxShadow: '0 24px 64px -16px var(--glow-soft)' }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Confetti Layer */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden">
              {CONFETTI_PIECES.map((piece) => (
                <span
                  key={piece.id}
                  className="animate-confetti-drift absolute top-2 h-2.5 w-1.5 rounded-sm"
                  style={
                    {
                      left: piece.left,
                      backgroundColor: piece.color,
                      animationDelay: piece.delay,
                      '--confetti-x': piece.x,
                      '--confetti-y': piece.y,
                      '--confetti-rot': piece.rot,
                    } as CSSProperties
                  }
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPopupOpen(false)}
              aria-label="Close sent confirmation popup"
              className="absolute top-3 right-3 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)] transition-colors hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Drawn Checkmark SVG */}
            <div
              className="mt-2 flex h-16 w-16 items-center justify-center rounded-full border-2"
              style={{
                backgroundColor: 'var(--success-bg)',
                borderColor: 'var(--success-border)',
                color: 'var(--success-icon)',
              }}
            >
              <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none" aria-hidden="true">
                <path
                  d="M12 24.5 L20.5 33 L36 16"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-draw"
                />
              </svg>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-link)] uppercase">
                Receipt #{receipt.receiptId} · Ready &amp; Delivered
              </p>
              <h4 id="pp-sent-title" className="font-display text-2xl font-bold text-[var(--text-main)]">
                Message on Sohan&apos;s desk!
              </h4>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                Thanks <span className="font-semibold text-[var(--text-main)]">{receipt.from}</span> — your paper plane note to {receipt.to} landed safely.
              </p>
            </div>

            <button
              ref={shareAgainBtnRef}
              type="button"
              onClick={handleReset}
              className="cherry-pill-btn animate-share-glow mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-2 font-display text-sm font-bold transition-transform duration-150 hover:scale-[1.02] sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Share another message</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
