import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { CookieBanner } from './components/CookieBanner';
import { FaqSection } from './components/FaqSection';
import { FloatingActions } from './components/FloatingActions';
import { Hero } from './components/Hero';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { NotFoundView } from './components/NotFoundView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ProcessSection } from './components/ProcessSection';
import { ProjectPreviewModal } from './components/ProjectPreviewModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SiteSearchModal } from './components/SiteSearchModal';
import { SmoothCursor } from './components/SmoothCursor';
import { TerminalIntro } from './components/TerminalIntro';
import { ToolkitSection } from './components/ToolkitSection';
import { LAST_UPDATED_DATE, ProjectItem } from './data/portfolioData';
import {
  clearCookieConsent,
  CookieConsentStatus,
  getCookieConsent,
  initAnalytics,
  setCookieConsent,
  trackEvent,
} from './utils/analytics';

type ActiveRoute = 'home' | 'privacy' | 'notfound';

const THEME_STORAGE_KEY = 'sohan_theme_preference';

function resolveRoute(pathname: string): ActiveRoute {
  if (pathname === '/' || pathname === '' || pathname === '/index.html') {
    return 'home';
  }
  if (pathname === '/privacy') {
    return 'privacy';
  }
  return 'notfound';
}

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(getInitialTheme);
  const [consent, setConsent] = useState<CookieConsentStatus>(() => getCookieConsent());
  const [route, setRoute] = useState<ActiveRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : 'home'
  );

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    initAnalytics();

    const handlePopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep dynamic page title & description synced with current route (< 60 chars, "Page Name | Brand")
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (route === 'privacy') {
      document.title = 'Privacy Policy | Sohan Jana';
      metaDesc?.setAttribute(
        'content',
        'Privacy policy and cookie preferences for Sohan Jana portfolio: consent-gated analytics, session UTM handling, and contact privacy.'
      );
    } else if (route === 'notfound') {
      document.title = '404 Not Found | Sohan Jana';
      metaDesc?.setAttribute(
        'content',
        'The requested page on Sohan Jana portfolio could not be found. Search projects or return to the homepage.'
      );
    } else {
      document.title = 'Home | Sohan Jana';
      metaDesc?.setAttribute(
        'content',
        'Portfolio of Sohan Jana, a vibe coder building fast, interactive 3D websites like Planet Bloom, Apex Exotics, and TimeVerse.'
      );
    }
  }, [route]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    document.documentElement.style.colorScheme = themeMode;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage access errors
    }
  }, [themeMode]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroKey((prev) => prev + 1);
    setShowIntro(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const navigateToTarget = useCallback((target: string) => {
    if (typeof window === 'undefined') return;

    if (target === '/privacy') {
      window.history.pushState({}, '', '/privacy');
      setRoute('privacy');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (target.startsWith('#')) {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
        setRoute('home');
        window.setTimeout(() => {
          const el = document.querySelector(target);
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else if (target === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    window.history.pushState({}, '', '/');
    setRoute('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleReturnHome = useCallback(() => {
    navigateToTarget('/');
  }, [navigateToTarget]);

  const toggleTheme = () => {
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      trackEvent('theme_switched', { theme: next });
      return next;
    });
  };

  const handleAcceptCookies = () => {
    setCookieConsent('accepted');
    setConsent('accepted');
    initAnalytics();
  };

  const handleDeclineCookies = () => {
    setCookieConsent('declined');
    setConsent('declined');
  };

  const handleResetCookies = () => {
    clearCookieConsent();
    setConsent(null);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:min-h-[48px] focus:items-center focus:rounded-full focus:bg-[var(--btn-primary)] focus:px-6 focus:font-mono focus:text-xs focus:font-semibold focus:text-[var(--btn-primary-text)]"
      >
        Skip to content
      </a>

      <ScrollProgressBar />
      <SmoothCursor
        pointsCount={16}
        lineWidth={0.28}
        springStrength={0.65}
        dampening={0.38}
        blur={2}
        hoverScale={0.45}
        pressScale={0.7}
        trailOpacity={0.22}
        velocityScale={false}
      />

      {route === 'home' && showIntro && (
        <TerminalIntro key={introKey} onComplete={handleIntroComplete} />
      )}

      <Navbar
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigateHomeSection={navigateToTarget}
      />

      {route === 'notfound' ? (
        <NotFoundView
          onGoHome={handleReturnHome}
          onNavigateTarget={navigateToTarget}
        />
      ) : route === 'privacy' ? (
        <PrivacyPolicyView
          consent={consent}
          onResetConsent={handleResetCookies}
          onAcceptConsent={handleAcceptCookies}
          onGoHome={handleReturnHome}
        />
      ) : (
        <main id="main-content" className="flex flex-col gap-6 md:gap-0">
          <Hero onReplayIntro={handleReplayIntro} />
          <ToolkitSection />
          <ProjectsSection onSelectProject={setSelectedProject} />
          <ProcessSection />
          <FaqSection />
          <ContactSection />
        </main>
      )}

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] pt-6 pb-24 md:py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 font-mono text-xs text-[var(--text-muted)] sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTarget('#top');
                }}
                className="font-display font-bold text-[var(--text-main)] hover:text-[var(--accent-link)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
              >
                SOHAN JANA
              </a>
              <span aria-hidden="true">·</span>
              <span>&copy; {currentYear} Sohan Jana. All rights reserved.</span>
              <span aria-hidden="true">·</span>
              <span>Last updated: {LAST_UPDATED_DATE}</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] sm:self-auto sm:px-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              {themeMode === 'light' ? (
                <Moon className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              )}
              <span>{themeMode === 'light' ? 'Mode: Light' : 'Mode: Dark'}</span>
            </button>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-color)]/60 pt-4">
            <a
              href="#toolkit"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#toolkit');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Toolkit
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#projects');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Projects
            </a>
            <a
              href="#process"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#process');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Process
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#faq');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#contact');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('/privacy');
              }}
              className="py-1 text-[var(--accent-link)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Privacy Policy
            </a>
          </nav>
        </div>
      </footer>

      {route === 'home' && <MobileBottomNav />}
      {route === 'home' && <FloatingActions />}
      <CookieBanner
        consent={consent}
        onAccept={handleAcceptCookies}
        onDecline={handleDeclineCookies}
        onOpenPrivacy={() => navigateToTarget('/privacy')}
      />
      <SiteSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigateToTarget}
      />
      <ProjectPreviewModal project={selectedProject} onClose={handleCloseModal} />
    </div>
  );
}
