import { MouseEvent, useMemo, useState } from 'react';
import { ArrowUpRight, Eye, Globe, Search, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { trackEvent } from '../utils/analytics';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
}

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

function ProjectShowcaseCard({
  project,
  index,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const [tilt, setTilt] = useState<TiltState>(INITIAL_TILT);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(pointer: coarse)').matches)
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    setTilt({
      rotateX: (0.5 - py) * 5,
      rotateY: (px - 0.5) * 7,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt(INITIAL_TILT);
  };

  const openQuickView = () => {
    trackEvent('project_quick_view', { project_id: project.id });
    onSelectProject(project);
  };

  const isReversed = index % 2 === 1;

  return (
    <div style={{ perspective: '1200px' }}>
      <article
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={openQuickView}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openQuickView();
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={`Preview ${project.title}`}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(1.01, 1.01, 1.01)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          boxShadow: tilt.active
            ? '0 24px 64px -16px var(--glow-soft)'
            : '0 14px 36px -22px var(--glow-soft)',
        }}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:border-[var(--border-strong)] sm:rounded-3xl sm:p-8 lg:p-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0.35,
            background: `radial-gradient(560px circle at ${tilt.glareX}% ${tilt.glareY}%, var(--glow-ambient), transparent 65%)`,
          }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
          {/* Device Mockup Frame */}
          <div
            className={`lg:col-span-7 ${
              isReversed ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            <div className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-surface-elevated)] px-4 py-2">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent-icon)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--border-color)]" />
                </div>
                <span className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                  {project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
                <span className="w-4" aria-hidden="true" />
              </div>

              <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-page)]">
                {!imageLoaded && !imageFailed && (
                  <div
                    aria-hidden="true"
                    className="skeleton-shimmer absolute inset-0"
                  />
                )}
                {!imageFailed ? (
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    width={project.imageWidth}
                    height={project.imageHeight}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setImageLoaded(true)}
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                    <Globe className="h-8 w-8 text-[var(--accent-icon)]" aria-hidden="true" />
                    <p className="font-display text-lg font-bold text-[var(--text-main)]">
                      {project.title}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details & Pill Actions */}
          <div
            className={`flex flex-col justify-between gap-4 lg:col-span-5 ${
              isReversed ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs font-medium text-[var(--accent-link)]">
                {project.categoryLabel}
              </p>

              <h3 className="font-display text-[clamp(1.5rem,3.2vw,2.65rem)] font-bold leading-tight tracking-[-0.02em] text-[var(--text-main)]">
                {project.title}
              </h3>

              <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                {project.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  event.stopPropagation();
                  trackEvent('project_visit_live', { project_id: project.id });
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full cherry-pill-btn px-6 py-2 font-display text-sm font-bold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
              >
                <span>Visit live site</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  openQuickView();
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--btn-secondary-bg)] px-6 py-2 font-mono text-xs font-medium text-[var(--text-main)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-hover)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <Eye className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
                <span>Quick View</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return PROJECTS;

    return PROJECTS.filter((project) => {
      const haystack = [
        project.title,
        project.description,
        project.categoryLabel,
        ...project.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [searchQuery]);

  return (
    <section
      id="projects"
      className="border-t border-[var(--border-color)] py-6 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--accent-link)] uppercase">
              Selected Projects
            </p>
            <h2 className="font-display text-[clamp(1.65rem,4vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-main)]">
              Built to feel alive.
            </h2>
          </div>

          <div className="flex w-full max-w-md flex-col gap-2">
            <label htmlFor="project-search" className="sr-only">
              Search projects by name, 3D feature, or category
            </label>
            <div className="flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 focus-within:border-[var(--focus-ring)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]/40">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-icon)]" aria-hidden="true" />
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search projects (e.g. 3D, plant, globe)..."
                className="min-h-[48px] w-full min-w-0 bg-transparent text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/75 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full text-[var(--accent-icon)] hover:bg-[var(--btn-secondary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p aria-live="polite" className="font-mono text-xs text-[var(--text-muted)]">
              Showing {filteredProjects.length} of {PROJECTS.length} projects
            </p>
          </div>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="mt-4 flex flex-col gap-4 sm:mt-10 lg:gap-12">
            {filteredProjects.map((project, index) => (
              <ProjectShowcaseCard
                key={project.id}
                project={project}
                index={index}
                onSelectProject={onSelectProject}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-center sm:mt-10 sm:p-8">
            <div className="flex flex-col gap-2">
              <p className="font-display text-lg font-bold text-[var(--text-main)]">
                No projects match &ldquo;{searchQuery}&rdquo;.
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Try searching for Planet Bloom, Apex Exotics, TimeVerse, or 3D.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full cherry-pill-btn px-6 py-2 font-mono text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              Reset search
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
