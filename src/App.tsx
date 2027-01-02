import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CookieBanner } from './components/CookieBanner';
import { FaqSection } from './components/FaqSection';
import { FloatingActions } from './components/FloatingActions';
import { Hero } from './components/Hero';
import { LicenseView } from './components/LicenseView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { NotFoundView } from './components/NotFoundView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ProcessSection } from './components/ProcessSection';
import { ProjectPreviewModal } from './components/ProjectPreviewModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SmoothCursor } from './components/SmoothCursor';
import { ComicPopLayer } from './components/ComicPopLayer';
import { ComicPrintOverlay } from './components/ComicPrintOverlay';
import { DimensionGlitchOverlay } from './components/DimensionGlitchOverlay';
import { FooterWebHammock } from './components/FooterWebHammock';
import { HangingSpiderScroll } from './components/HangingSpiderScroll';
import { IssueTickerBand } from './components/IssueTickerBand';
import { MagneticButtons } from './components/MagneticButtons';
import { ParallaxComicShards } from './components/ParallaxComicShards';
import { SpiderScrollChapters } from './components/SpiderScrollChapters';
import { SpiderSenseBorder } from './components/SpiderSenseBorder';
import { SpideyMovesModal } from './components/SpideyMovesModal';
import { TerminalIntro } from './components/TerminalIntro';
import { ToolkitSection } from './components/ToolkitSection';
import { VenomStrikeCanvas } from './components/VenomStrikeCanvas';
import { WebDivider } from './components/WebDivider';
import { WebLabSection } from './components/WebLabSection';
import { WebShootCanvas } from './components/WebShootCanvas';
import { WebSparksCanvas } from './components/WebSparksCanvas';
import { WebTetherCanvas } from './components/WebTetherCanvas';
import { LAST_UPDATED_DATE, ProjectItem } from './data/portfolioData';
import {
  clearCookieConsent,
  CookieConsentStatus,
  getCookieConsent,
  initAnalytics,
  setCookieConsent,
  trackEvent,
} from './utils/analytics';

type ActiveRoute = 'home' | 'privacy' | 'license' | 'notfound';

const THEME_STORAGE_KEY = 'sohan_theme_preference';

function resolveRoute(pathname: string): ActiveRoute {
  if (pathname === '/' || pathname === '' || pathname === '/index.html') {
    return 'home';
  }
  if (pathname === '/privacy') {
    return 'privacy';
  }
  if (pathname === '/license') {
    return 'license';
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
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [movesOpen, setMovesOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(getInitialTheme);
  const [consent, setConsent] = useState<CookieConsentStatus>(() => getCookieConsent());
  const [route, setRoute] = useState<ActiveRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : 'home'
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setMovesOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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
    } else if (route === 'license') {
      document.title = 'MIT License | Sohan Jana';
      metaDesc?.setAttribute(
        'content',
        'MIT open-source software license and copyright notice for Sohan Jana portfolio.'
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

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const navigateToTarget = useCallback((target: string) => {
    if (typeof window === 'undefined') return;

    if (target === '/privacy' || target === '/license') {
      window.history.pushState({}, '', target);
      setRoute(target === '/license' ? 'license' : 'privacy');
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
      <ParallaxComicShards />
      <ComicPrintOverlay />
      <SpiderSenseBorder />
      <WebSparksCanvas />
      <WebTetherCanvas />
      <WebShootCanvas />
      <VenomStrikeCanvas />
      <ComicPopLayer />
      <DimensionGlitchOverlay />
      <MagneticButtons />
      <HangingSpiderScroll />
      {route === 'home' && <SpiderScrollChapters />}

      {route === 'home' && showIntro && (
        <TerminalIntro onComplete={handleIntroComplete} />
      )}

      <Navbar
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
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
      ) : route === 'license' ? (
        <LicenseView onGoHome={handleReturnHome} />
      ) : (
        <main id="main-content" className="relative z-10 flex flex-col gap-6 md:gap-0">
          <Hero />
          <IssueTickerBand />
          <AboutSection />
          <WebDivider />
          <ToolkitSection />
          <WebDivider />
          <ProjectsSection onSelectProject={setSelectedProject} />
          <WebDivider />
          <ProcessSection />
          <WebDivider />
          <WebLabSection />
          <WebDivider />
          <FaqSection />
          <WebDivider />
          <ContactSection />
        </main>
      )}

      <footer className="group/footer relative overflow-hidden border-t border-[var(--border-color)]/70 bg-[var(--bg-surface)]/55 pt-8 pb-24 md:py-10">
        <FooterWebHammock />
        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-5 px-4 text-xs text-[var(--text-muted)] sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#top');
              }}
              className="font-display text-sm font-semibold text-[var(--text-main)] hover:text-[var(--accent-link)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Sohan Jana
            </a>
            <span aria-hidden="true">·</span>
            <span>&copy; {currentYear} Sohan Jana · Licensed under{' '}
              <a
                href="/license"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTarget('/license');
                }}
                className="editorial-link text-[var(--accent-link)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
              >
                MIT License
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Updated {LAST_UPDATED_DATE}</span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border-color)]/50 pt-4">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#about');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              About
            </a>
            <a
              href="#toolkit"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#toolkit');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Toolkit
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#projects');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Projects
            </a>
            <a
              href="#process"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#process');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Process
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#faq');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('#contact');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('/privacy');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Privacy Policy
            </a>
            <a
              href="/license"
              onClick={(e) => {
                e.preventDefault();
                navigateToTarget('/license');
              }}
              className="editorial-link py-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              MIT License
            </a>
            <button
              type="button"
              onClick={() => setMovesOpen(true)}
              className="editorial-link py-1 text-[var(--accent-link)] hover:text-[var(--text-main)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm"
            >
              Spidey moves (?)
            </button>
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
      <ProjectPreviewModal project={selectedProject} onClose={handleCloseModal} />
      <SpideyMovesModal open={movesOpen} onClose={() => setMovesOpen(false)} />
    </div>
  );
}
