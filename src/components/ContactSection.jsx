import { useEffect, useMemo, useState } from 'react';
import {
  Phone,
  FileText,
  Mail,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileDown,
  Briefcase,
  Code2,
  Video,
} from 'lucide-react';
import ParticleRingBackground from './ParticleRingBackground';
import ModernSelect from './ModernSelect';
import { updateCardSpotlight } from '../utils/cardSpotlight';
import { useAudienceMode } from '../context/AudienceModeContext';

const ROLE_TYPE_OPTIONS = [
  'OJT / Internship (486 hrs)',
  'Junior Full-Stack Developer',
  'Junior Backend / API Developer',
  'Junior Frontend Developer',
  'Part-Time Developer',
];

const WORK_SETUP_OPTIONS = [
  'On-site · Cagayan de Oro / Hybrid',
  'Remote',
  'Hybrid',
  'On-site (Relocation / Discuss)',
];

const PROJECT_NEED_OPTIONS = [
  'Full-Stack Web Application',
  'Offline-First PWA',
  'Backend / REST API',
  'Business Website',
  'Custom System / Integration',
  'Not sure yet',
];

const SIMPLE_PROJECT_NEED_OPTIONS = [
  'Custom Website',
  'Website I Can Edit Myself',
  'Business System or Dashboard',
  'Online Tool or AI Feature',
  'Booking, Orders or Client Portal',
  'Not sure yet',
];

const BUDGET_OPTIONS = [
  'Open / Let’s discuss',
  'Under PHP 15,000',
  'PHP 15,000 to 40,000',
  'PHP 40,000 to 100,000',
  'Over PHP 100,000',
];

const TIMELINE_OPTIONS = [
  'As soon as possible',
  'Within a month',
  'In 1 to 3 months',
  'Flexible / No fixed date',
];

const WEB3FORMS_ACCESS_KEY = '99dba132-ea06-4381-b22c-67c38784a09b';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

async function submitWithFallback({
  subject,
  fromName,
  name,
  email,
  message,
  fields = {},
  recipientEmail,
}) {
  // 1. Primary: Web3Forms
  const web3Controller = new AbortController();
  const web3Timer = window.setTimeout(() => web3Controller.abort(), 12000);
  try {
    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('subject', subject);
    formData.append('from_name', fromName || name);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('replyto', email);
    formData.append('message', message);
    formData.append('botcheck', '');
    Object.entries(fields).forEach(([key, val]) => {
      if (val) formData.append(key, String(val));
    });

    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
      signal: web3Controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      return { ok: true, provider: 'Web3Forms' };
    }
  } catch {
    // Fall through to secondary provider
  } finally {
    window.clearTimeout(web3Timer);
  }

  // 2. Secondary fallback: FormSubmit
  if (!recipientEmail) {
    return { ok: false, error: 'Submission failed and no fallback email is configured.' };
  }

  const fsController = new AbortController();
  const fsTimer = window.setTimeout(() => fsController.abort(), 12000);
  try {
    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'box',
          _captcha: 'false',
          _replyto: email,
          _honey: '',
          Name: name,
          Email: email,
          ...fields,
          Message: message,
        }),
        signal: fsController.signal,
      }
    );
    const data = await res.json().catch(() => null);
    if (res.ok && (data?.success === true || data?.success === 'true')) {
      return { ok: true, provider: 'FormSubmit' };
    }
    return {
      ok: false,
      error: data?.message || 'Unable to send automatically right now.',
    };
  } catch {
    return {
      ok: false,
      error: 'Connection issue. Please send via your email app below or try again.',
    };
  } finally {
    window.clearTimeout(fsTimer);
  }
}

