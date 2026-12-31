import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Code2,
  Database,
  Globe,
  Layout,
  Rocket,
  RotateCw,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import TechIcon from './TechIcon';
import { updateCardSpotlight } from '../utils/cardSpotlight';
import { useAudienceMode } from '../context/AudienceModeContext';
import {
  SIMPLE_EXPERIENCE,
  SIMPLE_SERVICES,
  SIMPLE_TIMELINE,
} from '../data/simplePortfolioData';

const categoryIcons = {
  Frontend: Layout,
  'Backend & APIs': Code2,
  'Databases & Caching': Database,
  'DevOps, Testing & Tools': Wrench,
};

const serviceIcons = {
  websites: Globe,
  systems: Layout,
  tools: Zap,
  launch: Rocket,
};

const experienceIcons = {
  'Client Work': Globe,
  'Product Lead': Rocket,
  'Community Leadership': Users,
  Hackathons: Zap,
  Competitions: Zap,
};

const MARQUEE_SPEED_PX_PER_SEC = 44;

export default function ExperienceAndAbout({ experience, timeline, techStack, onOpenJourney }) {
  const { isSimple } = useAudienceMode();
  const activeExperience = isSimple ? SIMPLE_EXPERIENCE : experience;
  const activeTimeline = isSimple ? SIMPLE_TIMELINE : timeline;
  const [flippedCards, setFlippedCards] = useState({});
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: 0,
    didDrag: false,
  });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = performance.now();

    const applyTransform = () => {
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        offsetRef.current = ((offsetRef.current % halfWidth) + halfWidth) % halfWidth;
      }
      track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (!dragRef.current.active) {
        if (Math.abs(velocityRef.current) > 2) {
          offsetRef.current += velocityRef.current * dt;
          // Smooth exponential friction independent of refresh rate
          velocityRef.current *= Math.pow(0.08, dt);
          if (Math.abs(velocityRef.current) <= 2) velocityRef.current = 0;
          applyTransform();
        } else if (!prefersReducedMotion && !hoveredRef.current && !focusedRef.current) {
          offsetRef.current += MARQUEE_SPEED_PX_PER_SEC * dt;
          applyTransform();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    applyTransform();
    rafId = window.requestAnimationFrame(tick);

    const onPointerMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const now = performance.now();
      const dt = Math.max(8, now - dragRef.current.lastTime);

      dragRef.current.moved += Math.abs(dx);
      if (dragRef.current.moved > 6 && !dragRef.current.didDrag) {
        dragRef.current.didDrag = true;
        viewportRef.current?.classList.add('is-dragging');
      }

      offsetRef.current -= dx;
      // Blend instantaneous release velocity (px/sec) for smooth flick inertia
      const instVel = (-dx / dt) * 1000;
      velocityRef.current = velocityRef.current * 0.55 + instVel * 0.45;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastTime = now;
      applyTransform();
    };

    const endDrag = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      viewportRef.current?.classList.remove('is-dragging');
      // Clamp release inertia so aggressive flicks stay graceful
      velocityRef.current = Math.max(-1400, Math.min(1400, velocityRef.current));
      if (!dragRef.current.didDrag) {
        velocityRef.current = 0;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [experience.length]);

  const handleMarqueePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: 0,
      didDrag: false,
    };
    velocityRef.current = 0;
  };

  const toggleFlip = (key) => {
    if (dragRef.current.didDrag) {
      dragRef.current.didDrag = false;
      return;
    }
    setFlippedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderExperienceCard = (item, idx, keyPrefix = '', isClone = false) => {
    const cardKey = `exp-${idx}`;
    const isFlipped = !!flippedCards[cardKey];
    const RoleIcon = experienceIcons[item.label] || Globe;

    return (
      <div
        key={`${keyPrefix}${cardKey}`}
        className="flip-perspective w-[300px] shrink-0 sm:w-[345px] lg:w-[365px]"
      >
        <button
          type="button"
          tabIndex={isClone ? -1 : 0}
          onClick={() => toggleFlip(cardKey)}
          aria-pressed={isFlipped}
          aria-label={`${item.role} at ${item.organization} (click to flip card)`}
          className={`flip-inner relative block h-full min-h-[284px] w-full cursor-pointer text-left focus:outline-none ${
            isFlipped ? 'is-flipped' : ''
          }`}
        >
          {/* Front Face */}
          <div
            onPointerEnter={(e) => updateCardSpotlight(e)}
            onPointerMove={(e) => updateCardSpotlight(e)}
            className={`flip-face group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-colors duration-300 hover:border-blue-500/80 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/70 dark:hover:shadow-blue-500/15 ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Cursor-following moving color spotlight (inspired by Kerls platform cards) */}
            <div
              data-card-glow
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(340px circle at 50% 0%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex h-9 items-center">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500 transition-colors duration-200 group-hover:bg-blue-600 group-hover:text-white">
                  <RoleIcon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="font-display mt-4 truncate text-lg leading-snug font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {item.role}
              </h3>
              <p className="mt-1 truncate text-xs font-medium text-blue-500">
                {item.organization}
              </p>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.summary}
              </p>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 transition-colors duration-200 group-hover:border-blue-500/25">
              <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                {item.label || item.type || item.period}
              </p>
              <span className="font-mono-code inline-flex items-center gap-1 text-[10px] font-medium text-blue-500 opacity-80 transition-opacity group-hover:opacity-100">
                <RotateCw className="h-3 w-3" />
                <span>Flip</span>
              </span>
            </div>
          </div>

          {/* Back Face: Outcome & Ownership */}
          <div
            onPointerEnter={(e) => updateCardSpotlight(e)}
            onPointerMove={(e) => updateCardSpotlight(e)}
            className={`flip-face flip-face-back group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-blue-500/50 bg-[var(--bg-elevated)] p-6 shadow-xl shadow-blue-500/10 transition-colors duration-300 hover:border-blue-500/80 hover:shadow-blue-500/15 dark:hover:border-blue-400/80 ${
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div
              data-card-glow
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(340px circle at 50% 0%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex h-9 items-center justify-between gap-2">
                {isSimple ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-500">
                    <Award className="h-3.5 w-3.5" />
                    <span>What We Achieved</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-semibold text-blue-500">
                    <Award className="h-3.5 w-3.5" />
                    <span>Outcome &amp; Ownership</span>
                  </span>
                )}
                <span className="font-mono-code inline-flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                  <RotateCw className="h-3 w-3 text-blue-500" />
                  <span>Front</span>
                </span>
              </div>

              <p className="font-display mt-4 min-h-[2.75rem] text-base leading-snug font-bold text-balance text-[var(--text-primary)]">
                {item.outcome || item.label}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.highlights || item.summary}
              </p>
            </div>

            <div className="relative z-10 mt-5 border-t border-[var(--border-subtle)] pt-3">
              <p className="font-mono-code text-[11px] text-blue-500">
                {item.label || item.type || item.period}
              </p>
            </div>
          </div>
        </button>
      </div>
    );
  };

  return (
    <>
      {/* 02 · Experience & Leadership Marquee + 3D Flip Cards */}
      <section
        id="experience"
        className="section-defer py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {isSimple ? (
                <>
                  Where I’ve helped{' '}
                  <span className="ai-gradient-text">clients &amp; teams</span>.
                </>
              ) : (
                <>
                  Where I’ve led, <span className="ai-gradient-text">built &amp; shipped</span>.
                </>
              )}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {isSimple
                ? 'Independent client launches, real farm systems, community leadership, and live competitions.'
                : 'Client commissions, product leadership, community events, and hackathons.'}
            </p>
          </div>
        </div>

        {/* Full-Bleed Edge-to-Edge Draggable Horizontal Marquee */}
        <div
          ref={viewportRef}
          onPointerDown={handleMarqueePointerDown}
          onDragStart={(e) => e.preventDefault()}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') hoveredRef.current = true;
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') hoveredRef.current = false;
          }}
          onFocus={(e) => {
            if (e.target.matches?.(':focus-visible')) focusedRef.current = true;
          }}
          onBlur={() => {
            focusedRef.current = false;
          }}
          className="experience-marquee-viewport mt-10 w-full py-2 select-none touch-pan-y"
        >
          <div ref={trackRef} className="experience-marquee-track">
            <div className="flex items-stretch gap-5 pr-5">
              {activeExperience.map((item, idx) => renderExperienceCard(item, idx, 'a1-', false))}
            </div>
            <div
              aria-hidden="true"
              className="experience-marquee-clone flex items-stretch gap-5 pr-5"
            >
              {activeExperience.map((item, idx) => renderExperienceCard(item, idx, 'a2-', true))}
            </div>
            <div
              aria-hidden="true"
              className="experience-marquee-clone flex items-stretch gap-5 pr-5"
            >
              {activeExperience.map((item, idx) => renderExperienceCard(item, idx, 'b1-', true))}
            </div>
            <div
              aria-hidden="true"
              className="experience-marquee-clone flex items-stretch gap-5 pr-5"
            >
              {activeExperience.map((item, idx) => renderExperienceCard(item, idx, 'b2-', true))}
            </div>
          </div>
        </div>
      </section>

      {/* About & Journey Showcase Card */}
      <section
        id="about"
        className="section-defer py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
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
                  {isSimple ? (
                    <>
                      How I started
                      <br />
                      building apps.
                    </>
                  ) : (
                    <>
                      How I became
                      <br />a developer.
                    </>
                  )}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {isSimple
                    ? 'From studying agriculture in high school to teaching myself how to build apps, working alongside local farmers, and launching websites for independent clients in Cagayan de Oro. Four years, told in chapters.'
                    : 'From TVL Agri-Fishery Arts in 2023 to teaching myself C# and .NET, picking up Java and Spring Boot, surviving capstone, and finding my own clients in Cagayan de Oro. Four years, told in chapters.'}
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
                  {activeTimeline.map((step, idx) => (
                    <a
                      key={step.year}
                      href={`/journey#y${step.year}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJourney?.(step.year);
                      }}
                      className={`group relative flex items-center gap-5 py-4 pl-6 transition-colors hover:bg-[var(--bg-surface)]/50 ${
                        idx !== activeTimeline.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''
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

      {/* 04 · Tech Stack (Technical) / What I Can Build For You (Simple) */}
      <section
        id="stack"
        className="section-defer py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {isSimple ? (
              <>
                What I can <span className="ai-gradient-text">build for you</span>.
              </>
            ) : (
              <>
                From frontend to <span className="ai-gradient-text">deployment</span>.
              </>
            )}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isSimple
              ? 'Whether you need a custom website, internal software, or a browser tool from scratch, I build around how you actually work.'
              : 'The languages, frameworks, and tools behind the work above.'}
          </p>

          {isSimple ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {SIMPLE_SERVICES.map((service) => {
                const Icon = serviceIcons[service.key] || Globe;
                return (
                  <div
                    key={service.key}
                    onPointerMove={(e) => updateCardSpotlight(e, { radius: 380 })}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15"
                  >
                    <div
                      data-card-glow
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(380px circle at 50% 0%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)',
                      }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 transition-colors duration-200 group-hover:bg-blue-600 group-hover:text-white">
                          <Icon className="h-4 w-4" />
                        </span>
                        <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {service.title}
                        </h3>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {service.summary}
                      </p>
                    </div>

                    <ul className="relative z-10 mt-6 grid gap-3.5 text-[13px] leading-snug text-[var(--text-primary)]/90 sm:grid-cols-2 sm:gap-x-5">
                      {service.outcomes.map((item) => (
                        <li
                          key={item}
                          className="border-t border-blue-500/35 pt-2.5 transition-colors duration-150 group-hover:border-blue-500/60"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {techStack.map((group) => {
                const Icon = categoryIcons[group.category] || Code2;
                return (
                  <div
                    key={group.category}
                    onPointerMove={(e) => updateCardSpotlight(e, { radius: 380 })}
                    className="group relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80 dark:hover:shadow-blue-500/15"
                  >
                    <div
                      data-card-glow
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(380px circle at 50% 0%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)',
                      }}
                    />

                    <div className="relative z-10 flex items-center justify-between">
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
          )}
        </div>
      </section>
    </>
  );
}
