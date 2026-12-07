import { useState } from 'react';
import { ArrowRight, FileDown, MapPin } from 'lucide-react';
import ParticleRingBackground from './ParticleRingBackground';

export default function Hero({ profile }) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      {/* Subtle AI Studio ambient glow + 3D Particle Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/15"
      />
      <ParticleRingBackground variant="codeMorph" intensity={1} />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          {/* Clean, Elegant Profile Identity */}
          <div className="mb-8 inline-flex items-center gap-4 text-left">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm ring-2 ring-[var(--border-subtle)]/60 ring-offset-2 ring-offset-[var(--bg-primary)] sm:h-16 sm:w-16">
              {!imgError ? (
                <img
                  src={profile.avatarPath}
                  alt={profile.name}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-[50%_45%]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-base font-bold text-blue-500">
                  WL
                </div>
              )}
            </div>
            <div className="space-y-0.5">
              <p className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
                {profile.name}
              </p>
              <p className="text-xs font-medium leading-snug text-slate-600 sm:text-sm dark:text-slate-300/90">
                4th-Year BS Information Technology Student{' '}
                <span className="mx-1 text-blue-500/80">·</span> USTP Balubal Campus
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            {profile.headlinePrefix}{' '}
            <span className="ai-gradient-text">{profile.headlineHighlight}</span>{' '}
            {profile.headlineSuffix}
            <span
              aria-hidden="true"
              className="animate-cursor-blink ml-1 inline-block h-9 w-[3px] translate-y-1 bg-blue-500 align-baseline sm:h-12"
            />
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {profile.summary}
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
            <MapPin className="h-3.5 w-3.5 text-blue-500" />
            <span>{profile.location}</span>
          </div>

          {/* Centered Pill CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-150 ease-snappy hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-600/20"
            >
              <span>View Case Studies</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={profile.resumePath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
            >
              <FileDown className="h-4 w-4 text-blue-500" />
              <span>Download Resume (PDF)</span>
            </a>
          </div>
        </div>

        {/* Proof Counters */}
        <div className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4">
          {profile.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 text-center transition-colors duration-200 ease-google hover:border-blue-500/40"
            >
              <p className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
