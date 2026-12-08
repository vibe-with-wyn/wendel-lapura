import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  Database,
  Layout,
  RotateCw,
} from 'lucide-react';
import TechIcon from './TechIcon';

const categoryIcons = {
  Frontend: Layout,
  'Backend & APIs': Code2,
  'Databases & Caching': Database,
  'Cloud, DevOps & Tools': Cloud,
};

function getPerView() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export default function ExperienceAndAbout({ experience, timeline, techStack, onOpenJourney }) {
  const [perView, setPerView] = useState(getPerView);
  const [activeSlide, setActiveSlide] = useState(0);
  const [flippedCards, setFlippedCards] = useState({});
  const swipeRef = useRef({ down: false, startX: 0, dist: 0 });

  const maxSlide = Math.max(0, experience.length - perView);

  useEffect(() => {
    const onResize = () => {
      const next = getPerView();
      setPerView(next);
      setActiveSlide((prev) => Math.min(prev, Math.max(0, experience.length - next)));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [experience.length]);

  const toggleFlip = (key) => {
    setFlippedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePointerDown = (e) => {
    swipeRef.current = { down: true, startX: e.clientX, dist: 0 };
  };

  const handlePointerMove = (e) => {
    if (!swipeRef.current.down) return;
    swipeRef.current.dist = Math.max(
      swipeRef.current.dist,
      Math.abs(e.clientX - swipeRef.current.startX)
    );
  };

  const handlePointerUp = (e) => {
    if (!swipeRef.current.down) return;
    const delta = e.clientX - swipeRef.current.startX;
    swipeRef.current.down = false;
    if (Math.abs(delta) > 48) {
      if (delta < 0) {
        setActiveSlide((prev) => Math.min(maxSlide, prev + 1));
      } else {
        setActiveSlide((prev) => Math.max(0, prev - 1));
      }
    }
  };

  return (
    <>
      {/* 02 · Experience & Leadership Carousel + 3D Flip Cards */}
      <section
        id="experience"
        className="section-defer border-b border-[var(--border-subtle)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
                Experience &amp; Leadership
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Where I’ve led, <span className="ai-gradient-text">built &amp; shipped</span>.
              </h2>
            </div>

            {maxSlide > 0 && (
              <div className="flex items-center gap-2 self-start sm:self-end">
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => Math.max(0, prev - 1))}
                  disabled={activeSlide === 0}
                  aria-label="Previous experience cards"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => Math.min(maxSlide, prev + 1))}
                  disabled={activeSlide === maxSlide}
                  aria-label="Next experience cards"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Horizontal Sliding Carousel Viewport */}
          <div
            className="mt-10 overflow-hidden select-none touch-pan-y"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              swipeRef.current.down = false;
            }}
          >
            <div
              className="flex items-stretch gap-5 transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(calc(-${activeSlide} * ((100% + 20px) / ${perView})))`,
              }}
            >
              {experience.map((item) => {
                const cardKey = `${item.role}-${item.organization}`;
                const isFlipped = !!flippedCards[cardKey];

                return (
                  <div
                    key={cardKey}
                    className="flip-perspective shrink-0"
                    style={{
                      flex: `0 0 calc((100% - ${(perView - 1) * 20}px) / ${perView})`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (swipeRef.current.dist > 8) return;
                        toggleFlip(cardKey);
                      }}
                      aria-pressed={isFlipped}
                      aria-label={`${item.role} at ${item.organization} — click to flip card`}
                      className={`flip-inner relative block h-full min-h-[320px] w-full cursor-pointer text-left focus:outline-none ${
                        isFlipped ? 'is-flipped' : ''
                      }`}
                    >
                      {/* Front Face */}
                      <div className="flip-face group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-colors duration-200 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15">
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
                          <p className="mt-1 text-xs font-medium text-blue-500">
                            {item.organization}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                            {item.summary}
                          </p>
                        </div>

                        <div className="relative mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 transition-colors duration-200 group-hover:border-blue-500/25">
                          <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                            {item.period}
                          </p>
                          <span className="font-mono-code inline-flex items-center gap-1 text-[10px] font-medium text-blue-500 opacity-80 transition-opacity group-hover:opacity-100">
                            <RotateCw className="h-3 w-3" />
                            <span>Flip</span>
                          </span>
                        </div>
                      </div>

                      {/* Back Face: Outcome, Ownership & Stack */}
                      <div className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-blue-500/50 bg-[var(--bg-elevated)] p-6 shadow-xl shadow-blue-500/10">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-semibold text-blue-500">
                              <Award className="h-3.5 w-3.5" />
                              <span>Outcome &amp; Ownership</span>
                            </span>
                            <span className="font-mono-code inline-flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                              <RotateCw className="h-3 w-3 text-blue-500" />
                              <span>Front</span>
                            </span>
                          </div>

                          <p className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
                            {item.outcome || item.period}
                          </p>
                          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                            {item.highlights || item.summary}
                          </p>
                        </div>

                        <div>
                          {item.skills?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {item.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="font-mono-code rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                          <p className="font-mono-code mt-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-blue-500">
                            {item.period}
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pagination Indicator Dots */}
          {maxSlide > 0 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: maxSlide + 1 }).map((_, idx) => {
                const active = activeSlide === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      active
                        ? 'w-7 bg-blue-600'
                        : 'w-2 bg-[var(--border-subtle)] hover:bg-blue-500/50'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* About & Journey Showcase Card */}
      <section
        id="about"
        className="section-defer border-b border-[var(--border-subtle)] py-16 sm:py-24"
      >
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
      <section
        id="stack"
        className="section-defer border-b border-[var(--border-subtle)] py-16 sm:py-24"
      >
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
