import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Layers,
  Maximize2,
  Play,
  Video,
  Globe,
  X,
} from 'lucide-react';
import TechIcon from './TechIcon';
import { useAudienceMode } from '../context/AudienceModeContext';
import { getCategoryDisplayLabel, getProjectForMode } from '../data/simplePortfolioData';

function getProjectSlides(project) {
  if (Array.isArray(project.gallery) && project.gallery.length > 0) {
    return project.gallery;
  }
  if (project.previewImage) {
    return [{ src: project.previewImage, label: 'System Overview' }];
  }
  return [];
}

export default function ProjectDetailPage({
  project: rawProject,
  prevProject: rawPrevProject,
  nextProject: rawNextProject,
  onBackToProjects,
  onSelectProject,
  onContactClick,
}) {
  const { isSimple } = useAudienceMode();
  const project = useMemo(
    () => getProjectForMode(rawProject, isSimple),
    [rawProject, isSimple]
  );
  const prevProject = useMemo(
    () => (rawPrevProject ? getProjectForMode(rawPrevProject, isSimple) : null),
    [rawPrevProject, isSimple]
  );
  const nextProject = useMemo(
    () => (rawNextProject ? getProjectForMode(rawNextProject, isSimple) : null),
    [rawNextProject, isSimple]
  );

  const [previewMode, setPreviewMode] = useState(null); // null | 'live' | 'video'
  const [slideIdx, setSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const previewRef = useRef(null);

  const slides = useMemo(() => getProjectSlides(project), [project]);
  const currentSlide = slides[slideIdx] || slides[0];
  const hasMultipleSlides = slides.length > 1;

  useEffect(() => {
    setPreviewMode(null);
    setSlideIdx(0);
    setLightboxOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [project.id]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && hasMultipleSlides) {
        setSlideIdx((prev) => (prev + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && hasMultipleSlides) {
        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, hasMultipleSlides, slides.length]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Back to all projects */}
      <div>
        <a
          href="/#projects"
          onClick={(e) => {
            e.preventDefault();
            onBackToProjects();
          }}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-all duration-150 ease-snappy hover:border-blue-500/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>All projects</span>
        </a>
      </div>

      {/* Project Hero Header */}
      <header className="mt-8 border-b border-[var(--border-subtle)] pb-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-500">
            {project.badge}
          </span>
          <span className="font-mono-code text-xs text-[var(--text-secondary)]">
            {getCategoryDisplayLabel(project.category, isSimple)}
          </span>
          <span className="font-mono-code text-xs text-[var(--text-secondary)]/80">
            {project.period}
          </span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.1]">
          {project.title}
        </h1>

        <div className="mt-3 flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
          <p className="text-sm font-medium text-blue-500">{project.role}</p>
          <p className="text-sm text-[var(--text-secondary)]">{project.context}</p>
        </div>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {project.shortDesc}
        </p>

        {/* Action Links (hidden only when explicitly disabled, e.g. archived prototypes) */}
        {!project.hideActionButtons && (
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {!project.hideLiveButton &&
              (project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 ease-snappy hover:bg-blue-500"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{project.liveLabel || 'Visit live site'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewMode('live');
                    previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-150 ease-snappy ${
                    previewMode === 'live'
                      ? 'bg-blue-700 text-white ring-2 ring-blue-400/50'
                      : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{project.liveLabel || 'Visit live site'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              ))}

            {project.videoUrl ? (
              <a
                href={project.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50"
              >
                <Play className="h-3.5 w-3.5 fill-current text-blue-500" />
                <span>Watch video demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPreviewMode('video');
                  previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold transition-all duration-150 ease-snappy ${
                  previewMode === 'video'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-500'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-blue-500/50'
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current text-blue-500" />
                <span>Watch video demo</span>
              </button>
            )}

            {!isSimple && project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span>View on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Key Takeaways (Simple, editorial hairline grid with no capsules) or Tech Stack Pills (Technical) */}
        {isSimple ? (
          project.highlights?.length > 0 && (
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="border-t border-blue-500/45 pt-2.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  {item}
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {project.stack.map((tool) => (
              <span
                key={tool}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-blue-500/50"
              >
                <TechIcon name={tool} />
                <span>{tool}</span>
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Project Media / System Preview Frame */}
      <div
        ref={previewRef}
        className="mt-10 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        {/* Clean Preview Header Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3">
          <div className="min-w-0">
            <span className="font-mono-code block truncate text-[11px] text-[var(--text-secondary)]">
              {previewMode === 'video'
                ? 'Video Demo Preview'
                : previewMode === 'live'
                  ? 'Live Site Preview'
                  : project.demoNote || project.title}
            </span>
          </div>
          {previewMode ? (
            <button
              type="button"
              onClick={() => setPreviewMode(null)}
              aria-label="Close preview"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              {hasMultipleSlides && (
                <span className="font-mono-code shrink-0 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                  {slideIdx + 1} / {slides.length}
                </span>
              )}
              {currentSlide?.src && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Expand screenshot"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-blue-500/40 hover:text-[var(--text-primary)]"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Expand</span>
                </button>
              )}
            </div>
          )}
        </div>

        {previewMode === 'live' ? (
          <div className="animate-fade-up relative flex aspect-video w-full flex-col items-center justify-center bg-[var(--bg-surface)] px-6 py-12 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.14),transparent_65%)]"
            />
            <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-500 shadow-lg shadow-blue-500/10">
              <Globe className="h-7 w-7" />
            </span>
            <p className="font-mono-code relative mt-4 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              Live Site Placeholder
            </p>
            <h3 className="font-display relative mt-3 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              {project.title}: Live Deployment Coming Soon
            </h3>
            <p className="relative mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {isSimple ? (
                'A live preview link for this project is not published yet. Browse the screenshots below or ask for a live walkthrough.'
              ) : (
                <>
                  Once deployed on Render or Vercel, paste your URL into{' '}
                  <code className="font-mono-code text-blue-500">liveUrl</code> inside{' '}
                  <code className="font-mono-code text-blue-500">portfolioData.js</code> to launch
                  the live app directly.
                </>
              )}
            </p>
          </div>
        ) : previewMode === 'video' ? (
          <div className="animate-fade-up relative flex aspect-video w-full flex-col items-center justify-center bg-slate-950 px-6 py-12 text-center text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.22),transparent_65%)]"
            />
            <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/40 bg-blue-600/20 text-blue-400 shadow-lg shadow-blue-600/20">
              <Video className="h-7 w-7" />
            </span>
            <p className="font-mono-code relative mt-4 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Video Demo Placeholder
            </p>
            <h3 className="font-display relative mt-3 text-lg font-bold sm:text-xl">
              {project.title}: Walkthrough Coming Soon
            </h3>
            <p className="relative mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
              {isSimple ? (
                'A recorded walkthrough is coming soon. In the meantime, you can click through the screenshots or book a quick call for a live demo.'
              ) : (
                <>
                  Paste your YouTube, Google Drive, or Loom link into{' '}
                  <code className="font-mono-code text-blue-300">videoUrl</code> inside{' '}
                  <code className="font-mono-code text-blue-300">portfolioData.js</code> when your
                  recording is ready.
                </>
              )}
            </p>
          </div>
        ) : currentSlide ? (
          <div>
            <div className="relative bg-slate-100 dark:bg-[#0b101b]">
              {currentSlide.src ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Inspect ${currentSlide.label || project.title} full screen`}
                  className="group relative block w-full cursor-zoom-in overflow-hidden focus:outline-none"
                >
                  <img
                    src={currentSlide.src}
                    alt={`${project.title}: ${currentSlide.label || 'System preview'}`}
                    decoding="async"
                    className="mx-auto block h-auto max-h-[600px] w-full object-contain transition-opacity duration-200 group-hover:opacity-95"
                  />
                </button>
              ) : (
                <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-[#0b101b] bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.16),transparent_60%)] px-6 text-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
                    <Images className="h-6 w-6" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-white">
                    {currentSlide.placeholderTitle || 'Add Screenshot Slot'}
                  </p>
                  {currentSlide.caption && (
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                      {currentSlide.caption}
                    </p>
                  )}
                </div>
              )}

              {hasMultipleSlides && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Previous screenshot"
                    className="absolute top-1/2 left-3 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-blue-600"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    aria-label="Next screenshot"
                    className="absolute top-1/2 right-3 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-blue-600"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(currentSlide.caption || hasMultipleSlides) && (
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
                {currentSlide.caption && (
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {currentSlide.label}:{' '}
                    </span>
                    {currentSlide.caption}
                  </p>
                )}

                {hasMultipleSlides && (
                  <div
                    role="tablist"
                    aria-label="Project screens"
                    className="gallery-tabs-scroll mt-3.5 flex items-center gap-5 overflow-x-auto border-t border-[var(--border-subtle)] pt-3 pb-2.5"
                  >
                    {slides.map((s, idx) => {
                      const active = idx === slideIdx;
                      return (
                        <button
                          key={`${s.label || idx}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSlideIdx(idx)}
                          className={`relative shrink-0 cursor-pointer pb-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                            active
                              ? 'text-[var(--text-primary)] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-blue-500'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {s.label || `Screen ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
                <Layers className="h-6 w-6" />
              </span>
              <p className="font-mono-code mt-4 text-xs font-semibold uppercase tracking-wider text-blue-500">
                System Architecture &amp; Stack
              </p>
              <h2 className="font-display mt-2 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {project.title}
              </h2>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {project.stack.map((tool) => (
                  <span
                    key={tool}
                    className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <TechIcon name={tool} />
                    <span>{tool}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Case Study Narrative: The Problem -> Key Decisions -> The Result */}
      <section
        aria-label="Case study narrative"
        className="mt-14 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]"
      >
        {/* The Problem */}
        <div className="grid gap-4 py-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              The Problem
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
              {project.problem}
            </p>
          </div>
        </div>

        {/* Key Decisions / How It Helps */}
        {project.decisions?.length > 0 && (
          <div className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {isSimple ? 'How It Was Built to Help' : 'Key Decisions'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isSimple
                  ? 'Practical choices shaped around how real people use it every day.'
                  : 'Why each choice was made based on the project’s constraints.'}
              </p>
            </div>
            <div className="divide-y divide-[var(--border-subtle)] lg:col-span-8">
              {project.decisions.map((item) => (
                <div key={item.call} className="py-5 first:pt-0 last:pb-0">
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                    {item.call}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                    {item.reasoning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* The Result */}
        <div className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              The Result
            </h2>
          </div>
          <div className="space-y-6 lg:col-span-8">
            {project.resultMetrics?.length > 0 && (
              <div className="grid gap-4 border-b border-[var(--border-subtle)] pb-6 sm:grid-cols-3">
                {project.resultMetrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
              {project.result}
            </p>

            {project.nextStep && (
              <p className="border-l-2 border-blue-500/60 pl-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                <strong className="font-semibold text-[var(--text-primary)]">
                  {project.nextStepLabel || 'Future iteration'}:
                </strong>{' '}
                {project.nextStep}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Project Navigation: Previous & Next + Contact CTA */}
      <nav
        aria-label="Project footer navigation"
        className="mt-12 space-y-5 border-t border-[var(--border-subtle)] pt-10"
      >
        {(prevProject || nextProject) && (
          <div className="grid gap-5 sm:grid-cols-2">
            {prevProject && (
              <a
                href={`/projects/${prevProject.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectProject(prevProject.id);
                }}
                className="group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-left transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all duration-200 group-hover:-translate-x-0.5 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                  <ArrowLeft className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Previous project
                  </span>
                  <span className="font-display mt-1 block text-base leading-snug font-bold text-balance text-[var(--text-primary)] transition-colors group-hover:text-blue-500 sm:text-lg">
                    {prevProject.title}
                  </span>
                </div>
              </a>
            )}

            {nextProject && (
              <a
                href={`/projects/${nextProject.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectProject(nextProject.id);
                }}
                className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-left transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 sm:justify-end sm:text-right dark:hover:border-blue-400/80"
              >
                <div className="min-w-0">
                  <span className="font-mono-code block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Next project
                  </span>
                  <span className="font-display mt-1 block text-base leading-snug font-bold text-balance text-[var(--text-primary)] transition-colors group-hover:text-blue-500 sm:text-lg">
                    {nextProject.title}
                  </span>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </a>
            )}
          </div>
        )}

        <a
          href="/#contact"
          onClick={(e) => {
            e.preventDefault();
            onContactClick();
          }}
          className="group relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 sm:flex-row sm:items-center sm:px-7 dark:hover:border-blue-400/80"
        >
          <div>
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {isSimple ? 'Want something like this?' : 'Have something similar?'}
            </span>
            <p className="font-display mt-1 text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-blue-500 sm:text-xl">
              {isSimple
                ? 'Book a free call about your website or app'
                : 'Let’s talk about your project or role'}
            </p>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition-transform duration-200 group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" />
          </span>
        </a>
      </nav>

      {/* Fullscreen Lightbox for Detailed Screenshot Inspection */}
      {lightboxOpen && currentSlide?.src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot viewer`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b101b] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-white">
              <div className="min-w-0">
                <p className="font-mono-code truncate text-[11px] font-semibold text-blue-400">
                  {project.title}: {currentSlide.label} ({slideIdx + 1} / {slides.length})
                </p>
                {currentSlide.caption && (
                  <p className="mt-0.5 truncate text-xs text-slate-300">{currentSlide.caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="ml-4 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto p-3 sm:p-5">
              <img
                src={currentSlide.src}
                alt={`${project.title}: ${currentSlide.label || 'Screenshot'}`}
                className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
              />
              {hasMultipleSlides && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Previous screenshot"
                    className="absolute top-1/2 left-4 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-blue-600"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    aria-label="Next screenshot"
                    className="absolute top-1/2 right-4 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-blue-600"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
