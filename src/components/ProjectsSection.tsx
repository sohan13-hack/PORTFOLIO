import { useState } from 'react';
import { ArrowUpRight, Eye, Globe } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { trackEvent } from '../utils/analytics';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

function ProjectShowcaseRow({
  project,
  index,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { ref, visible } = useScrollReveal<HTMLElement>(0.1);

  const openQuickView = () => {
    trackEvent('project_quick_view', { project_id: project.id });
    onSelectProject(project);
  };

  const isReversed = index % 2 === 1;
  const projectIndexLabel = String(index + 1).padStart(2, '0');

  return (
    <article
      ref={ref}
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
      className={`reveal-up ${visible ? 'reveal-visible' : ''} group cursor-pointer border-t border-[var(--border-color)]/70 py-10 transition-colors duration-200 hover:border-[var(--border-strong)]/80 first:border-t-0 first:pt-2 sm:py-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-sm`}
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Clean Editorial Media Frame with 3D Tilt & Spider-HUD Lens Brackets */}
        <div
          className={`lg:col-span-7 ${
            isReversed ? 'lg:order-2' : 'lg:order-1'
          }`}
          style={{ perspective: '1000px' }}
        >
          <div
            data-web-tether="true"
            onPointerMove={(event) => {
              if (event.pointerType === 'touch') return;
              const rect = event.currentTarget.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width;
              const py = (event.clientY - rect.top) / rect.height;
              const tiltX = (0.5 - py) * 6.5;
              const tiltY = (px - 0.5) * 6.5;
              event.currentTarget.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
              event.currentTarget.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
              event.currentTarget.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
              event.currentTarget.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty('--tilt-x', '0deg');
              event.currentTarget.style.setProperty('--tilt-y', '0deg');
            }}
            className="symbiote-card-frame spidey-tilt-card relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
          >
            {/* Subtle comic Lens HUD corner brackets snapping in on hover */}
            <span aria-hidden="true" className="hud-bracket hud-bracket-tl" />
            <span aria-hidden="true" className="hud-bracket hud-bracket-tr" />
            <span aria-hidden="true" className="hud-bracket hud-bracket-bl" />
            <span aria-hidden="true" className="hud-bracket hud-bracket-br" />

            {/* Pointer-reactive halftone specular sheen */}
            <div aria-hidden="true" className="card-halftone-sheen" />

            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)]/70 bg-[var(--bg-surface-elevated)]/60 px-4 py-2">
              <span className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                {project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--accent-link)]">
                {projectIndexLabel}
              </span>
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
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <Globe className="h-8 w-8 text-[var(--accent-icon)]" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-[var(--text-main)]">
                    {project.title}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Unboxed Copy & Crisp Actions */}
        <div
          className={`flex flex-col gap-5 lg:col-span-5 ${
            isReversed ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 text-xs font-medium text-[var(--accent-link)]">
              <span className="font-mono tabular-nums">{projectIndexLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{project.categoryLabel}</span>
            </p>

            <h3 className="font-display text-[clamp(1.65rem,3vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--text-main)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
              {project.title}
            </h3>

            <p className="max-w-[46ch] text-base leading-[1.65] text-[var(--text-muted)]">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                event.stopPropagation();
                trackEvent('project_visit_live', { project_id: project.id });
              }}
              className="group/link inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg cherry-pill-btn px-5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
            >
              <span>Visit live site</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openQuickView();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[var(--border-color)] bg-transparent px-5 py-2 text-sm font-medium text-[var(--text-main)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--btn-secondary-bg)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <Eye className="h-4 w-4 text-[var(--accent-icon)]" aria-hidden="true" />
              <span>Quick view</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const { ref: headerRef, visible: headerVisible } = useScrollReveal();

  return (
    <section
      id="projects"
      className="border-t border-[var(--border-color)]/70 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div
          ref={headerRef}
          className={`reveal-up ${headerVisible ? 'reveal-visible' : ''} flex flex-col gap-2 border-b border-[var(--border-color)]/70 pb-8 sm:flex-row sm:items-end sm:justify-between`}
        >
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-[var(--accent-link)]">
              Selected work
            </p>
            <h2 className="font-display text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-main)]">
              Built to feel{' '}
              <em className="type-italic-accent type-flourish">alive.</em>
            </h2>
          </div>

          <p className="text-xs tabular-nums text-[var(--text-muted)]">
            {PROJECTS.length} live projects
          </p>
        </div>

        <div className="mt-4 flex flex-col">
          {PROJECTS.map((project, index) => (
            <ProjectShowcaseRow
              key={project.id}
              project={project}
              index={index}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
