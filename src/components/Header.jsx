import { useState } from 'react';
import { Moon, Sun, Menu, X, FileDown, Code2, Phone } from 'lucide-react';
import { useAudienceMode } from '../context/AudienceModeContext';
import AudienceModeToggle from './AudienceModeToggle';

export default function Header({ dark, onToggleTheme, resumePath, onSectionClick }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSimple } = useAudienceMode();

  const navLinks = [
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'About', href: '#about' },
    { label: isSimple ? 'Services' : 'Stack', href: '#stack' },
    { label: 'Awards', href: '#awards' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleHashClick = (e, href) => {
    if (onSectionClick) {
      e.preventDefault();
      onSectionClick(href);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur-md transition-colors duration-200 ease-google">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#top"
          onClick={(e) => handleHashClick(e, '#top')}
          className="font-display flex shrink-0 items-center gap-2.5 text-base font-semibold tracking-tight text-[var(--text-primary)]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-blue-500">
            <Code2 className="h-4 w-4" />
          </span>
          <span>Wendel Lapura</span>
        </a>

        <nav className="hidden items-center gap-4 lg:flex lg:gap-6" aria-label="Primary">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleHashClick(e, item.href)}
              className="text-sm font-medium whitespace-nowrap text-[var(--text-secondary)] transition-colors duration-150 ease-google hover:text-[var(--text-primary)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:flex">
            <AudienceModeToggle />
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-all duration-150 ease-snappy hover:border-blue-500/50 hover:text-[var(--text-primary)]"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isSimple ? (
            <a
              href="#contact"
              onClick={(e) => handleHashClick(e, '#contact')}
              className="hidden items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-all duration-150 ease-snappy hover:bg-blue-500 sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Book a Call</span>
            </a>
          ) : (
            <a
              href={resumePath}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-all duration-150 ease-snappy hover:bg-blue-500 sm:inline-flex"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Resume</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile audience mode switcher bar (always visible without opening menu) */}
      <div className="flex items-center justify-center gap-2.5 border-t border-[var(--border-subtle)]/60 px-4 py-1.5 sm:hidden">
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">View</span>
        <AudienceModeToggle variant="mobile-bar" />
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  setMobileOpen(false);
                  handleHashClick(e, item.href);
                }}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
              >
                {item.label}
              </a>
            ))}
            {isSimple ? (
              <a
                href="#contact"
                onClick={(e) => {
                  setMobileOpen(false);
                  handleHashClick(e, '#contact');
                }}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" />
                <span>Book a Free Call</span>
              </a>
            ) : (
              <a
                href={resumePath}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <FileDown className="h-4 w-4" />
                <span>Download Resume (PDF)</span>
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
