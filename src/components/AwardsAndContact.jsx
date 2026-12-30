import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GraduationCap,
  Maximize2,
  Play,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import ContactSection from './ContactSection';
import { updateCardSpotlight } from '../utils/cardSpotlight';
import { useAudienceMode } from '../context/AudienceModeContext';
import { SIMPLE_CREDENTIALS, SIMPLE_EDUCATION } from '../data/simplePortfolioData';

const INITIAL_VISIBLE_AWARDS = 4;

function getCredentialIcon(kind) {
  if (kind === 'award') return Trophy;
  if (kind === 'training') return ShieldCheck;
  return Award;
}

function getSlides(cred) {
  if (cred.gallery?.length) return cred.gallery;
  if (cred.image) {
    return [{ src: cred.image, label: 'Certificate', caption: cred.title }];
  }
  return [{ src: null, label: cred.badge || 'Recognition', caption: cred.detail }];
}

function CredentialCard({ cred, onInspect }) {
  const slides = useMemo(() => getSlides(cred), [cred]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isMediaHovered, setIsMediaHovered] = useState(false);
  const [manualTick, setManualTick] = useState(0);
  const activeSlide = slides[slideIdx] || slides[0];
  const hasMultiple = slides.length > 1;
  const Icon = getCredentialIcon(cred.kind);

  // Auto-advance through certificate/event slides while hovering the visual stage
  useEffect(() => {
    if (!isMediaHovered || !hasMultiple) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const nextSlide = slides[(slideIdx + 1) % slides.length];
    const nextImgSrc = nextSlide?.type === 'video' ? nextSlide.poster : nextSlide?.src;
    if (nextImgSrc) {
      const pre = new Image();
      pre.src = nextImgSrc;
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
  }, [isMediaHovered, hasMultiple, slides, manualTick]);

  // Preload upcoming slide as index changes while hovered
  useEffect(() => {
    if (!isMediaHovered || !hasMultiple) return;
    const nextSlide = slides[(slideIdx + 1) % slides.length];
    const nextImgSrc = nextSlide?.type === 'video' ? nextSlide.poster : nextSlide?.src;
    if (nextImgSrc) {
      const pre = new Image();
      pre.src = nextImgSrc;
    }
  }, [slideIdx, isMediaHovered, hasMultiple, slides]);

  const stepSlide = (e, delta) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + delta + slides.length) % slides.length);
    setManualTick((t) => t + 1);
  };

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-200 ease-snappy hover:-translate-y-[1.5px] hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80">
      {/* Multi-Image Visual Stage (Certificates, Event Photos & Placeholders) */}
      <div
        onMouseEnter={() => {
          setManualTick(0);
          setIsMediaHovered(true);
        }}
        onMouseLeave={() => setIsMediaHovered(false)}
        className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        {activeSlide.src ? (
          activeSlide.type === 'video' ? (
            <button
              type="button"
              onClick={() => onInspect(cred, slideIdx)}
              aria-label={`Play ${cred.title}: ${activeSlide.label}`}
              className="relative block h-full w-full cursor-pointer bg-slate-950 text-left focus:outline-none"
            >
              {activeSlide.poster ? (
                <img
                  src={activeSlide.poster}
                  alt={`${cred.title}: ${activeSlide.label}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain object-center transition-opacity duration-200 group-hover:opacity-90"
                />
              ) : (
                <video
                  src={activeSlide.src}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain object-center"
                />
              )}
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/20 transition-colors duration-200 group-hover:bg-slate-950/35">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-600/95 text-white shadow-lg shadow-blue-600/40 ring-4 ring-white/20 transition-transform duration-200 group-hover:scale-105">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onInspect(cred, slideIdx)}
              aria-label={`Inspect ${cred.title}: ${activeSlide.label}`}
              className="block h-full w-full cursor-zoom-in bg-slate-100 text-left focus:outline-none dark:bg-[#0b101b]"
            >
              <img
                src={activeSlide.src}
                alt={`${cred.title}: ${activeSlide.label}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain object-center transition-opacity duration-200 group-hover:opacity-95"
              />
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => onInspect(cred, slideIdx)}
            aria-label={`View ${cred.title}: ${activeSlide.label}`}
            className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-6 text-center focus:outline-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.12),transparent_70%)]"
            />
            <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/25 bg-blue-500/10 text-blue-500">
              {activeSlide.label?.toLowerCase().includes('photo') ? (
                <Camera className="h-6 w-6" />
              ) : (
                <Icon className="h-6 w-6" />
              )}
            </span>
            <p className="font-display relative mt-3 text-base font-extrabold tracking-tight text-[var(--text-primary)] sm:text-lg">
              {activeSlide.label}
            </p>
            <p className="font-mono-code relative mt-1 text-[11px] text-[var(--text-secondary)]">
              {cred.badge || cred.date} · Photo / Scan Slot
            </p>
          </button>
        )}

        {/* Active Media Tag */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/85 px-2.5 py-1 text-[10px] font-medium text-white">
          <span>{activeSlide.label}</span>
          {hasMultiple && (
            <span className="font-mono-code text-blue-300">
              {slideIdx + 1}/{slides.length}
            </span>
          )}
        </div>

        {/* Inspect / Play Pill (Bottom Right) */}
        <button
          type="button"
          onClick={() => onInspect(cred, slideIdx)}
          aria-label={
            activeSlide.type === 'video'
              ? `Play ${activeSlide.label}`
              : `Enlarge ${activeSlide.label}`
          }
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/85 px-2.5 py-1 text-[11px] font-medium text-white transition-colors duration-200 hover:bg-blue-600"
        >
          {activeSlide.type === 'video' ? (
            <Play className="h-3 w-3 fill-current" />
          ) : (
            <Maximize2 className="h-3 w-3" />
          )}
          <span>
            {activeSlide.type === 'video'
              ? 'Play Clip'
              : activeSlide.src
                ? 'Inspect'
                : 'Details'}
          </span>
        </button>

        {/* Per-Card Slide Controls when multiple images exist */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={(e) => stepSlide(e, -1)}
              aria-label="Previous award photo"
              className="absolute top-1/2 left-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-white transition-colors hover:bg-blue-600"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => stepSlide(e, 1)}
              aria-label="Next award photo"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-white transition-colors hover:bg-blue-600"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2 py-1">
              {slides.map((s, i) => (
                <button
                  key={`${s.label}-${i}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx(i);
                    setManualTick((t) => t + 1);
                  }}
                  aria-label={`View ${s.label}`}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === slideIdx ? 'w-4 bg-blue-400' : 'w-1.5 bg-white/45 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Details */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-code text-[11px] font-medium text-blue-500">
              {cred.date}
            </span>
            {cred.badge && (
              <span className="font-mono-code rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                {cred.badge}
              </span>
            )}
          </div>

          <h4 className="font-display mt-2.5 text-lg font-bold text-[var(--text-primary)]">
            {cred.title}
          </h4>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">{cred.issuer}</p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {cred.detail}
          </p>
        </div>

        {(cred.verifyId || cred.links?.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            {cred.verifyId && (
              <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                Certificate Verify ID:{' '}
                <span className="font-semibold text-blue-500">{cred.verifyId}</span>
              </p>
            )}

            {cred.links?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {cred.links.map((item) => (
                  <a
                    key={item.url}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500 transition-colors hover:bg-blue-600 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function AwardsAndContact({ education, credentials, contact, resumePath }) {
  const { isSimple } = useAudienceMode();
  const [showAllAwards, setShowAllAwards] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const activeEducation = isSimple ? SIMPLE_EDUCATION : education;
  const activeCredentials = useMemo(() => {
    if (!isSimple) return credentials;
    return credentials.map((cred, idx) => ({
      ...cred,
      ...(SIMPLE_CREDENTIALS[idx] || {}),
    }));
  }, [credentials, isSimple]);

  const hasMoreAwards = activeCredentials.length > INITIAL_VISIBLE_AWARDS;
  const visibleCredentials =
    hasMoreAwards && !showAllAwards
      ? activeCredentials.slice(0, INITIAL_VISIBLE_AWARDS)
      : activeCredentials;

  useEffect(() => {
    if (!lightbox) return undefined;
    const slides = getSlides(lightbox.cred);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % slides.length } : null
        );
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index - 1 + slides.length) % slides.length } : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const lightboxSlides = lightbox ? getSlides(lightbox.cred) : [];
  const activeSlide = lightbox ? lightboxSlides[lightbox.index] || lightboxSlides[0] : null;

  return (
    <>
      {/* Education, Awards & Visual Certifications (Option A Gallery Grid) */}
      <section
        id="awards"
        className="section-defer py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Honors, awards &amp; <span className="ai-gradient-text">certifications</span>.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isSimple
              ? 'Academic honors, startup training, and verified certificates.'
              : 'Academic standing, startup incubation, and verified credentials.'}
          </p>

          {/* Education Top Row: Balanced 2-Column Strip */}
          <div className="mt-10">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <GraduationCap className="h-5 w-5 text-blue-500" />
              Education
            </h3>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {activeEducation.map((edu) => (
                <div
                  key={edu.degree}
                  onPointerMove={(e) => updateCardSpotlight(e, { radius: 380 })}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-300 hover:border-blue-500/60 hover:shadow-xl hover:shadow-blue-500/10"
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
                  <div className="relative z-10 flex h-full flex-col justify-between gap-5">
                    <div>
                      <span className="font-mono-code text-xs font-medium text-blue-500">
                        {edu.period}
                      </span>
                      <h4 className="font-display mt-1.5 text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {edu.degree}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                        {edu.school}
                      </p>
                      <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {edu.summary}
                      </p>
                    </div>
                    {edu.highlight && (
                      <div className="border-t border-[var(--border-subtle)] pt-3.5">
                        <span className="font-mono-code text-xs font-medium text-blue-500">
                          {edu.highlight}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Awards & Certifications Card Grid */}
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                <Award className="h-5 w-5 text-blue-500" />
                Awards, Incubation &amp; Certifications
              </h3>
              <span className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                Use card arrows to view certificates, event photos &amp; clips
              </span>
            </div>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {visibleCredentials.map((cred) => (
                <CredentialCard
                  key={cred.title}
                  cred={cred}
                  onInspect={(selectedCred, index) =>
                    setLightbox({ cred: selectedCred, index })
                  }
                />
              ))}
            </div>

            {hasMoreAwards && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllAwards((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
                >
                  {showAllAwards ? (
                    <>
                      <span>Show fewer awards</span>
                      <ChevronUp className="h-4 w-4 text-blue-500" />
                    </>
                  ) : (
                    <>
                      <span>
                        View more awards ({activeCredentials.length - INITIAL_VISIBLE_AWARDS} more)
                      </span>
                      <ChevronDown className="h-4 w-4 text-blue-500" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Fullscreen Certificate & Event Gallery Lightbox */}
      {lightbox && activeSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.cred.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-mono-code truncate text-[11px] text-blue-500">
                  {activeSlide.label} · {lightbox.cred.date} · {lightbox.cred.issuer}
                </p>
                <p className="font-display truncate text-sm font-bold text-[var(--text-primary)] sm:text-base">
                  {lightbox.cred.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close certificate preview"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-blue-500 hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative bg-slate-950 p-3 sm:p-5">
              {activeSlide.src ? (
                activeSlide.type === 'video' ? (
                  <video
                    key={activeSlide.src}
                    src={activeSlide.src}
                    poster={activeSlide.poster}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    className="mx-auto max-h-[70vh] w-full rounded-xl bg-black object-contain"
                  />
                ) : (
                  <img
                    src={activeSlide.src}
                    alt={`${lightbox.cred.title}: ${activeSlide.label}`}
                    className="mx-auto max-h-[70vh] w-auto rounded-xl object-contain"
                  />
                )
              ) : (
                <div className="mx-auto flex aspect-[16/9] max-h-[65vh] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/70 px-6 text-center">
                  <Camera className="h-10 w-10 text-blue-400" />
                  <p className="font-display mt-3 text-lg font-bold text-white">
                    {activeSlide.label}
                  </p>
                  <p className="mt-1.5 max-w-md text-xs text-slate-400 sm:text-sm">
                    {activeSlide.caption || lightbox.cred.detail}
                  </p>
                </div>
              )}

              {lightboxSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + lightboxSlides.length) %
                                lightboxSlides.length,
                            }
                          : null
                      )
                    }
                    aria-label="Previous image"
                    className="absolute top-1/2 left-5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-white backdrop-blur-md hover:bg-blue-600"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? { ...prev, index: (prev.index + 1) % lightboxSlides.length }
                          : null
                      )
                    }
                    aria-label="Next image"
                    className="absolute top-1/2 right-5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-white backdrop-blur-md hover:bg-blue-600"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(activeSlide.caption || lightbox.cred.links?.length > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-5 py-3 text-xs text-[var(--text-secondary)]">
                <span>{activeSlide.caption}</span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {lightbox.cred.links?.map((item) => (
                    <a
                      key={item.url}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500 transition-colors hover:bg-blue-600 hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                  {lightboxSlides.length > 1 && (
                    <span className="font-mono-code text-blue-500">
                      {lightbox.index + 1} / {lightboxSlides.length}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dual-Purpose Calendar Booking & Inquiry Section */}
      <ContactSection contact={contact} resumePath={resumePath} />
    </>
  );
}
