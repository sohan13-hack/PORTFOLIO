import { useEffect, useState } from 'react';
import { Compass, Home, Layers, Mail } from 'lucide-react';

interface NavDestination {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
}

const MOBILE_DESTINATIONS: NavDestination[] = [
  { id: 'top', label: 'Home', href: '#top', icon: Home },
  { id: 'projects', label: 'Projects', href: '#projects', icon: Layers },
  { id: 'process', label: 'Process', href: '#process', icon: Compass },
  { id: 'contact', label: 'Contact', href: '#contact', icon: Mail },
];

export function MobileBottomNav() {
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    const sectionIds = MOBILE_DESTINATIONS.map((d) => d.id);

    const updateActive = () => {
      const marker = window.innerHeight * 0.4;
      let current = 'top';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= marker) {
          current = id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60;
      if (nearBottom) {
        current = 'contact';
      }

      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  return (
    <nav
      aria-label="Mobile bottom navigation"
      style={{
        paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
      }}
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-color)] bg-[var(--bg-surface)]/95 px-4 pt-2 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 gap-2">
        {MOBILE_DESTINATIONS.map((dest) => {
          const Icon = dest.icon;
          const isActive = activeId === dest.id;

          return (
            <a
              key={dest.id}
              href={dest.href}
              onClick={() => setActiveId(dest.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-2 rounded-full px-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                isActive
                  ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shadow-md'
                  : 'text-[var(--accent-link)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-medium leading-none">
                {dest.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
