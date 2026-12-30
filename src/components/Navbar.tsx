import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SymbioteThemeToggle } from './SymbioteThemeToggle';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Toolkit', href: '#toolkit' },
  { label: 'Projects', href: '#projects' },
  { label: 'Process', href: '#process' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigateHomeSection: (href: string) => void;
}

export function Navbar({
  themeMode,
  onToggleTheme,
  onNavigateHomeSection,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const drawerEl = mobileDrawerRef.current;
    const focusables = drawerEl
      ? Array.from(
          drawerEl.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];

    if (focusables.length > 0) {
      focusables[0].focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (href: string) => {
    setMobileMenuOpen(false);
    onNavigateHomeSection(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[var(--bg-page)]/92 backdrop-blur-md transition-[border-color,box-shadow] duration-200 ${
        isScrolled
          ? 'border-[var(--border-color)] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.45)]'
          : 'border-[var(--border-color)]/50'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Clean single-line display wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#top');
          }}
          onDoubleClick={() => {
            window.dispatchEvent(new CustomEvent('sohan:dimension-glitch'));
          }}
          title="Double-click for dimension glitch"
          className="inline-flex min-h-[44px] items-center font-display text-lg font-semibold tracking-[-0.02em] text-[var(--text-main)] whitespace-nowrap shrink-0 hover:text-[var(--accent-link)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
        >
          <span>Sohan Jana</span>
        </a>

        {/* Zone 2: Clean typographic links with animated hairline underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)] lg:gap-8"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              className="editorial-link py-2 transition-colors duration-150 hover:text-[var(--text-main)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Symbiote theme toggle + primary CTA + mobile menu */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <SymbioteThemeToggle
            themeMode={themeMode}
            onToggleTheme={onToggleTheme}
          />

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#contact');
            }}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-lg cherry-pill-btn px-5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
          >
            Let&apos;s build
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-main)] transition-colors hover:bg-[var(--btn-secondary-bg)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          ref={mobileDrawerRef}
          aria-label="Mobile navigation"
          className="border-t border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[var(--border-color)]/60">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="flex min-h-[48px] items-center font-display text-lg font-medium text-[var(--text-main)] hover:text-[var(--accent-link)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                toggleBtnRef.current?.focus();
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[var(--border-color)] px-4 text-sm text-[var(--text-muted)] hover:text-[var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              Close menu
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
