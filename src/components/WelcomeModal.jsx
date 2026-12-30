import { useEffect, useState } from 'react';
import { X, Phone, FileDown } from 'lucide-react';
import { useAudienceMode } from '../context/AudienceModeContext';

let welcomeHandled = false;

export default function WelcomeModal({ contact, resumePath, onGoToContact }) {
  const { isSimple, toggleMode } = useAudienceMode();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (welcomeHandled || window.location.hash) return undefined;
    const timer = setTimeout(() => {
      if (welcomeHandled || window.location.hash) return;
      welcomeHandled = true;
      setOpen(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    welcomeHandled = true;
    setOpen(false);
  };

  const handleGoToContact = (e) => {
    e.preventDefault();
    welcomeHandled = true;
    setOpen(false);
    if (onGoToContact) {
      onGoToContact();
      return;
    }
    window.history.replaceState(null, '', '#contact');
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
            <h2
              id="welcome-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              {isSimple
                ? 'Need a website, app, or custom system?'
                : 'Building something or hiring a developer?'}
            </h2>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close popup"
              className="-mt-1 -mr-1 shrink-0 rounded-full p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {isSimple
              ? 'I build custom websites, internal tools, and software shaped around how you actually work. Call me directly or send a quick message.'
              : 'I build web apps, backend systems, and custom websites for real use. If you have a project or a developer role in mind, reach out below.'}
          </p>

          {/* Highlighted Contact Box */}
          <a
            href={`tel:${contact.phone.replace(/\s+/g, '')}`}
            className="mt-6 block rounded-2xl border border-blue-500/60 bg-[var(--bg-primary)] p-4 transition-all duration-150 ease-snappy hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10"
          >
            <span className="font-mono-code flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-500">
              <Phone className="h-3 w-3" />
              Call Directly
            </span>
            <p className="font-display mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {contact.phone}
            </p>
          </a>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <a
              href="#contact"
              onClick={handleGoToContact}
              className="text-[var(--text-secondary)] underline underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              {isSimple ? 'or book a free 15-min call' : 'or book a call / send an inquiry'}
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

          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                toggleMode();
                dismiss();
              }}
              className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-blue-500"
            >
              {isSimple
                ? 'Want code & engineering details? Switch to Technical view'
                : 'Not into tech jargon? Switch to Simple view'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
