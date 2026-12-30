export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

export type CookieConsentStatus = 'accepted' | 'declined' | null;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const UTM_STORAGE_KEY = 'sohan_utm_params';
const CONSENT_STORAGE_KEY = 'sohan_cookie_consent';

export const UTM_KEYS: (keyof UtmParams)[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
];

export function getCookieConsent(): CookieConsentStatus {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') {
      return val;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function setCookieConsent(status: 'accepted' | 'declined'): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, status);
  } catch {
    // Ignore storage write errors
  }
}

export function clearCookieConsent(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function captureUtmParams(): UtmParams {
  if (typeof window === 'undefined') return {};

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const extracted: UtmParams = {};

    for (const key of UTM_KEYS) {
      const value = searchParams.get(key);
      if (value) {
        extracted[key] = value.slice(0, 120);
      }
    }

    if (Object.keys(extracted).length > 0) {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(extracted));
      return extracted;
    }

    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as UtmParams;
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }

  return {};
}

export function initAnalytics(): boolean {
  if (typeof window === 'undefined') return false;

  captureUtmParams();

  // Strictly block third-party analytics until visitor explicitly accepts cookies
  if (getCookieConsent() !== 'accepted') {
    return false;
  }

  const utm = captureUtmParams();
  // TODO: Configure VITE_GA_MEASUREMENT_ID in .env (e.g. G-XXXXXXXXXX)
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

  if (!measurementId) {
    return false;
  }

  if (!document.querySelector(`script[data-ga-id="${measurementId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.dataset.gaId = measurementId;
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    page_path: window.location.pathname,
    ...utm,
  });

  return true;
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  if (getCookieConsent() !== 'accepted' || !window.gtag) return;
  const utm = captureUtmParams();
  window.gtag('event', eventName, {
    ...utm,
    ...params,
  });
}
