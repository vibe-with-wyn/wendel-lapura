import { useEffect, useRef } from 'react';
import { useAudienceMode } from '../context/AudienceModeContext';

// Modeled directly on antigravity.google's AntigravityFooter liftoff physics:
// Trailing letters progressively lose gravity as the footer enters full view,
// with damped scroll-follow, fast-jump liftoff easing, and zero-G idle bobbing.
const LIFT_TARGETS = [
  { key: 'u', yEm: -0.08, rot: -1.5, xEm: 0, at: 0.0 },
  { key: 'r', yEm: -0.2, rot: -3.2, xEm: 0, at: 0.08 },
  { key: 'a', yEm: -0.42, rot: 3.4, xEm: -0.015, at: 0.16 },
];

const sineOut = (t) => Math.sin((t * Math.PI) / 2);
const sineInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function Footer({
  profile,
  contact,
  onOpenJourney,
  onOpenProject,
  onSectionClick,
}) {
  const { isSimple } = useAudienceMode();
  const handleHash = (e, hash) => {
    if (onSectionClick) {
      e.preventDefault();
      onSectionClick(hash);
    }
  };
  const footerRef = useRef(null);
  const liftRefs = useRef({});

  // Split "Wendel Lapura" -> grounded "Wendel Lap" + levitating ["u", "r", "a"]
  const wordmark = profile.shortName || 'Wendel Lapura';
  const groundedChars = wordmark.slice(0, -3).split('');
  const liftedChars = wordmark.slice(-3).split('');

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const applyProgress = (progress) => {
      LIFT_TARGETS.forEach(({ key, yEm, rot, xEm, at }) => {
        const el = liftRefs.current[key];
        if (!el) return;
        const localT = clamp((progress - at) / (1 - at), 0, 1);
        const eased = sineOut(localT);
        const y = (yEm * eased).toFixed(4);
        const x = (xEm * eased).toFixed(4);
        const r = (rot * eased).toFixed(2);
        el.style.transform = `translate3d(${x}em, ${y}em, 0) rotate(${r}deg)`;
      });
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      applyProgress(1);
      return;
    }

    let targetS = 0;
    let currentC = 0;
    let prevS = 0;
    let rafId = null;
    let isVisible = false;

    // Fast-jump liftoff state (matches antigravity.google pauseMs=300, liftMs=1400)
    let liftStart = 0;
    let liftEnd = 0;
    let liftFrom = 0;

    const computeScrollTarget = () => {
      const rect = footerEl.getBoundingClientRect();
      const distanceRemaining = Math.max(0, rect.bottom - window.innerHeight);
      const range = Math.max(140, rect.height * 0.55);
      return clamp(1 - distanceRemaining / range, 0, 1);
    };

    const tick = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      if (now < liftStart) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (now < liftEnd) {
        const t = clamp((now - liftStart) / 1400, 0, 1);
        currentC = liftFrom + (targetS - liftFrom) * sineInOut(t);
        applyProgress(currentC);
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Smooth damped follow (followRate = 0.08)
      currentC += (targetS - currentC) * 0.08;
      if (Math.abs(targetS - currentC) < 0.001) {
        currentC = targetS;
        applyProgress(currentC);
        rafId = null;
        return;
      }

      applyProgress(currentC);
      rafId = requestAnimationFrame(tick);
    };

    const startTicker = () => {
      if (rafId === null && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScrollOrResize = () => {
      const nextS = computeScrollTarget();
      const now = performance.now();

      // If visitor jumped straight down (e.g. clicked Contact/Let's talk), do a staged 1.4s liftoff
      if (nextS - prevS > 0.45 && nextS > currentC + 0.08) {
        liftStart = now + 260;
        liftEnd = liftStart + 1400;
        liftFrom = currentC;
      }
      prevS = nextS;
      targetS = nextS;
      startTicker();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          onScrollOrResize();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(footerEl);

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] pt-14 pb-10 sm:pt-20 sm:pb-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Directory Row (Google AI Studio / Antigravity Layout) */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left CTA Pill */}
          <div className="lg:col-span-4">
            <p className="font-display mb-4 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {profile.tagline}
            </p>
            <a
              href="#contact"
              onClick={(e) => handleHash(e, '#contact')}
              className="inline-flex items-center justify-center rounded-full bg-[var(--text-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--bg-primary)] transition-opacity duration-150 hover:opacity-85 sm:text-sm"
            >
              Book a call or get in touch
            </a>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              {isSimple
                ? 'Available for custom websites, business systems, and online tools.'
                : 'Available for custom websites, web apps, and developer roles.'}
            </p>
          </div>

          {/* Right Multi-Column Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div className="space-y-3 text-sm">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Navigation
              </p>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                {[
                  { label: 'Projects', hash: '#projects' },
                  { label: 'Experience', hash: '#experience' },
                  { label: 'About', hash: '#about' },
                  { label: isSimple ? 'Services' : 'Tech Stack', hash: '#stack' },
                  { label: 'Awards', hash: '#awards' },
                ].map((link) => (
                  <li key={link.hash}>
                    <a
                      href={link.hash}
                      onClick={(e) => handleHash(e, link.hash)}
                      className="transition-colors hover:text-[var(--text-primary)]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Highlights
              </p>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <a
                    href="/projects/swinefattening-dss"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      onOpenProject?.('swinefattening-dss');
                    }}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {isSimple ? 'SwineFattening Farm App' : 'SwineFattening DSS'}
                  </a>
                </li>
                <li>
                  <a
                    href="/projects/haraya"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      onOpenProject?.('haraya');
                    }}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {isSimple ? 'Haraya Safety App' : 'Haraya Safety PWA'}
                  </a>
                </li>
                <li>
                  <a
                    href="/projects/hrld-vicada-portfolio"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      onOpenProject?.('hrld-vicada-portfolio');
                    }}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {isSimple ? 'HRLD VICADA Artist Site' : 'HRLD VICADA (3D)'}
                  </a>
                </li>
                <li>
                  <a
                    href="/projects/kerls-music-portfolio"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      onOpenProject?.('kerls-music-portfolio');
                    }}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {isSimple ? 'Kerls Artist Site' : 'Kerls Portfolio'}
                  </a>
                </li>
                <li>
                  <a
                    href="/journey"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenJourney?.();
                    }}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {isSimple ? 'My Story' : 'Developer Journey'}
                  </a>
                </li>
                {!isSimple && (
                  <li>
                    <a
                      href={contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-[var(--text-primary)]"
                    >
                      GitHub Activity
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Connect
              </p>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    LinkedIn
                  </a>
                </li>
                {!isSimple && (
                  <li>
                    <a
                      href={contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-[var(--text-primary)]"
                    >
                      GitHub
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={contact.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Facebook
                  </a>
                </li>
                <li>
                  <a
                    href={contact.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Email
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Quick Actions
              </p>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <a
                    href={profile.resumePath}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Resume (PDF)
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition-colors hover:text-[var(--text-primary)]">
                    Book a 15-min Call
                  </a>
                </li>
                <li>
                  <a href="#contact" className="transition-colors hover:text-[var(--text-primary)]">
                    Send an Inquiry
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Antigravity-Animated Brand Lockup: </> Wendel Lapura */}
        <div
          aria-label={wordmark}
          className="mt-24 flex items-center justify-center gap-3 pt-6 select-none sm:mt-32 sm:gap-6 sm:pt-10"
        >
          {/* Zero-G bobbing </> mark */}
          <span className="ag-bob-icon inline-flex shrink-0 transition-transform duration-300 ease-snappy hover:-translate-y-2 hover:rotate-[-4deg]">
            <svg
              viewBox="0 0 64 64"
              aria-hidden="true"
              className="h-[clamp(2.5rem,7.8vw,6.4rem)] w-[clamp(2.5rem,7.8vw,6.4rem)]"
            >
              <defs>
                <linearGradient id="footerCodeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="45%" stopColor="#3b82f6" />
                  <stop offset="78%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
              </defs>
              <path
                d="M22 18L8 32L22 46"
                fill="none"
                stroke="url(#footerCodeGrad)"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M42 18L56 32L42 46"
                fill="none"
                stroke="url(#footerCodeGrad)"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36 12L28 52"
                fill="none"
                stroke="url(#footerCodeGrad)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          {/* Wordmark with grounded prefix + progressive antigravity liftoff on trailing letters */}
          <span
            aria-hidden="true"
            className="font-display inline-flex items-baseline text-[clamp(2.2rem,7.8vw,6.5rem)] leading-none font-semibold tracking-[-0.03em] whitespace-nowrap text-[var(--text-primary)]"
          >
            {groundedChars.map((ch, idx) =>
              ch === ' ' ? (
                <span key={`g-${idx}`} className="inline-block w-[0.26em]" />
              ) : (
                <span
                  key={`g-${idx}`}
                  className="inline-block transition-transform duration-300 ease-snappy hover:-translate-y-[0.08em]"
                >
                  {ch}
                </span>
              )
            )}

            {liftedChars.map((ch, idx) => {
              const targetKey = LIFT_TARGETS[idx]?.key || `l-${idx}`;
              return (
                <span
                  key={targetKey}
                  ref={(el) => {
                    liftRefs.current[targetKey] = el;
                  }}
                  style={{ transformOrigin: '50% 100%', willChange: 'transform' }}
                  className="inline-block"
                >
                  <span
                    className={`ag-bob-${idx} inline-block transition-transform duration-300 ease-snappy hover:-translate-y-[0.08em]`}
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
        </div>

        {/* Subtle Bottom Copyright Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-subtle)]/70 pt-6 text-xs text-[var(--text-secondary)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <p className="font-mono-code">Cagayan de Oro City, Philippines</p>
        </div>
      </div>
    </footer>
  );
}
