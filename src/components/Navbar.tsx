import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Toolkit', href: '#toolkit' },
  { label: 'Projects', href: '#projects' },
  { label: 'Process', href: '#process' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigateHomeSection: (href: string) => void;
}

export function Navbar({
  themeMode,
  onToggleTheme,
  onOpenSearch,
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
      className={`sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/95 backdrop-blur-md transition-shadow duration-200 ${
        isScrolled ? 'shadow-[0_10px_30px_-10px_var(--glow-soft)]' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10">
        {/* Clickable Logo linking to homepage */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#top');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-2 font-display text-sm font-extrabold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 hover:opacity-85 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          <img
            src="/favicon-32x32.png"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-md"
          />
          <span>SOHAN JANA</span>
        </a>

        {/* Desktop navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 text-sm font-medium text-[var(--accent-link)] lg:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              className="rounded-full px-2 py-2 transition-colors duration-150 hover:bg-[var(--btn-secondary-bg)] hover:text-[var(--text-main)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions: Search + Dark/Light toggle + CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search site"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-3 text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <Search className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            <span className="hidden lg:inline font-mono text-xs font-medium">Search</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={themeMode === 'dark'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            {themeMode === 'light' ? (
              <Moon className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#contact');
            }}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-full cherry-pill-btn px-5 py-2 font-mono text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)] transition-colors duration-150 hover:bg-[var(--btn-secondary-hover)] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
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
          className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] p-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="flex min-h-[48px] items-center rounded-full border border-transparent px-4 text-base font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-color)] hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSearch();
              }}
              className="flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-4 text-left text-base font-medium text-[var(--accent-link)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search portfolio</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                toggleBtnRef.current?.focus();
              }}
              className="flex min-h-[48px] items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 font-mono text-xs font-medium text-[var(--text-main)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              Close menu (Esc)
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
