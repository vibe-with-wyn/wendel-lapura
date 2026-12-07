import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  AlertCircle,
  Cpu,
  Wrench,
  Lightbulb,
  Play,
  Video,
  Globe,
  X,
} from 'lucide-react';
import TechIcon from './TechIcon';

export default function ProjectDetailPage({
  project,
  nextProject,
  onBackToProjects,
  onSelectProject,
  onContactClick,
}) {
  const [previewMode, setPreviewMode] = useState(null); // null | 'live' | 'video'
  const previewRef = useRef(null);

  useEffect(() => {
    setPreviewMode(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [project.id]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Back to all projects */}
      <div>
        <a
          href="/#projects"
          onClick={(e) => {
            e.preventDefault();
            onBackToProjects();
          }}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-all duration-150 ease-snappy hover:border-blue-500/50 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>All projects</span>
        </a>
      </div>

      {/* Project Hero Header */}
      <header className="mt-8 border-b border-[var(--border-subtle)] pb-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-500">
            {project.badge}
          </span>
          <span className="font-mono-code text-xs text-[var(--text-secondary)]">
            {project.category} · {project.period}
          </span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.1]">
          {project.title}
        </h1>

        <p className="mt-3 text-sm font-medium text-blue-500">
          {project.role} <span className="text-[var(--text-secondary)]">· {project.context}</span>
        </p>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          {project.shortDesc}
        </p>

        {/* Action Links & Quick Stack Metadata */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 ease-snappy hover:bg-blue-500"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Visit live site</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPreviewMode('live');
                  previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-150 ease-snappy ${
                  previewMode === 'live'
                    ? 'bg-blue-700 text-white ring-2 ring-blue-400/50'
                    : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Visit live site</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}

            {project.videoUrl ? (
              <a
                href={project.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50"
              >
                <Play className="h-3.5 w-3.5 fill-current text-blue-500" />
                <span>Watch video demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPreviewMode('video');
                  previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold transition-all duration-150 ease-snappy ${
                  previewMode === 'video'
                    ? 'border-blue-500 bg-blue-500/10 text-blue-500'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-blue-500/50'
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current text-blue-500" />
                <span>Watch video demo</span>
              </button>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-150 ease-snappy hover:border-blue-500/50"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span>View on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="text-xs text-[var(--text-secondary)]">
            <span className="font-mono-code mr-2 font-semibold uppercase text-[var(--text-primary)]">
              Stack
            </span>
            <span>{project.stack.join(' · ')}</span>
          </div>
        </div>
      </header>

      {/* Project Media / System Preview Frame */}
      <div
        ref={previewRef}
        className="mt-10 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        {/* Clean Preview Header Bar (no macOS/iOS traffic-light dots) */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
            <span className="font-mono-code truncate text-[11px] text-[var(--text-secondary)]">
              {previewMode === 'video'
                ? `${project.id} · Video Demo Player (Placeholder)`
                : previewMode === 'live'
                  ? `https://${project.id}.wendellapura.dev · Live Preview (Placeholder)`
                  : `${project.id} · ${project.demoNote}`}
            </span>
          </div>
          {previewMode ? (
            <button
              type="button"
              onClick={() => setPreviewMode(null)}
              aria-label="Close preview"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="font-mono-code shrink-0 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
              System Preview
            </span>
          )}
        </div>

        {previewMode === 'live' ? (
          <div className="animate-fade-up relative flex aspect-video w-full flex-col items-center justify-center bg-[var(--bg-surface)] px-6 py-12 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.14),transparent_65%)]"
            />
            <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-500 shadow-lg shadow-blue-500/10">
              <Globe className="h-7 w-7" />
            </span>
            <p className="font-mono-code relative mt-4 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              Live Site Placeholder
            </p>
            <h3 className="font-display relative mt-3 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              {project.title} — Live Deployment Coming Soon
            </h3>
            <p className="relative mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Once deployed on Render or Vercel, paste your URL into{' '}
              <code className="font-mono-code text-blue-500">liveUrl</code> inside{' '}
              <code className="font-mono-code text-blue-500">portfolioData.js</code> to launch the
              live app directly.
            </p>
          </div>
        ) : previewMode === 'video' ? (
          <div className="animate-fade-up relative flex aspect-video w-full flex-col items-center justify-center bg-slate-950 px-6 py-12 text-center text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.22),transparent_65%)]"
            />
            <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/40 bg-blue-600/20 text-blue-400 shadow-lg shadow-blue-600/20">
              <Video className="h-7 w-7" />
            </span>
            <p className="font-mono-code relative mt-4 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Video Demo Placeholder
            </p>
            <h3 className="font-display relative mt-3 text-lg font-bold sm:text-xl">
              {project.title} — Walkthrough Coming Soon
            </h3>
            <p className="relative mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
              Paste your YouTube, Google Drive, or Loom link into{' '}
              <code className="font-mono-code text-blue-300">videoUrl</code> inside{' '}
              <code className="font-mono-code text-blue-300">portfolioData.js</code> when your
              recording is ready.
            </p>
          </div>
        ) : project.previewImage ? (
          <img
            src={project.previewImage}
            alt={`${project.title} preview`}
            decoding="async"
            className="aspect-[16/9] w-full object-cover"
          />
        ) : (
          <div className="relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
                <Layers className="h-6 w-6" />
              </span>
              <p className="font-mono-code mt-4 text-xs font-semibold uppercase tracking-wider text-blue-500">
                System Architecture &amp; Stack
              </p>
              <h2 className="font-display mt-2 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {project.title}
              </h2>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {project.stack.map((tool) => (
                  <span
                    key={tool}
                    className="font-mono-code inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <TechIcon name={tool} />
                    <span>{tool}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Case Study 2x2 Engineering Deep-Dive */}
      <section aria-label="Case study details" className="mt-12 space-y-6">
        <div>
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
            The Case Study
          </span>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Problem, architecture, what broke &amp; v2 improvements.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <AlertCircle className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                The Real Problem
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.problem}
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Cpu className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Why This Approach
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.approach}
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Wrench className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                What Broke (&amp; How We Fixed It)
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.whatBroke}
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Lightbulb className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                What I’d Do Differently
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {project.whatIdDoDifferently}
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Dual Navigation Cards: Next Project + Have Something Similar? (modeled on Daniel's site) */}
      <nav
        aria-label="Project footer navigation"
        className="mt-12 grid gap-5 border-t border-[var(--border-subtle)] pt-10 sm:grid-cols-2"
      >
        {nextProject && (
          <a
            href={`/projects/${nextProject.id}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectProject(nextProject.id);
            }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80"
          >
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Next project
            </span>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="font-display text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-blue-500 sm:text-xl">
                {nextProject.title}
              </span>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </a>
        )}

        <a
          href="/#contact"
          onClick={(e) => {
            e.preventDefault();
            onContactClick();
          }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 ease-snappy hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:border-blue-400/80"
        >
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Have something similar?
          </span>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="font-display text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-blue-500 sm:text-xl">
              Let’s talk
            </span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </a>
      </nav>
    </div>
  );
}
