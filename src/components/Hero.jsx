import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, FileDown, MapPin } from 'lucide-react';
import ParticleRingBackground from './ParticleRingBackground';

const HeroLiquidWarp = lazy(() => import('./HeroLiquidWarp'));

export default function Hero({ profile }) {
  const [imgError, setImgError] = useState(false);
  const [enableWarp, setEnableWarp] = useState(false);
  const sectionRef = useRef(null);
  const heroVisualRef = useRef(null);

  useEffect(() => {
    if (enableWarp) return undefined;
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setEnableWarp(true), { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setEnableWarp(true), 800);
    return () => window.clearTimeout(timer);
  }, [enableWarp]);

  return (
    <section
      id="top"
      ref={sectionRef}
      onDragStart={(e) => e.preventDefault()}
      onPointerEnter={() => !enableWarp && setEnableWarp(true)}
      onPointerDown={() => !enableWarp && setEnableWarp(true)}
      className="relative flex min-h-[calc(100dvh-65px)] cursor-grab flex-col justify-end overflow-hidden border-b border-[var(--border-subtle)] select-none touch-pan-y active:cursor-grabbing"
    >
      {/* Subtle AI Studio ambient glow + Random Small Coding Symbol Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/15"
      />
      <ParticleRingBackground variant="codeMorph" intensity={0.9} />

      {/* Elastic WebGL Liquify Overlay deferred until idle/hover to keep initial paint fast */}
      {enableWarp && (
        <Suspense fallback={null}>
          <HeroLiquidWarp sectionRef={sectionRef} contentRef={heroVisualRef} />
        </Suspense>
      )}

      <div
        ref={heroVisualRef}
        className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pt-6 sm:px-6 sm:pt-10"
      >
        {/* Background Giant Display Tagline with Soft Bottom Fade (yanzcruz.com overlap style) */}
        <div
          aria-label={profile.tagline}
          className="pointer-events-none relative z-10 text-center select-none"
        >
          <h1 className="font-display bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-primary)]/60 to-transparent bg-clip-text text-[clamp(2.1rem,6.9vw,5.75rem)] leading-[0.94] font-extrabold tracking-[-0.035em] text-transparent uppercase">
            <span className="block">Developing Solutions,</span>
            <span className="block">Not Just Software!</span>
          </h1>
          {/* Subtle atmospheric blur glow along the overlap zone */}
          <div
            aria-hidden="true"
            className="mx-auto -mt-10 h-16 max-w-3xl bg-gradient-to-b from-transparent via-[var(--bg-primary)]/45 to-[var(--bg-primary)]/85 blur-xl"
          />
        </div>

        {/* 3-Column Foreground Band: Portrait rises high to overlap in front of the faded tagline */}
        <div className="relative z-20 -mt-12 grid flex-1 items-end gap-6 sm:-mt-20 lg:-mt-32 lg:grid-cols-12 lg:gap-6 xl:-mt-36">
          {/* Left Column: Role, OJT Availability & Year */}
          <div className="order-2 flex h-full flex-col justify-end gap-6 pb-6 text-center lg:order-1 lg:col-span-4 lg:justify-between lg:pt-20 lg:pb-8 lg:text-left">
            <div className="space-y-1.5 lg:my-auto lg:pb-10">
              <div className="flex items-center justify-center gap-2 lg:justify-start">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span
                    data-liquid-dot="true"
                    className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"
                  />
                </span>
                <span
                  data-liquid-text="true"
                  className="font-mono-code text-[11px] font-semibold tracking-[0.14em] text-[var(--text-secondary)] uppercase"
                >
                  Open for OJT &amp; Freelance
                </span>
              </div>

              <p
                data-liquid-text="true"
                className="font-display text-base font-extrabold tracking-wide text-blue-500 uppercase"
              >
                Full-Stack Developer
              </p>
              <p
                data-liquid-text="true"
                className="font-mono-code text-xs font-medium text-[var(--text-secondary)] uppercase"
              >
                486 Hours · Available 2026
              </p>
            </div>

            <p
              data-liquid-text="true"
              className="font-mono-code hidden text-xs text-[var(--text-secondary)] lg:block"
            >
              @2026
            </p>
          </div>

          {/* Center Column: High-Rising Portrait Overlapping Giant Tagline */}
          <div className="relative order-1 flex justify-center self-end lg:order-2 lg:col-span-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-8 h-64 w-64 rounded-full bg-[var(--bg-primary)]/50 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl dark:bg-blue-500/20"
            />
            {!imgError ? (
              <img
                src={profile.cutoutPath || profile.avatarPath}
                alt={profile.name}
                data-liquid-portrait="true"
                fetchPriority="high"
                decoding="sync"
                draggable={false}
                onError={() => setImgError(true)}
                className="relative z-10 block h-80 w-auto max-w-none object-contain object-bottom drop-shadow-[0_20px_42px_rgba(0,0,0,0.38)] sm:h-[26rem] lg:h-[30rem] xl:h-[33rem]"
              />
            ) : (
              <div className="flex h-80 w-64 items-center justify-center rounded-t-3xl border border-b-0 border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-display text-3xl font-bold text-blue-500">
                WL
              </div>
            )}
          </div>

          {/* Right Column: Solution-First Marketing Pitch + Aligned Side-by-Side Buttons + Location */}
          <div className="order-3 flex h-full flex-col justify-end gap-6 pb-8 text-center lg:col-span-4 lg:justify-between lg:pt-20 lg:text-left">
            <div className="lg:my-auto lg:pb-10">
              <p
                data-liquid-text="true"
                className="mx-auto max-w-sm text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px] lg:mx-0"
              >
                <strong className="font-semibold text-[var(--text-primary)]">
                  {profile.name}
                </strong>{' '}
                studies user needs and failure points before writing code, turning messy operational
                bottlenecks into reliable, full-stack software built for real-world edge cases.
              </p>

              {/* Original Action Buttons — aligned cleanly side-by-side */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:flex-nowrap lg:justify-start">
                <a
                  href="#projects"
                  data-liquid-btn="true"
                  draggable={false}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-white transition-all duration-150 ease-snappy hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-600/20"
                >
                  <span data-liquid-text="true">View Case Studies</span>
                  <ArrowRight data-liquid-icon="arrow-right" className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.resumePath}
                  target="_blank"
                  rel="noreferrer"
                  data-liquid-btn="true"
                  draggable={false}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
                >
                  <FileDown data-liquid-icon="file-down" className="h-3.5 w-3.5 text-blue-500" />
                  <span data-liquid-text="true">Download Resume</span>
                </a>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-secondary)] lg:justify-end">
              <MapPin data-liquid-icon="map-pin" className="h-3.5 w-3.5 text-blue-500" />
              <span data-liquid-text="true">Cagayan de Oro, PH</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
