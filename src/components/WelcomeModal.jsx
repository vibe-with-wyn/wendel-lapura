import { useEffect, useState } from 'react';
import { X, Phone, FileDown } from 'lucide-react';

export default function WelcomeModal({ contact, resumePath }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={dismiss}
    >
      <div
        className="animate-fade-up relative w-full max-w-md overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-7 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="font-mono-code text-[11px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Open for OJT · 486 Hours
            </span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close popup"
              className="-mt-1 -mr-1 rounded-full p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h2
            id="welcome-modal-title"
            className="font-display mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            Hiring an OJT or Junior Dev?
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            4th-year BSIT honor student (GPA 1.08) at USTP – Balubal Campus building full-stack
            web apps &amp; PWAs with Java (Spring Boot), C# (.NET), React, and PostgreSQL.
          </p>

          {/* Highlighted Contact Box */}
          <a
            href={`tel:${contact.phone.replace(/\s+/g, '')}`}
            className="mt-6 block rounded-2xl border border-blue-500/60 bg-[var(--bg-primary)] p-4 transition-all duration-150 ease-snappy hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10"
          >
            <span className="font-mono-code flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              <Phone className="h-3 w-3" />
              Call Now
            </span>
            <p className="font-display mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {contact.phone}
            </p>
          </a>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <a
              href="#contact"
              onClick={dismiss}
              className="text-[var(--text-secondary)] underline underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              or send an inquiry / email instead
            </a>

            <a
              href={resumePath}
              target="_blank"
              rel="noreferrer"
              onClick={dismiss}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-500 hover:text-blue-400"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Resume PDF</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
