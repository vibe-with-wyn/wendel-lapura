import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Accessible custom listbox dropdown replacing native browser <select> menus.
 * Supports mouse, touch, click-outside dismissal, viewport-edge flipping, and
 * full keyboard navigation (ArrowUp/Down, Home/End, Enter/Space, Escape).
 */
export default function ModernSelect({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
}) {
  const generatedId = useId();
  const triggerId = id || `select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.indexOf(value))
  );

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const idx = options.indexOf(value);
    if (idx !== -1) setActiveIndex(idx);
  }, [value, options]);

  useEffect(() => {
    if (!open) return undefined;

    const updatePlacement = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 230 && spaceAbove > spaceBelow);
    };

    updatePlacement();

    const handlePointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => updatePlacement();

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize);
    };
  }, [open]);

  const selectOption = (opt) => {
    onChange(opt);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled || options.length === 0) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const currentIdx = Math.max(0, options.indexOf(value));
        setActiveIndex(currentIdx);
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = options[activeIndex];
      if (target !== undefined) selectOption(target);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open || !listRef.current) return;
    const item = listRef.current.children[activeIndex];
    if (item && typeof item.scrollIntoView === 'function') {
      item.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeIndex]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open ? `${listboxId}-opt-${activeIndex}` : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-all duration-150 ease-snappy focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/35 disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? 'border-blue-500 bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-2 ring-blue-500/20'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-blue-500/50'
        }`}
      >
        <span className={`truncate ${value ? '' : 'text-[var(--text-secondary)]'}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
            open ? 'rotate-180 text-blue-500' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={`absolute left-0 z-50 max-h-60 w-full min-w-[200px] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl shadow-black/25 ring-1 ring-black/5 dark:ring-white/5 ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {options.map((opt, idx) => {
            const selected = opt === value;
            const highlighted = idx === activeIndex;
            return (
              <li
                key={opt}
                id={`${listboxId}-opt-${idx}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectOption(opt)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors duration-100 ${
                  selected
                    ? 'bg-blue-600/12 font-semibold text-blue-500 dark:bg-blue-500/15 dark:text-blue-400'
                    : highlighted
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                }`}
              >
                <span className="leading-snug">{opt}</span>
                {selected && <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-blue-500" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
