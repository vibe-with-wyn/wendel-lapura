import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, FileDown, MapPin } from 'lucide-react';
import ParticleRingBackground from './ParticleRingBackground';

const FOCUS_TRIGGERS = [
  {
    key: 'web-apps',
    label: 'Web Apps',
    projectId: 'swinefattening',
  },
  {
    key: 'systems',
    label: 'Systems',
    projectId: 'lactofeedmoo',
  },
  {
    key: 'client-sites',
    label: 'Client Sites',
    projectId: 'kerls-music-portfolio',
  },
];

const PORTRAIT_CALLOUTS = [
  {
    id: 'roots',
    label: 'Agri-Fishery to Software',
    position: 'top-[22%] -left-8 xl:-left-12',
    hiddenShift: 'translate-x-4 translate-y-1.5',
    delayMs: 0,
  },
  {
    id: 'field',
    label: '60-User Field Validated',
    position: 'top-[26%] -right-8 xl:-right-12',
    hiddenShift: '-translate-x-4 translate-y-1.5',
    delayMs: 45,
  },
  {
    id: 'incubation',
    label: '1.00 Startup Lab',
    position: 'top-[54%] -left-10 xl:-left-14',
    hiddenShift: 'translate-x-5 translate-y-1',
    delayMs: 90,
  },
  {
    id: 'shipping',
    label: '1,800+ GitHub Commits',
    position: 'top-[58%] -right-10 xl:-right-14',
    hiddenShift: '-translate-x-5 translate-y-1',
    delayMs: 135,
  },
];