const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
];

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getFirstAvailableDate(baseDate) {
  const d = startOfDay(baseDate);
  // Move forward if Sunday (0)
  while (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function formatShortDate(d) {
  if (!d) return '';
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export default function ContactSection({ contact, resumePath }) {
  const { isSimple } = useAudienceMode();
  const today = useMemo(() => startOfDay(new Date()), []);
  const initialDate = useMemo(() => getFirstAvailableDate(today), [today]);

  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'inquire'

  // Calendar state
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [callPurpose, setCallPurpose] = useState(() =>
    isSimple ? 'Website / Project Inquiry' : 'OJT / Employment Interview'
  );
  const [callFormat, setCallFormat] = useState('Google Meet');
  const [bookForm, setBookForm] = useState({ name: '', email: '', phoneOrNote: '' });
  const [bookSubmitting, setBookSubmitting] = useState(false);
  const [bookError, setBookError] = useState(null);
  const [bookedSummary, setBookedSummary] = useState(null);

  // Inquiry state
  const [inquiryTrack, setInquiryTrack] = useState(() => (isSimple ? 'freelance' : 'employment')); // 'employment' | 'freelance'
  const [inquiryForm, setInquiryForm] = useState({
    orgOrBusiness: '',
    roleType: 'OJT / Internship (486 hrs)',
    workSetup: 'On-site · Cagayan de Oro / Hybrid',
    projectNeed: isSimple ? 'Custom Website' : 'Full-Stack Web Application',
    budget: 'Open / Let’s discuss',
    timeline: 'Within a month',
    name: '',
    email: '',
    message: '',
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState(null);
  const [inquirySubmitted, setInquirySubmitted] = useState(null);

  const projectNeedOptions = isSimple ? SIMPLE_PROJECT_NEED_OPTIONS : PROJECT_NEED_OPTIONS;

  useEffect(() => {
    setCallPurpose(isSimple ? 'Website / Project Inquiry' : 'OJT / Employment Interview');
    setInquiryTrack(isSimple ? 'freelance' : 'employment');
    setInquiryForm((prev) => ({
      ...prev,
      projectNeed: isSimple ? 'Custom Website' : 'Full-Stack Web Application',
    }));
  }, [isSimple]);

  // Build calendar cells (Monday-first grid)
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const isPast = dateObj < today;
      const isSunday = dateObj.getDay() === 0;
      cells.push({
        day,
        date: dateObj,
        disabled: isPast || isSunday,
        isToday: isSameDay(dateObj, today),
      });
    }
    return cells;
  }, [viewYear, viewMonth, today]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || bookSubmitting) return;

    setBookSubmitting(true);
    setBookError(null);

    const dateLabel = formatShortDate(selectedDate);
    const plainSubject = `[Call Booking] ${callPurpose} | ${dateLabel} at ${selectedTime} PHT`;
    const plainBody =
      `Call Booking Request\n` +
      `• Purpose: ${callPurpose}\n` +
      `• Date & Time: ${dateLabel} (${selectedDate.getFullYear()}) at ${selectedTime} PHT\n` +
      `• Format: ${callFormat}\n` +
      `• Name: ${bookForm.name}\n` +
      `• Email: ${bookForm.email}\n` +
      `• Phone / Notes: ${bookForm.phoneOrNote || 'N/A'}\n`;

    const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
      plainSubject
    )}&body=${encodeURIComponent(`Hi Wendel,\n\nI'd like to schedule a 15-minute call:\n${plainBody}`)}`;

    const result = await submitWithFallback({
      subject: plainSubject,
      fromName: `${bookForm.name} · Portfolio`,
      name: bookForm.name,
      email: bookForm.email,
      message:
        bookForm.phoneOrNote.trim() ||
        `Requested a 15-minute ${callFormat} call (${callPurpose}).`,
      fields: {
        Purpose: callPurpose,
        Schedule: `${dateLabel} ${selectedDate.getFullYear()} · ${selectedTime} PHT`,
        'Call Format': callFormat,
      },
      recipientEmail: contact.email,
    });

    setBookSubmitting(false);

    if (result.ok) {
      setBookedSummary({
        dateLabel,
        time: selectedTime,
        purpose: callPurpose,
        format: callFormat,
        name: bookForm.name,
        provider: result.provider,
        mailto,
      });
      setBookForm({ name: '', email: '', phoneOrNote: '' });
    } else {
      setBookError({ message: result.error, mailto });
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (inquirySubmitting) return;

    setInquirySubmitting(true);
    setInquiryError(null);

    const isHiring = inquiryTrack === 'employment';
    const plainSubject = isHiring
      ? `[Hiring / OJT Inquiry] ${inquiryForm.roleType} | ${inquiryForm.orgOrBusiness || inquiryForm.name}`
      : `[Project Inquiry] ${inquiryForm.projectNeed} | ${inquiryForm.orgOrBusiness || inquiryForm.name}`;

    const details = isHiring
      ? `• Company / Org: ${inquiryForm.orgOrBusiness}\n• Opportunity: ${inquiryForm.roleType}\n• Setup: ${inquiryForm.workSetup}`
      : `• Business / Project: ${inquiryForm.orgOrBusiness}\n• Service Needed: ${inquiryForm.projectNeed}\n• Budget: ${inquiryForm.budget}\n• Timeline: ${inquiryForm.timeline}`;

    const plainBody =
      `${details}\n• Name: ${inquiryForm.name}\n• Email: ${inquiryForm.email}\n\nMessage:\n${inquiryForm.message}\n`;

    const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
      plainSubject
    )}&body=${encodeURIComponent(`Hi Wendel,\n\n${plainBody}`)}`;

    const fields = isHiring
      ? {
          'Inquiry Type': 'OJT / Employment',
          Organization: inquiryForm.orgOrBusiness,
          Role: inquiryForm.roleType,
          'Work Setup': inquiryForm.workSetup,
        }
      : {
          'Inquiry Type': 'Freelance / Custom Project',
          'Business / Project': inquiryForm.orgOrBusiness,
          'Service Needed': inquiryForm.projectNeed,
          'Budget Range': inquiryForm.budget,
          'Target Timeline': inquiryForm.timeline,
        };

    const result = await submitWithFallback({
      subject: plainSubject,
      fromName: `${inquiryForm.name} · Portfolio`,
      name: inquiryForm.name,
      email: inquiryForm.email,
      message: inquiryForm.message,
      fields,
      recipientEmail: contact.email,
    });

    setInquirySubmitting(false);

    if (result.ok) {
      setInquirySubmitted({
        track: inquiryTrack,
        name: inquiryForm.name,
        provider: result.provider,
        mailto,
      });
      setInquiryForm((prev) => ({
        ...prev,
        orgOrBusiness: '',
        name: '',
        email: '',
        message: '',
      }));
    } else {
      setInquiryError({ message: result.error, mailto });
    }
  };

  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden py-16 sm:py-24">
      {/* Subtle ambient glow + Closing Particle Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/8 blur-3xl dark:bg-blue-500/12"
      />
      <ParticleRingBackground intensity={0.65} />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: Dual-Purpose Positioning & Direct Contact Cards */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.08]">
              {isSimple ? (
                <>
                  Let’s talk about{' '}
                  <span className="ai-gradient-text">what you want to build.</span>
                </>
              ) : (
                <>
                  Let’s talk about{' '}
                  <span className="ai-gradient-text">your team or project.</span>
                </>
              )}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {isSimple ? (
                <>
                  Book a free 15-minute call at a time that works for you, or send a quick message
                  about the <strong>website, custom system, or tool</strong> you need built.
                </>
              ) : (
                <>
                  Book a 15-minute call at a time that works for you, or send a quick inquiry if you
                  need <strong>custom web &amp; software</strong> built or are hiring for a{' '}
                  <strong>developer or OJT role</strong>.
                </>
              )}
            </p>

            {/* Large Email Card (Reference layout) */}
            <a
              href={`mailto:${contact.email}`}
              onPointerMove={(e) => updateCardSpotlight(e, { radius: 280 })}
              className="group relative mt-7 flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition-all duration-200 ease-snappy hover:border-blue-500/60 hover:shadow-md hover:shadow-blue-500/10"
            >
              <div
                data-card-glow
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(280px circle at 50% 50%, var(--card-glow-strong), var(--card-glow-soft) 36%, transparent 66%)',
                }}
              />
              <div className="relative z-10 flex min-w-0 items-center gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Email
                  </p>
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {contact.email}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-500" />
            </a>

            {/* Social Cards Grid with Official Brand Logos */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                {
                  label: 'LinkedIn',
                  href: contact.linkedin,
                  accent: '#0A66C2',
                  icon: (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path
                        fill="#0A66C2"
                        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                      />
                    </svg>
                  ),
                },
                isSimple
                  ? {
                      label: 'Call / Text',
                      href: `tel:${contact.phone.replace(/\s+/g, '')}`,
                      accent: '#2563eb',
                      external: false,
                      icon: <Phone className="h-4 w-4 text-blue-500" aria-hidden="true" />,
                    }
                  : {
                      label: 'GitHub',
                      href: contact.github,
                      accent: '#94a3b8',
                      external: true,
                      icon: (
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 text-[var(--text-primary)]"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                        </svg>
                      ),
                    },
                {
                  label: 'Facebook',
                  href: contact.facebook,
                  accent: '#1877F2',
                  icon: (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path
                        fill="#1877F2"
                        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                      />
                    </svg>
                  ),
                },
                {
                  label: 'Instagram',
                  href: contact.instagram,
                  accent: '#e1306c',
                  icon: (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <defs>
                        <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#f09433" />
                          <stop offset="25%" stopColor="#e6683c" />
                          <stop offset="50%" stopColor="#dc2743" />
                          <stop offset="75%" stopColor="#cc2366" />
                          <stop offset="100%" stopColor="#bc1888" />
                        </linearGradient>
                      </defs>
                      <path
                        fill="url(#igGrad)"
                        d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
                      />
                    </svg>
                  ),
                },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external === false ? undefined : '_blank'}
                  rel={item.external === false ? undefined : 'noreferrer'}
                  onPointerMove={(e) =>
                    updateCardSpotlight(e, { accent: item.accent, radius: 190 })
                  }
                  className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 transition-all duration-200 ease-snappy hover:border-blue-500/50 hover:shadow-sm"
                >
                  <div
                    data-card-glow
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(190px circle at 50% 50%, color-mix(in srgb, ${item.accent} 26%, transparent), color-mix(in srgb, ${item.accent} 10%, transparent) 38%, transparent 68%)`,
                    }}
                  />
                  <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-transform duration-150 group-hover:scale-105">
                    {item.icon}
                  </span>
                  <span className="relative z-10 text-xs font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>

            {/* Location + Direct Phone & Resume Footer */}
            <div className="mt-6 space-y-2.5 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                <span>Cagayan de Oro City, Philippines · Remote-friendly</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-blue-500"
                >
                  <Phone className="h-3.5 w-3.5 text-blue-500" />
                  <span>{contact.phone}</span>
                </a>
                <a
                  href={resumePath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-500 hover:underline"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>Download Resume (PDF)</span>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Dual-Tab Interactive Booking & Inquiry Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-xl shadow-black/5 sm:p-7 dark:shadow-black/25">
              {/* Segmented Top Tabs */}
              <div
                role="tablist"
                aria-label="Contact options"
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'book'}
                  onClick={() => setActiveTab('book')}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all duration-150 ease-snappy ${
                    activeTab === 'book'
                      ? 'bg-[var(--bg-elevated)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      activeTab === 'book'
                        ? 'bg-blue-600 text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                      Book a call
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">
                      15 minutes, free
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'inquire'}
                  onClick={() => setActiveTab('inquire')}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all duration-150 ease-snappy ${
                    activeTab === 'inquire'
                      ? 'bg-[var(--bg-elevated)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      activeTab === 'inquire'
                        ? 'bg-blue-600 text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                      Send an inquiry
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">
                      {isSimple ? 'Project or Role' : 'Hiring or Freelance'}
                    </p>
                  </div>
                </button>
              </div>

              {/* ================= TAB 1: BOOK A CALL ================= */}
              {activeTab === 'book' && (
                <div className="mt-6">
                  {bookedSummary ? (
                    <div className="animate-fade-up rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                        <div>
                          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                            Call request sent for {bookedSummary.dateLabel} at{' '}
                            {bookedSummary.time} PHT!
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            Purpose: <strong>{bookedSummary.purpose}</strong> ({bookedSummary.format}
                            ). Sent directly to my inbox. I’ll confirm shortly.
                          </p>
                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setBookedSummary(null)}
                              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                            >
                              <span>Book another slot</span>
                            </button>
                            <a
                              href={bookedSummary.mailto}
                              className="text-xs font-medium text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
                            >
                              Or open in email app
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleBookSubmit}>
                      <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Monday to Saturday,
                        </strong>{' '}
                        Philippine time (PHT). Pick a day, then a time slot.
                      </p>

                      {/* Calendar + Time Slots Split */}
                      <div className="mt-5 grid gap-6 md:grid-cols-12">
                        {/* Calendar Grid */}
                        <div className="md:col-span-8">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => shiftMonth(-1)}
                              disabled={!canGoPrevMonth}
                              aria-label="Previous month"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-blue-500/50 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                              {formatMonthYear(viewYear, viewMonth)}
                            </p>
                            <button
                              type="button"
                              onClick={() => shiftMonth(1)}
                              aria-label="Next month"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-blue-500/50"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Weekday Headers */}
                          <div className="mt-4 grid grid-cols-7 text-center">
                            {WEEKDAYS.map((wd) => (
                              <span
                                key={wd}
                                className="font-mono-code py-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-secondary)]"
                              >
                                {wd}
                              </span>
                            ))}
                          </div>

                          {/* Day Cells */}
                          <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-center">
                            {calendarDays.map((cell, idx) => {
                              if (!cell) {
                                return <div key={`empty-${idx}`} className="h-9" />;
                              }
                              const selected = isSameDay(cell.date, selectedDate);
                              return (
                                <div
                                  key={cell.date.toISOString()}
                                  className="flex items-center justify-center"
                                >
                                  <button
                                    type="button"
                                    disabled={cell.disabled}
                                    onClick={() => setSelectedDate(cell.date)}
                                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-all duration-150 ease-snappy ${
                                      selected
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                                        : cell.disabled
                                          ? 'cursor-not-allowed text-[var(--text-secondary)]/35'
                                          : cell.isToday
                                            ? 'border border-[var(--text-primary)] text-[var(--text-primary)] hover:border-blue-500 hover:text-blue-500'
                                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)] hover:text-blue-500'
                                    }`}
                                  >
                                    {cell.day}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Time Slots Column */}
                        <div className="border-t border-[var(--border-subtle)] pt-5 md:col-span-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                          <p className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Times
                          </p>
                          <p className="font-display mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                            {selectedDate ? formatShortDate(selectedDate) : 'Pick a day first'}
                          </p>

                          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-1">
                            {TIME_SLOTS.map((slot) => {
                              const active = selectedTime === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => setSelectedTime(slot)}
                                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-150 ease-snappy ${
                                    active
                                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-blue-500/50'
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Purpose + Format + Caller Details */}
                      <div className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(isSimple
                              ? [
                                  { label: 'Website / Project Inquiry', Icon: Code2 },
                                  { label: 'Hiring / Team Role', Icon: Briefcase },
                                ]
                              : [
                                  { label: 'OJT / Employment Interview', Icon: Briefcase },
                                  { label: 'Freelance / Project', Icon: Code2 },
                                ]
                            ).map(({ label, Icon }) => {
                              const active = callPurpose === label;
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => setCallPurpose(label)}
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                                    active
                                      ? 'bg-blue-500/15 text-blue-500 ring-1 ring-blue-500/40'
                                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                  }`}
                                >
                                  <Icon className="h-3 w-3" />
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
                            {['Google Meet', 'Phone Call'].map((fmt) => (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => setCallFormat(fmt)}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
                                  callFormat === fmt
                                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-2xs'
                                    : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                {fmt === 'Google Meet' ? (
                                  <Video className="h-3 w-3 text-blue-500" />
                                ) : (
                                  <Phone className="h-3 w-3 text-blue-500" />
                                )}
                                <span>{fmt}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <input
                            required
                            type="text"
                            value={bookForm.name}
                            onChange={(e) => setBookForm({ ...bookForm, name: e.target.value })}
                            placeholder="Your name"
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            required
                            type="email"
                            value={bookForm.email}
                            onChange={(e) => setBookForm({ ...bookForm, email: e.target.value })}
                            placeholder="Email address"
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={bookForm.phoneOrNote}
                            onChange={(e) =>
                              setBookForm({ ...bookForm, phoneOrNote: e.target.value })
                            }
                            placeholder={
                              callFormat === 'Phone Call'
                                ? 'Phone number to call'
                                : 'Company or topic (optional)'
                            }
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-blue-500 focus:outline-none"
                          />
                        </div>

                        {bookError && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                            <span className="inline-flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                              <span>{bookError.message}</span>
                            </span>
                            <a
                              href={bookError.mailto}
                              className="font-semibold text-blue-400 underline hover:text-blue-300"
                            >
                              Send via Email app
                            </a>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                            {selectedDate && selectedTime
                              ? `${formatShortDate(selectedDate)} · ${selectedTime} PHT (${callFormat})`
                              : 'Pick a date and time'}
                          </p>
                          <button
                            type="submit"
                            disabled={!selectedDate || !selectedTime || bookSubmitting}
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white transition-all duration-150 ease-snappy hover:bg-blue-500 disabled:opacity-50"
                          >
                            {bookSubmitting ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>Sending...</span>
                              </>
                            ) : (
                              <>
                                <span>Book this call</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* ================= TAB 2: SEND AN INQUIRY ================= */}
              {activeTab === 'inquire' && (
                <div className="mt-6">
                  {inquirySubmitted ? (
                    <div className="animate-fade-up rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                        <div>
                          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                            Inquiry sent!
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            Sent to <strong>{contact.email}</strong>. I reply within one working
                            day.
                          </p>
                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setInquirySubmitted(null)}
                              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                            >
                              <span>Send another inquiry</span>
                            </button>
                            <a
                              href={inquirySubmitted.mailto}
                              className="text-xs font-medium text-[var(--text-secondary)] underline hover:text-[var(--text-primary)]"
                            >
                              Or open in email app
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-4">
                      {/* Employment vs Freelance Track Switcher */}
                      <div>
                        <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                          What are you reaching out about?
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setInquiryTrack('freelance')}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                              inquiryTrack === 'freelance'
                                ? 'border-blue-600 bg-blue-500/10 text-blue-500'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            } ${isSimple ? 'order-1' : 'order-2'}`}
                          >
                            <Code2 className="h-3.5 w-3.5" />
                            <span>{isSimple ? 'Start a Project' : 'Freelance / Custom Project'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInquiryTrack('employment')}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                              inquiryTrack === 'employment'
                                ? 'border-blue-600 bg-blue-500/10 text-blue-500'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            } ${isSimple ? 'order-2' : 'order-1'}`}
                          >
                            <Briefcase className="h-3.5 w-3.5" />
                            <span>{isSimple ? 'Hiring / Team Role' : 'OJT / Employment'}</span>
                          </button>
                        </div>
                      </div>

                      {inquiryTrack === 'employment' ? (
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                              Company / Organization
                            </label>
                            <input
                              required
                              type="text"
                              value={inquiryForm.orgOrBusiness}
                              onChange={(e) =>
                                setInquiryForm({ ...inquiryForm, orgOrBusiness: e.target.value })
                              }
                              placeholder="Acme Tech Inc."
                              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inquiry-role-type"
                              className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              Opportunity Type
                            </label>
                            <ModernSelect
                              id="inquiry-role-type"
                              value={inquiryForm.roleType}
                              options={ROLE_TYPE_OPTIONS}
                              onChange={(val) =>
                                setInquiryForm({ ...inquiryForm, roleType: val })
                              }
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inquiry-work-setup"
                              className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              Work Setup
                            </label>
                            <ModernSelect
                              id="inquiry-work-setup"
                              value={inquiryForm.workSetup}
                              options={WORK_SETUP_OPTIONS}
                              onChange={(val) =>
                                setInquiryForm({ ...inquiryForm, workSetup: val })
                              }
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                              Your Business / Project
                            </label>
                            <input
                              required
                              type="text"
                              value={inquiryForm.orgOrBusiness}
                              onChange={(e) =>
                                setInquiryForm({ ...inquiryForm, orgOrBusiness: e.target.value })
                              }
                              placeholder="Name and what it does"
                              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inquiry-project-need"
                              className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              What You Need
                            </label>
                            <ModernSelect
                              id="inquiry-project-need"
                              value={inquiryForm.projectNeed}
                              options={projectNeedOptions}
                              onChange={(val) =>
                                setInquiryForm({ ...inquiryForm, projectNeed: val })
                              }
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inquiry-budget"
                              className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              Budget Range
                            </label>
                            <ModernSelect
                              id="inquiry-budget"
                              value={inquiryForm.budget}
                              options={BUDGET_OPTIONS}
                              onChange={(val) =>
                                setInquiryForm({ ...inquiryForm, budget: val })
                              }
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inquiry-timeline"
                              className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              Target Timeline
                            </label>
                            <ModernSelect
                              id="inquiry-timeline"
                              value={inquiryForm.timeline}
                              options={TIMELINE_OPTIONS}
                              onChange={(val) =>
                                setInquiryForm({ ...inquiryForm, timeline: val })
                              }
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                            Your Name
                          </label>
                          <input
                            required
                            type="text"
                            value={inquiryForm.name}
                            onChange={(e) =>
                              setInquiryForm({ ...inquiryForm, name: e.target.value })
                            }
                            placeholder="Jane Doe"
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                            Email Address
                          </label>
                          <input
                            required
                            type="email"
                            value={inquiryForm.email}
                            onChange={(e) =>
                              setInquiryForm({ ...inquiryForm, email: e.target.value })
                            }
                            placeholder="you@company.com"
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                          {inquiryTrack === 'employment'
                            ? 'Role Details / Interview Notes'
                            : 'Short Project Brief'}
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={inquiryForm.message}
                          onChange={(e) =>
                            setInquiryForm({ ...inquiryForm, message: e.target.value })
                          }
                          placeholder={
                            inquiryTrack === 'employment'
                              ? 'Share start date, tech stack, or OJT/role expectations...'
                              : 'Tell me the problem you want to solve and key features needed...'
                          }
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      {inquiryError && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                          <span className="inline-flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                            <span>{inquiryError.message}</span>
                          </span>
                          <a
                            href={inquiryError.mailto}
                            className="font-semibold text-blue-400 underline hover:text-blue-300"
                          >
                            Send via Email app
                          </a>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          I reply by email within one working day.
                        </p>
                        <button
                          type="submit"
                          disabled={inquirySubmitting}
                          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white transition-all duration-150 ease-snappy hover:bg-blue-500 disabled:opacity-50"
                        >
                          {inquirySubmitting ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Sending...</span>
                            </>
                          ) : (
                            <>
                              <span>Send inquiry</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
