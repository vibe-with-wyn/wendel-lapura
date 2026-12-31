import { RefreshCw, X } from 'lucide-react';

export default function PwaUpdateBanner({ onRefresh, onDismiss }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-up fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[70] mx-auto max-w-sm rounded-2xl border border-blue-500/50 bg-[var(--bg-elevated)]/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-md sm:inset-x-auto sm:top-auto sm:bottom-5 sm:left-5 sm:mx-0 sm:w-[calc(100vw-2.5rem)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xs font-bold text-[var(--text-primary)]">
              Fresh build ready
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              A new update just deployed. Refresh to load the latest version.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Refresh now</span>
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                Later
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss update notification"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
