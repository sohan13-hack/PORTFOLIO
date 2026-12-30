import { useEffect, useState } from 'react';

export type PrintMode = 'clean' | 'halftone' | 'noir';

const PRINT_MODE_KEY = 'sohan_print_mode_v1';

export function getSavedPrintMode(): PrintMode {
  if (typeof window === 'undefined') return 'clean';
  try {
    const val = window.localStorage.getItem(PRINT_MODE_KEY);
    if (val === 'halftone' || val === 'noir' || val === 'clean') return val;
  } catch {
    // Ignore storage issues
  }
  return 'clean';
}

export function applyPrintMode(mode: PrintMode) {
  document.documentElement.setAttribute('data-print-mode', mode);
  try {
    window.localStorage.setItem(PRINT_MODE_KEY, mode);
  } catch {
    // Ignore storage issues
  }
  window.dispatchEvent(new CustomEvent('sohan:print-mode', { detail: mode }));
}

/**
 * Full-viewport subtle comic print texture overlay controlled by data-print-mode.
 */
export function ComicPrintOverlay() {
  const [mode, setMode] = useState<PrintMode>(() => getSavedPrintMode());

  useEffect(() => {
    const initial = getSavedPrintMode();
    document.documentElement.setAttribute('data-print-mode', initial);
    setMode(initial);

    const onChange = (e: Event) => {
      const next = (e as CustomEvent<PrintMode>).detail;
      if (next === 'clean' || next === 'halftone' || next === 'noir') {
        setMode(next);
      }
    };

    window.addEventListener('sohan:print-mode', onChange);
    return () => window.removeEventListener('sohan:print-mode', onChange);
  }, []);

  if (mode === 'clean') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[51] transition-opacity duration-300"
      style={
        mode === 'halftone'
          ? {
              backgroundImage:
                'radial-gradient(circle, var(--accent-link) 1px, transparent 1.25px)',
              backgroundSize: '10px 10px',
              opacity: 0.085,
            }
          : {
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 1px, transparent 1px, transparent 3px), radial-gradient(circle at center, transparent 48%, rgba(0,0,0,0.34) 100%)',
              opacity: 0.55,
            }
      }
    />
  );
}
