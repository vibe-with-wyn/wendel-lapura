import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Images,
  Layers,
  Search,
} from 'lucide-react';
import GitHubContributions from './GitHubContributions';
import TechIcon from './TechIcon';
import { useAudienceMode } from '../context/AudienceModeContext';
import { getCategoryDisplayLabel, getProjectForMode } from '../data/simplePortfolioData';

const categories = ['All', 'Full-Stack', 'Web Tool', 'AI & PWA', 'Game Dev', 'Client Web'];
const INITIAL_VISIBLE_COUNT = 4;
const MAX_CARD_STACK = 4;

function getProjectSlides(project) {
  if (Array.isArray(project.gallery) && project.gallery.length > 0) {
    return project.gallery;
  }
  if (project.previewImage) {
    return [{ src: project.previewImage, label: 'System Overview' }];
  }
  return [];
}

function ProjectCard({ project, isSimple, onOpenProject }) {
  const displayProject = useMemo(() => getProjectForMode(project, isSimple), [project, isSimple]);
  const slides = useMemo(() => getProjectSlides(displayProject), [displayProject]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [manualTick, setManualTick] = useState(0);
  const currentSlide = slides[slideIdx] || slides[0];
  const hasMultipleSlides = slides.length > 1;

  // Auto-advance through project gallery screenshots while hovering the image
  useEffect(() => {
    if (!isImageHovered || !hasMultipleSlides) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    // Preload next slide for instant transition
    const nextSrc = slides[(slideIdx + 1) % slides.length]?.src;
    if (nextSrc) {
      const pre = new Image();
      pre.src = nextSrc;
    }

    let intervalId;
    const initialTimeout = window.setTimeout(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
      intervalId = window.setInterval(() => {
        setSlideIdx((prev) => (prev + 1) % slides.length);
      }, 2200);
    }, manualTick > 0 ? 2200 : 1100);

    return () => {
      window.clearTimeout(initialTimeout);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [isImageHovered, hasMultipleSlides, slides, manualTick]);

  // Preload the upcoming slide whenever slideIdx advances during hover
  useEffect(() => {
    if (!isImageHovered || !hasMultipleSlides) return;
    const nextSrc = slides[(slideIdx + 1) % slides.length]?.src;
    if (nextSrc) {
      const pre = new Image();
      pre.src = nextSrc;
    }
  }, [slideIdx, isImageHovered, hasMultipleSlides, slides]);

  const handleOpen = (e) => {
    // Allow Ctrl/Cmd/Middle-click to open in a new tab naturally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpenProject?.(project.id);
  };

  const prevSlide = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
    setManualTick((t) => t + 1);
  };

  const nextSlide = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % slides.length);
    setManualTick((t) => t + 1);
  };

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-200 ease-snappy hover:-translate-y-[1.5px] hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/12 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15">
      {/* Subtle ambient top-right blue glow on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-blue-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-blue-400/15"
      />

      <div className="relative">
        {/* Multi-image interactive visual banner */}
        {currentSlide && (
          <div
            onMouseEnter={() => {
              setManualTick(0);
              setIsImageHovered(true);
            }}
            onMouseLeave={() => setIsImageHovered(false)}
            className="relative w-full overflow-hidden border-b border-[var(--border-subtle)] bg-slate-100 dark:bg-[#0b101b]"
          >
            <a
              href={`/projects/${displayProject.id}`}
              onClick={handleOpen}
              aria-label={`Open ${displayProject.title} ${isSimple ? 'overview' : 'case study'}`}
              className="block w-full"
            >
              {currentSlide.src ? (
                <img
                  src={currentSlide.src}
                  alt={`${displayProject.title}: ${currentSlide.label || 'System preview'}`}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full transition-opacity duration-200 group-hover:opacity-95"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-[#0b101b] bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.16),transparent_60%)] px-6 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
                    <Images className="h-5 w-5" />
                  </span>
                  <p className="mt-2.5 text-xs font-semibold text-white">
                    {currentSlide.placeholderTitle || 'Add Screenshot'}
                  </p>
                  {currentSlide.caption && (
                    <p className="mt-1 max-w-xs text-[11px] leading-snug text-slate-400">
                      {currentSlide.caption}
                    </p>
                  )}
                </div>
              )}
            </a>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-black/40 to-transparent"
            />

            {/* Screen label + minimal slide counter */}
            <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2">
              <span className="font-mono-code max-w-[70%] truncate rounded-full border border-white/15 bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                {currentSlide.label || 'Preview'}
              </span>

              {hasMultipleSlides && (
                <span className="font-mono-code rounded-full border border-white/15 bg-slate-950/85 px-2 py-0.5 text-[10px] font-medium text-white/85 tabular-nums">
                  {slideIdx + 1} / {slides.length}
                </span>
              )}
            </div>

            {hasMultipleSlides && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous project screenshot"
                  className="absolute top-1/2 left-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-white opacity-90 transition-all duration-150 hover:bg-blue-600 md:opacity-0 md:group-hover:opacity-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next project screenshot"
                  className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-white opacity-90 transition-all duration-150 hover:bg-blue-600 md:opacity-0 md:group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        )}

        <a
          href={`/projects/${displayProject.id}`}
          onClick={handleOpen}
          className="block px-6 pt-5 no-underline"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-[11px]">
              <span className="font-mono-code font-medium text-blue-500">
                {getCategoryDisplayLabel(displayProject.category, isSimple)}
              </span>
              <span className="font-mono-code text-[var(--text-secondary)]">
                {displayProject.period}
              </span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-200 ${displayProject.isPlaceholder
                ? 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] group-hover:border-blue-500/40 group-hover:text-blue-500'
                : 'bg-blue-500/10 text-blue-500 group-hover:bg-blue-500/20'
                }`}
            >
              {displayProject.badge}
            </span>
          </div>

          <h3 className="font-display mt-3 text-xl font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
            {displayProject.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
            {displayProject.role}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {displayProject.shortDesc}
          </p>
        </a>
      </div>

      <a
        href={`/projects/${displayProject.id}`}
        onClick={handleOpen}
        className="relative mt-5 block px-6 pb-6 no-underline"
      >
        {isSimple ? (
          displayProject.highlights?.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)]/65 pt-4 text-[11px] leading-snug font-medium text-[var(--text-primary)]/90">
              {displayProject.highlights.slice(0, 3).map((item) => (
                <li key={item} className="min-w-0">
                  {item}
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {displayProject.stack.slice(0, MAX_CARD_STACK).map((tech) => (
              <span
                key={tech}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors duration-200 group-hover:border-blue-500/30"
              >
                <TechIcon name={tech} />
                <span>{tech}</span>
              </span>
            ))}
            {displayProject.stack.length > MAX_CARD_STACK && (
              <span className="font-mono-code inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                +{displayProject.stack.length - MAX_CARD_STACK}
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold text-blue-500 transition-colors duration-200 group-hover:border-blue-500/25">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            {isSimple ? 'See how it works' : 'View case study'}
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all duration-200 ease-snappy group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </a>
    </article>
  );
}

export default function ProjectsSection({
  projects,
  githubUrl,
  githubHandle,
  onOpenProject,
  onContactClick,
}) {
  const { isSimple } = useAudienceMode();
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { All: projects.length };
    for (const cat of categories) {
      if (cat !== 'All') {
        counts[cat] = projects.filter((p) => p.category === cat).length;
      }
    }
    return counts;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const view = getProjectForMode(p, isSimple);
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesQuery =
        !q ||
        view.title.toLowerCase().includes(q) ||
        view.shortDesc.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        (isSimple
          ? (view.highlights || []).some((h) => h.toLowerCase().includes(q)) ||
            getCategoryDisplayLabel(p.category, true).toLowerCase().includes(q)
          : p.stack.some((s) => s.toLowerCase().includes(q)));
      return matchesCat && matchesQuery;
    });
  }, [projects, activeCategory, query, isSimple]);

  const hasMore = filtered.length > INITIAL_VISIBLE_COUNT;
  const visibleProjects =
    hasMore && !showAll ? filtered.slice(0, INITIAL_VISIBLE_COUNT) : filtered;

  return (
    <section
      id="projects"
      className="section-defer py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {isSimple ? (
                <>
                  Work built for <span className="ai-gradient-text">real people</span>.
                </>
              ) : (
                <>
                  Projects built for <span className="ai-gradient-text">real-world use</span>.
                </>
              )}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {isSimple
                ? 'See what each website, app, or tool solves, how people use it every day, and what changed after launch.'
                : 'Each case study covers the real problem, what broke along the way, and how it shipped.'}
            </p>
          </div>

          {!isSimple && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50"
            >
              <Code2 className="h-4 w-4 text-blue-500" />
              <span>@{githubHandle}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            </a>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setShowAll(false);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-blue-500/40 hover:text-[var(--text-primary)]'
                    }`}
                >
                  <span>{getCategoryDisplayLabel(cat, isSimple)}</span>
                  <span
                    className={`font-mono-code text-[10px] font-medium tabular-nums ${active ? 'text-blue-100' : 'text-[var(--text-secondary)]/75'
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowAll(false);
              }}
              aria-label="Search projects"
              placeholder={
                isSimple
                  ? 'Search work (e.g. booking, farm, website)'
                  : 'Search name or stack (e.g. Spring Boot)'
              }
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Bento Grid: Each card links to its dedicated /projects/<id> page */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              No projects match &ldquo;{query}&rdquo;. Try clearing your search or switching
              filters.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isSimple={isSimple}
                  onOpenProject={onOpenProject}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
                >
                  {showAll ? (
                    <>
                      <span>Show fewer projects</span>
                      <ChevronUp className="h-4 w-4 text-blue-500" />
                    </>
                  ) : (
                    <>
                      <span>
                        Show more projects ({filtered.length - INITIAL_VISIBLE_COUNT} more)
                      </span>
                      <ChevronDown className="h-4 w-4 text-blue-500" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}

        {/* Project CTA Banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:flex-row sm:items-center sm:px-10 sm:py-8">
          <div>
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {isSimple
                ? 'Have an idea or bottleneck you want solved?'
                : 'Have a project like one of these?'}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {isSimple
                ? 'Tell me what you want to build or fix, and I will lay out a clear, practical way to get it live.'
                : 'Tell me the problem you want to solve, or the role you’re hiring for, and I’ll share how I would approach it.'}
            </p>
          </div>

          <a
            href="#contact"
            onClick={(e) => {
              if (!onContactClick) return;
              e.preventDefault();
              onContactClick();
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-150 ease-snappy hover:bg-blue-500 hover:shadow-blue-500/35"
          >
            <span>{isSimple ? 'Book a free call' : 'Let’s talk'}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {!isSimple && <GitHubContributions githubHandle={githubHandle} githubUrl={githubUrl} />}
      </div>
    </section>
  );
}
