import { useEffect, useState } from 'react';
import { ArrowUpRight, Monitor, Smartphone, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectPreviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectPreviewModal({ project, onClose }: ProjectPreviewModalProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [viewMode, setViewMode] = useState<'live' | 'screenshot'>('live');
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    if (!project) {
      return;
    }

    setIframeLoaded(false);
    setViewMode('live');
    setViewportMode('desktop');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      style={{ backgroundColor: 'var(--overlay-backdrop)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex h-[90vh] max-h-[860px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
        style={{ boxShadow: '0 24px 72px -16px var(--glow-soft)' }}
        onClick={(event) => event.stopPropagation()}
      >
        <div
          key={project.id}
          aria-hidden="true"
          className="halftone-wipe-overlay"
        />
        {/* Modal Header */}
        <div className="flex flex-col gap-4 border-b border-[var(--border-color)] p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <h2
                id="project-modal-title"
                className="truncate font-display text-lg font-bold text-[var(--text-main)] sm:text-xl"
              >
                {project.title}
              </h2>
              <p className="truncate text-xs text-[var(--text-muted)] sm:text-sm">
                {project.description}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--text-main)] transition-colors hover:bg-[var(--btn-secondary-bg)] sm:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('live')}
                className={`min-h-[40px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  viewMode === 'live'
                    ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Live preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode('screenshot')}
                className={`min-h-[40px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  viewMode === 'screenshot'
                    ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                Screenshot
              </button>
            </div>

            {viewMode === 'live' && (
              <div className="hidden md:flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] p-1">
                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  aria-label="Desktop preview width"
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors ${
                    viewportMode === 'desktop'
                      ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  aria-label="Mobile preview width"
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors ${
                    viewportMode === 'mobile'
                      ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mobile</span>
                </button>
              </div>
            )}

            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/visit inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg cherry-pill-btn px-4 py-2 text-xs font-semibold sm:px-5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <span>Visit live site</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] bg-transparent text-[var(--text-main)] transition-colors hover:bg-[var(--btn-secondary-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Preview Stage */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[var(--bg-page)] p-2 sm:p-4">
          {viewMode === 'live' ? (
            <div
              className={`relative h-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] transition-all duration-200 ${
                viewportMode === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
              }`}
            >
              {!iframeLoaded && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[var(--bg-surface)] p-4 text-center">
                  <div className="relative h-2 w-44 overflow-hidden rounded-full bg-[var(--bg-page)]">
                    <div
                      className="absolute inset-y-0 w-1/2 animate-shimmer"
                      style={{
                        background:
                          'linear-gradient(90deg, var(--btn-primary), var(--accent-link))',
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="font-mono text-xs text-[var(--text-main)]">
                      Loading live preview from {project.title}...
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Switch to Screenshot or click Visit live site anytime.
                    </p>
                  </div>
                </div>
              )}

              <iframe
                src={project.url}
                title={`${project.title} live website preview`}
                onLoad={() => setIframeLoaded(true)}
                className="h-full w-full border-0 bg-[var(--bg-page)]"
                loading="eager"
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center overflow-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-4">
              <img
                src={project.image}
                alt={project.imageAlt}
                width={project.imageWidth}
                height={project.imageHeight}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="max-h-full w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
