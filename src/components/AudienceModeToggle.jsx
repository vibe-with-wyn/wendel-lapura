import { useAudienceMode } from '../context/AudienceModeContext';

export default function AudienceModeToggle({
  variant = 'header', // 'header' | 'mobile-bar' | 'journey'
  className = '',
}) {
  const { isSimple, setMode } = useAudienceMode();

  const isJourney = variant === 'journey';
  const isCompact = variant === 'mobile-bar';

  const containerClass = isJourney
    ? 'inline-flex items-center rounded-full border border-[var(--j-line)] bg-[var(--j-paper-2)] p-0.5'
    : 'inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5';

  const buttonBase = isCompact
    ? 'min-h-[28px] rounded-full px-3 py-1 text-[11px] font-semibold tracking-[-0.01em] transition-colors duration-150 ease-snappy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
    : 'min-h-[30px] rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[-0.01em] transition-colors duration-150 ease-snappy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

  const activeClass = 'bg-blue-600 text-white shadow-xs';
  const inactiveClass = isJourney
    ? 'text-[var(--j-ink-2)] hover:text-[var(--j-ink)]'
    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]';

  return (
    <div
      role="group"
      aria-label="Reading mode"
      className={`${containerClass} ${className}`.trim()}
    >
      <button
        type="button"
        aria-pressed={!isSimple}
        onClick={() => setMode('technical')}
        className={`${buttonBase} ${!isSimple ? activeClass : inactiveClass}`}
      >
        Technical
      </button>
      <button
        type="button"
        aria-pressed={isSimple}
        onClick={() => setMode('simple')}
        className={`${buttonBase} ${isSimple ? activeClass : inactiveClass}`}
      >
        Simple
      </button>
    </div>
  );
}