export default function Hero({ profile, projects = [], onOpenProject }) {
  const [imgError, setImgError] = useState(false);
  const [activeKeyword, setActiveKeyword] = useState(null);
  const [portraitHovered, setPortraitHovered] = useState(false);

  const sectionRef = useRef(null);
  const previewWrapRef = useRef(null);
  const haloRef = useRef(null);
  const calloutsLayerRef = useRef(null);

  // Smooth rAF cursor-follow state for the floating keyword preview card (zero React per-frame state)
  const previewMotionRef = useRef({
    active: false,
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    rot: 0,
    rafId: null,
  });

  // Smooth rAF 2.5D depth offset for portrait rim glow & callouts
  const portraitMotionRef = useRef({
    active: false,
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    rafId: null,
  });

  const focusItems = useMemo(() => {
    const byId = new Map(projects.map((p) => [p.id, p]));
    return FOCUS_TRIGGERS.map((item) => {
      const proj = byId.get(item.projectId);
      return {
        ...item,
        title: proj?.title || item.label,
        image: proj?.previewImage || null,
      };
    });
  }, [projects]);

  const activePreview = useMemo(
    () => focusItems.find((item) => item.key === activeKeyword) || null,
    [focusItems, activeKeyword]
  );

  useEffect(() => {
    const pm = previewMotionRef.current;
    const cm = portraitMotionRef.current;
    return () => {
      if (pm.rafId) cancelAnimationFrame(pm.rafId);
      if (cm.rafId) cancelAnimationFrame(cm.rafId);
    };
  }, []);

  const ensurePreviewLoop = () => {
    const m = previewMotionRef.current;
    if (m.rafId) return;

    const tick = () => {
      const el = previewWrapRef.current;
      if (!el) {
        m.rafId = null;
        return;
      }

      const dx = m.targetX - m.currentX;
      const dy = m.targetY - m.currentY;
      m.currentX += dx * 0.18;
      m.currentY += dy * 0.18;

      const targetRot = Math.max(-4, Math.min(4, dx * 0.12));
      m.rot += (targetRot - m.rot) * 0.16;

      el.style.transform = `translate3d(${m.currentX.toFixed(1)}px, ${m.currentY.toFixed(1)}px, 0) rotate(${m.rot.toFixed(2)}deg)`;

      if (m.active || Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(m.rot) > 0.08) {
        m.rafId = requestAnimationFrame(tick);
      } else {
        m.rafId = null;
      }
    };

    m.rafId = requestAnimationFrame(tick);
  };

  const positionPreviewNear = (clientX, clientY, snap = false) => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const cardW = 248;
    const cardH = 180;
    const rawX = clientX - rect.left + 20;
    const rawY = clientY - rect.top - cardH - 16;
    const clampedX = Math.max(16, Math.min(rect.width - cardW - 16, rawX));
    const clampedY = Math.max(16, Math.min(rect.height - cardH - 16, rawY));

    const m = previewMotionRef.current;
    m.targetX = clampedX;
    m.targetY = clampedY;
    if (snap) {
      m.currentX = clampedX;
      m.currentY = clampedY;
      m.rot = 0;
    }
    ensurePreviewLoop();
  };

  const handleKeywordEnter = (item, e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    previewMotionRef.current.active = true;
    setActiveKeyword(item.key);
    positionPreviewNear(e.clientX, e.clientY, !activeKeyword);
  };

  const handleKeywordMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!previewMotionRef.current.active) return;
    positionPreviewNear(e.clientX, e.clientY, false);
  };

  const handleKeywordLeave = () => {
    previewMotionRef.current.active = false;
    setActiveKeyword(null);
  };

  const handleKeywordFocus = (item, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    previewMotionRef.current.active = true;
    setActiveKeyword(item.key);
    positionPreviewNear(rect.left + rect.width * 0.5, rect.top, true);
  };

  const ensurePortraitLoop = () => {
    const m = portraitMotionRef.current;
    if (m.rafId) return;

    const tick = () => {
      const dx = m.targetX - m.currentX;
      const dy = m.targetY - m.currentY;
      m.currentX += dx * 0.14;
      m.currentY += dy * 0.14;

      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${(m.currentX * 12).toFixed(1)}px, ${(m.currentY * 10).toFixed(1)}px, 0)`;
      }
      if (calloutsLayerRef.current) {
        calloutsLayerRef.current.style.transform = `translate3d(${(-m.currentX * 7).toFixed(1)}px, ${(-m.currentY * 5).toFixed(1)}px, 0)`;
      }

      if (m.active || Math.abs(dx) > 0.005 || Math.abs(dy) > 0.005) {
        m.rafId = requestAnimationFrame(tick);
      } else {
        m.rafId = null;
      }
    };

    m.rafId = requestAnimationFrame(tick);
  };

  const handlePortraitEnter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    setPortraitHovered(true);
    portraitMotionRef.current.active = true;
    ensurePortraitLoop();
  };

  const handlePortraitMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    portraitMotionRef.current.targetX = Math.max(-1, Math.min(1, nx));
    portraitMotionRef.current.targetY = Math.max(-1, Math.min(1, ny));
    ensurePortraitLoop();
  };

  const handlePortraitLeave = () => {
    setPortraitHovered(false);
    portraitMotionRef.current.active = false;
    portraitMotionRef.current.targetX = 0;
    portraitMotionRef.current.targetY = 0;
    ensurePortraitLoop();
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[calc(100dvh-65px)] flex-col justify-end overflow-hidden border-b border-[var(--border-subtle)]"
    >
      {/* Subtle ambient glow + Edge Coding Symbol Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/15"
      />
      <ParticleRingBackground variant="codeMorph" intensity={0.9} />

      {/* Minimal Monochrome Cursor-Follow Project Preview Card */}
      <div
        ref={previewWrapRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 z-40 hidden w-[248px] transition-opacity duration-200 lg:block ${
          activePreview ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/95 shadow-xl shadow-black/25 backdrop-blur-md transition-transform duration-200 ease-snappy ${
            activePreview ? 'scale-100' : 'scale-95'
          }`}
        >
          {activePreview?.image && (
            <div className="aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <img
                src={activePreview.image}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <p className="truncate text-xs font-medium text-[var(--text-primary)]">
              {activePreview?.title}
            </p>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
          </div>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pt-6 sm:px-6 sm:pt-10">
        {/* Background Giant Display Tagline with Masked Line-Rise Entrance */}
        <div
          aria-label={profile.tagline}
          className="pointer-events-none relative z-10 text-center select-none"
        >
          <h1 className="font-display bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-primary)]/60 to-transparent bg-clip-text text-[clamp(2.1rem,6.9vw,5.75rem)] leading-[0.94] font-extrabold tracking-[-0.035em] text-transparent uppercase">
            <span className="block overflow-hidden pb-1">
              <span className="hero-mask-line block">Developing Solutions,</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span
                className="hero-mask-line block"
                style={{ animationDelay: '95ms' }}
              >
                Not Just Software!
              </span>
            </span>
          </h1>
          {/* Subtle atmospheric blur glow along the overlap zone */}
          <div
            aria-hidden="true"
            className="mx-auto -mt-10 h-16 max-w-3xl bg-gradient-to-b from-transparent via-[var(--bg-primary)]/45 to-[var(--bg-primary)]/85 blur-xl"
          />
        </div>

        {/* 3-Column Foreground Band: Portrait rises high to overlap in front of the faded tagline */}
        <div className="relative z-20 -mt-12 grid flex-1 items-end gap-6 sm:-mt-20 lg:-mt-32 lg:grid-cols-12 lg:gap-6 xl:-mt-36">
          {/* Left Column: Clean Editorial Role & Interactive Keyword Previews */}
          <div
            className="hero-soft-rise order-2 flex h-full flex-col justify-center pb-6 text-center lg:order-1 lg:col-span-4 lg:pt-20 lg:pb-16 lg:text-left"
            style={{ animationDelay: '180ms' }}
          >
            <div className="space-y-1.5">
              <p className="font-display text-2xl leading-tight font-bold tracking-tight text-[var(--text-primary)] sm:text-[1.65rem]">
                Full-Stack Developer
              </p>

              <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm font-normal text-[var(--text-secondary)] lg:justify-start">
                {focusItems.map((item, idx) => {
                  const isActive = activeKeyword === item.key;
                  return (
                    <span key={item.key} className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onPointerEnter={(e) => handleKeywordEnter(item, e)}
                        onPointerMove={handleKeywordMove}
                        onPointerLeave={handleKeywordLeave}
                        onFocus={(e) => handleKeywordFocus(item, e)}
                        onBlur={handleKeywordLeave}
                        onClick={() => onOpenProject?.(item.projectId)}
                        className={`cursor-pointer underline decoration-dotted underline-offset-4 transition-colors duration-150 focus:outline-none focus-visible:text-[var(--text-primary)] ${
                          isActive
                            ? 'text-[var(--text-primary)] decoration-[var(--text-primary)]'
                            : 'decoration-[var(--text-secondary)]/40 hover:text-[var(--text-primary)] hover:decoration-[var(--text-primary)]/80'
                        }`}
                      >
                        {item.label}
                      </button>
                      {idx < focusItems.length - 1 && (
                        <span aria-hidden="true" className="text-[var(--text-secondary)]/60">
                          ·
                        </span>
                      )}
                    </span>
                  );
                })}
              </p>

              <p className="pt-1 text-xs font-medium text-blue-500">
                Open for projects &amp; roles
              </p>
            </div>
          </div>

          {/* Center Column: High-Rising Portrait with Clean Hover-Revealed Notes */}
          <div
            className="hero-soft-rise relative order-1 flex justify-center self-end lg:order-2 lg:col-span-4"
            style={{ animationDelay: '130ms' }}
          >
            <div
              onPointerEnter={handlePortraitEnter}
              onPointerMove={handlePortraitMove}
              onPointerLeave={handlePortraitLeave}
              className="relative flex justify-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-8 h-64 w-64 rounded-full bg-[var(--bg-primary)]/50 blur-2xl"
              />
              {/* Subtle ambient halo */}
              <div
                ref={haloRef}
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-0 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl transition-opacity duration-300 dark:bg-blue-500/20 ${
                  portraitHovered ? 'opacity-100' : 'opacity-70'
                }`}
              />

              {/* Clean, minimal non-redundant callout pills on portrait hover (Desktop) */}
              <div
                ref={calloutsLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
              >
                {PORTRAIT_CALLOUTS.map((callout) => (
                  <span
                    key={callout.id}
                    style={{
                      transitionDelay: portraitHovered ? `${callout.delayMs}ms` : '0ms',
                    }}
                    className={`font-mono-code absolute ${callout.position} rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-[var(--text-primary)] shadow-md shadow-black/15 backdrop-blur-md transition-[transform,opacity] duration-300 ease-snappy ${
                      portraitHovered
                        ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
                        : `${callout.hiddenShift} scale-95 opacity-0`
                    }`}
                  >
                    {callout.label}
                  </span>
                ))}
              </div>

              {!imgError ? (
                <img
                  src={profile.cutoutPath || profile.avatarPath}
                  alt={profile.name}
                  fetchPriority="high"
                  decoding="sync"
                  draggable={false}
                  onError={() => setImgError(true)}
                  className={`relative z-10 block h-80 w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_42px_rgba(0,0,0,0.38)] transition-transform duration-300 ease-snappy sm:h-[26rem] lg:h-[30rem] xl:h-[33rem] ${
                    portraitHovered ? 'scale-[1.012]' : 'scale-100'
                  }`}
                />
              ) : (
                <div className="font-display flex h-80 w-64 items-center justify-center rounded-t-3xl border border-b-0 border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-3xl font-bold text-blue-500">
                  WL
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Solution-First Pitch + Aligned Side-by-Side Buttons + Location */}
          <div
            className="hero-soft-rise order-3 flex h-full flex-col justify-end gap-6 pb-8 text-center lg:col-span-4 lg:justify-between lg:pt-20 lg:text-left"
            style={{ animationDelay: '220ms' }}
          >
            <div className="lg:my-auto lg:pb-10">
              <p className="mx-auto max-w-sm text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px] lg:mx-0">
                I’m{' '}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {profile.shortName}
                </strong>
                . I start with the real problem before writing a line of code, turning messy
                workflows and ideas into fast, reliable software and custom websites.
              </p>

              {/* Action buttons aligned side-by-side */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:flex-nowrap lg:justify-start">
                <a
                  href="#projects"
                  draggable={false}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-white transition-[transform,background-color,box-shadow] duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-600/20"
                >
                  <span>View Case Studies</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.resumePath}
                  target="_blank"
                  rel="noreferrer"
                  draggable={false}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-[var(--text-primary)] transition-[transform,border-color,background-color] duration-150 ease-snappy hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
                >
                  <FileDown className="h-3.5 w-3.5 text-blue-500" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-secondary)] lg:justify-end">
              <MapPin className="h-3.5 w-3.5 text-blue-500" />
              <span>Cagayan de Oro, Philippines</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
