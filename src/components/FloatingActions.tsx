import { useEffect, useState } from 'react';
import { ArrowUp, Mail, MessageCircle, Phone, Send, X } from 'lucide-react';
import { CONTACT_CONFIG } from '../data/portfolioData';

export function FloatingActions() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [contactMenuOpen, setContactMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 360);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!contactMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContactMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [contactMenuOpen]);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="fixed right-4 bottom-24 z-30 flex flex-col items-end gap-2 md:right-6 md:bottom-6">
      {contactMenuOpen && (
        <div
          id="floating-contact-menu"
          role="region"
          aria-label="Quick contact options"
          style={{ boxShadow: '0 18px 44px -14px var(--glow-soft)' }}
          className="flex w-60 flex-col gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3"
        >
          <a
            href={`tel:${CONTACT_CONFIG.phoneHref}`}
            onClick={() => setContactMenuOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-mono text-xs font-medium text-[var(--text-main)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Phone className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            <span>Call {CONTACT_CONFIG.phoneDisplay}</span>
          </a>

          <a
            href={CONTACT_CONFIG.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setContactMenuOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-mono text-xs font-medium text-[var(--text-main)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <MessageCircle className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            <span>WhatsApp chat</span>
          </a>

          <a
            href={`mailto:${CONTACT_CONFIG.email}`}
            onClick={() => setContactMenuOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 font-mono text-xs font-medium text-[var(--text-main)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Mail className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            <span>Email Sohan</span>
          </a>

          <a
            href="#contact"
            onClick={() => setContactMenuOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-xl bg-[var(--btn-secondary-bg)] px-3 font-mono text-xs font-semibold text-[var(--accent-link)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Open Paper Plane Box</span>
          </a>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showBackToTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-[var(--text-main)] shadow-lg transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setContactMenuOpen((prev) => !prev)}
          aria-expanded={contactMenuOpen}
          aria-controls="floating-contact-menu"
          aria-label={contactMenuOpen ? 'Close quick contact menu' : 'Open quick contact options'}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full cherry-pill-btn px-5 py-2 font-mono text-xs font-semibold shadow-lg transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {contactMenuOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Mail className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Contact</span>
        </button>
      </div>
    </div>
  );
}
