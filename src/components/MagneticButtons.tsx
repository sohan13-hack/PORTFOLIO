import { useEffect } from 'react';

/**
 * Adds gentle magnetic web-pull physics to primary `.cherry-pill-btn` CTAs
 * on fine-pointer desktops. Uses pure CSS transforms with zero React re-renders.
 */
export function MagneticButtons() {
  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return;

    let activeBtn: HTMLElement | null = null;

    const resetBtn = (btn: HTMLElement) => {
      btn.style.translate = '';
    };

    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target;
      const btn =
        target instanceof Element
          ? (target.closest('.cherry-pill-btn') as HTMLElement | null)
          : null;

      if (activeBtn && activeBtn !== btn) {
        resetBtn(activeBtn);
      }
      activeBtn = btn;

      if (!btn || btn.hasAttribute('disabled')) return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5);
      const dy = (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);
      const moveX = Math.max(-6, Math.min(6, dx * 5.5));
      const moveY = Math.max(-4, Math.min(4, dy * 3.8));
      btn.style.translate = `${moveX.toFixed(1)}px ${moveY.toFixed(1)}px`;
    };

    const handlePointerLeave = () => {
      if (activeBtn) {
        resetBtn(activeBtn);
        activeBtn = null;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      if (activeBtn) resetBtn(activeBtn);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return null;
}
