import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, Code2, Search, Layers } from 'lucide-react';
import GitHubContributions from './GitHubContributions';

const categories = ['All', 'Full-Stack', 'AI & PWA', 'Backend / API'];
const INITIAL_VISIBLE_COUNT = 4;

export default function ProjectsSection({ projects, githubUrl, githubHandle, onOpenProject }) {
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
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [projects, activeCategory, query]);

  const hasMore = filtered.length > INITIAL_VISIBLE_COUNT;
  const visibleProjects =
    hasMore && !showAll ? filtered.slice(0, INITIAL_VISIBLE_COUNT) : filtered;

  return (
    <section id="projects" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
              Selected Work · Developing Solutions, Not Just Software!
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Projects built for <span className="ai-gradient-text">real-world use</span>.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Writing code is only half the work. Each case study breaks down the real-world
              constraint, why I chose the architecture, what broke along the way, and what I would
              do differently in v2.
            </p>
          </div>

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
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-blue-500/40 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono-code text-[10px] font-medium tabular-nums ${
                      active ? 'text-blue-100' : 'text-[var(--text-secondary)]/75'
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
              placeholder="Search name or stack (e.g. Spring Boot)"
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Bento Grid — Each card links to its dedicated /projects/<id> page */}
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
              <a
                key={project.id}
                href={`/projects/${project.id}`}
                onClick={(e) => {
                  // Allow Ctrl/Cmd/Middle-click to open in a new tab naturally
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onOpenProject?.(project.id);
                }}
                className="group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] no-underline transition-all duration-200 ease-snappy hover:-translate-y-[1.5px] hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/12 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15"
              >
                {/* Subtle ambient top-right blue glow on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-blue-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-blue-400/15"
                />

                <div className="relative">
                  {/* System / App Visual Mockup Banner (danielzanbaltazar.com inspired) */}
                  {project.previewImage && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[#0b101b]">
                      <img
                        src={project.previewImage}
                        alt={`${project.title} system preview`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent"
                      />
                    </div>
                  )}

                  <div className="px-6 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] font-medium text-blue-500">
                        {project.category} · {project.period}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-200 ${
                          project.isPlaceholder
                            ? 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] group-hover:border-blue-500/40 group-hover:text-blue-500'
                            : 'bg-blue-500/10 text-blue-500 group-hover:bg-blue-500/20'
                        }`}
                      >
                        {project.badge}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-xl font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                      {project.role}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="relative mt-5 px-6 pb-6">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-code rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition-colors duration-200 group-hover:border-blue-500/30 group-hover:text-[var(--text-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold text-blue-500 transition-colors duration-200 group-hover:border-blue-500/25">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5" />
                      View project
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all duration-200 ease-snappy group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </a>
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
              Have a project like one of these?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Tell me the problem you are trying to solve—or the role you’re hiring for—and I’ll
              share how I would approach it.
            </p>
          </div>

          <a
            href="#contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-150 ease-snappy hover:bg-blue-500 hover:shadow-blue-500/35"
          >
            <span>Let’s talk</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <GitHubContributions githubHandle={githubHandle} githubUrl={githubUrl} />
      </div>
    </section>
  );
}
