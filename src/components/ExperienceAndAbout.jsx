import { ArrowRight, Briefcase, Code2, Database, Cloud, Layout } from 'lucide-react';
import TechIcon from './TechIcon';

const categoryIcons = {
  Frontend: Layout,
  'Backend & APIs': Code2,
  'Databases & Caching': Database,
  'Cloud, DevOps & Tools': Cloud,
};

export default function ExperienceAndAbout({ experience, timeline, techStack, onOpenJourney }) {
  return (
    <>
      {/* 02 · Experience & Leadership */}
      <section id="experience" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
            Experience & Leadership
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Where I’ve led, <span className="ai-gradient-text">built & shipped</span>.
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {experience.map((item) => (
              <div
                key={item.role + item.organization}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-blue-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-blue-400/15"
                />

                <div className="relative">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500 transition-colors duration-200 group-hover:bg-blue-600 group-hover:text-white">
                      <Briefcase className="h-4 w-4" />
                    </span>
                    <span className="font-mono-code rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)] transition-colors duration-200 group-hover:border-blue-500/40 group-hover:text-blue-500">
                      {item.type}
                    </span>
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-blue-500">{item.organization}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
                <p className="font-mono-code relative mt-5 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-secondary)] transition-colors duration-200 group-hover:border-blue-500/25">
                  {item.period}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Journey Showcase Card */}
      <section id="about" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
            About Me
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            The whole story, <span className="ai-gradient-text">told properly</span>.
          </h2>

          <div className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-11">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              {/* Left Column */}
              <div className="lg:col-span-5">
                <p className="font-mono-code text-xs font-semibold text-blue-500">
                  wendel.lapura/journey
                </p>
                <h3 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl sm:leading-[1.1]">
                  How I became
                  <br />a developer.
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  From graduating With Honors in Agri-Fishery Arts in 2023 to earning a 1.08 GPA at
                  USTP, leading an offline-first capstone PWA, and competing on GDG stages. Four
                  years, told in chapters.
                </p>

                <div className="mt-7">
                  <a
                    href="/journey"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenJourney?.();
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-150 ease-snappy hover:bg-blue-500 hover:shadow-blue-500/35"
                  >
                    <span>Read the story</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Right Column: Vertical Timeline Rail */}
              <div className="lg:col-span-7">
                <div className="border-l border-[var(--border-subtle)]">
                  {timeline.map((step, idx) => (
                    <a
                      key={step.year}
                      href={`/journey#y${step.year}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJourney?.(step.year);
                      }}
                      className={`group relative flex items-center gap-5 py-4 pl-6 transition-colors hover:bg-[var(--bg-surface)]/50 ${
                        idx !== timeline.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[5px] h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-[var(--bg-elevated)] transition-transform duration-150 group-hover:scale-125"
                      />
                      <span className="font-mono-code w-12 shrink-0 text-xs font-bold text-blue-500">
                        {step.year}
                      </span>
                      <span className="text-sm font-medium text-[var(--text-primary)] transition-colors group-hover:text-blue-500">
                        {step.shortTitle}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Tech Stack */}
      <section id="stack" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
            Tech Stack
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            From frontend to <span className="ai-gradient-text">deployment</span>.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {techStack.map((group) => {
              const Icon = categoryIcons[group.category] || Code2;
              return (
                <div
                  key={group.category}
                  className="group relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-blue-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-blue-400/15"
                  />

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 transition-colors duration-200 group-hover:bg-blue-600 group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono-code text-xs text-[var(--text-secondary)] transition-colors duration-200 group-hover:text-blue-500">
                      {group.items.length} tools
                    </span>
                  </div>

                  <div className="relative mt-4 flex flex-wrap gap-2">
                    {group.items.map((tool) => (
                      <span
                        key={tool}
                        className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 group-hover:border-blue-500/25 hover:!border-blue-500"
                      >
                        <TechIcon name={tool} />
                        <span>{tool}</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
