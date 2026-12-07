import { useState } from 'react';
import { Award, ChevronDown, GraduationCap } from 'lucide-react';
import ContactSection from './ContactSection';

export default function AwardsAndContact({ education, credentials, contact, resumePath }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <>
      {/* Education, Awards & Certifications */}
      <section id="awards" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-blue-500">
            Education &amp; Recognition
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Honors, awards &amp; <span className="ai-gradient-text">certifications</span>.
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Education */}
            <div className="space-y-4 lg:col-span-5">
              <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                <GraduationCap className="h-5 w-5 text-blue-500" />
                Education
              </h3>
              {education.map((edu) => (
                <div
                  key={edu.degree}
                  className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
                >
                  <span className="font-mono-code text-xs font-medium text-blue-500">
                    {edu.period}
                  </span>
                  <h4 className="font-display mt-1 text-base font-bold text-[var(--text-primary)]">
                    {edu.degree}
                  </h4>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    {edu.school}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {edu.details.map((d) => (
                      <li key={d}>• {d}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Google-style Accordions for Awards & Certs */}
            <div className="space-y-3 lg:col-span-7">
              <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                <Award className="h-5 w-5 text-blue-500" />
                Awards, Incubation &amp; Training
              </h3>

              {credentials.map((cred, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={cred.title}
                    className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-colors duration-200 ease-google"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left"
                    >
                      <div>
                        <span className="font-mono-code text-[11px] font-medium text-blue-500">
                          {cred.date} · {cred.issuer}
                        </span>
                        <p className="font-display mt-1 text-base font-bold text-[var(--text-primary)]">
                          {cred.title}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-300 ease-google ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-subtle)] px-5 py-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {cred.detail}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Purpose Calendar Booking & Inquiry Section */}
      <ContactSection contact={contact} resumePath={resumePath} />
    </>
  );
}
