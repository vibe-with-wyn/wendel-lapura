import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircleQuestion, X, Send } from 'lucide-react';
import { useAudienceMode } from '../context/AudienceModeContext';

const TECH_QUICK_PROMPTS = [
  'What projects has Wendel built?',
  'Tell me about his client websites',
  'What is his tech stack?',
  'Is he open for freelance or OJT?',
];

const SIMPLE_QUICK_PROMPTS = [
  'What can Wendel build for me?',
  'Show me real client work',
  'Can I update my website myself?',
  'How do I book a free call?',
];

const TECH_BUBBLE_PROMPTS = [
  'Want to ask something?',
  'Ask about my recent builds',
  'Open for projects & roles',
  'Curious about my stack?',
];

const SIMPLE_BUBBLE_PROMPTS = [
  'Need a website or app?',
  'Ask about my client work',
  'Available for new projects',
  'Have a quick question?',
];

function getSimpleReply(question, data) {
  const q = question.toLowerCase();
  if (q.includes('update') || q.includes('edit') || q.includes('portal') || q.includes('myself') || q.includes('cms')) {
    return `Yes! Wendel builds a private content portal right inside client websites so you can upload photos, edit pages, post updates, preview changes, and publish live on your own without waiting on a developer.`;
  }
  if (q.includes('client') || q.includes('artist') || q.includes('kerls') || q.includes('hrld') || q.includes('music')) {
    return `Two live client examples in Cagayan de Oro are Kerls (kerlscgy.vercel.app) and HRLD VICADA (hrldvicada.vercel.app). Both replaced scattered links and folders with custom websites, direct booking forms, interactive media, and private self-editable portals. Wendel brings that same custom approach to any business, brand, or organization.`;
  }
  if (q.includes('business') || q.includes('service') || q.includes('build for') || q.includes('what can') || q.includes('stack') || q.includes('skill')) {
    return `Wendel builds custom websites with self-editable portals, internal business systems and dashboards (including offline-ready apps when signal drops), browser-based tools, practical AI helpers, and full hosting setup from start to finish.`;
  }
  if (q.includes('farm') || q.includes('swine') || q.includes('dairy') || q.includes('lacto') || q.includes('haraya') || q.includes('safety')) {
    return `For real-world operations, Wendel built SwineFattening (an offline-friendly farm system tested with 60 raisers in Balubal), LactoFeedMoo (a multi-role dairy and vet platform), and Haraya (a discreet safety and legal help app disguised as a Notes checklist).`;
  }
  if (q.includes('sticker') || q.includes('slap') || q.includes('waitwhat') || q.includes('news') || q.includes('game')) {
    return `He also built Slap228 (a browser sticker and print-sheet studio with 36 styles and 317 fonts), WaitWhat (a daily tech digest with a one-tap plain-English mode), and two playable 2D games (CodeQuest and Slime Dash).`;
  }
  if (q.includes('book') || q.includes('call') || q.includes('price') || q.includes('cost') || q.includes('hire') || q.includes('contact') || q.includes('start') || q.includes('project')) {
    return `You can book a free 15-minute call right in the Contact section below, send a short project brief, or reach Wendel directly at ${data.contact.phone} or ${data.contact.email}.`;
  }
  return `Ask me what Wendel can build for your project, how his self-editable client portals work, or how to book a free 15-minute call.`;
}

function getGroundedReply(question, data, isSimple) {
  if (isSimple) return getSimpleReply(question, data);

  const q = question.toLowerCase();
  if (q.includes('client') || q.includes('artist') || q.includes('kerls') || q.includes('hrld') || q.includes('music')) {
    return `Wendel built two live artist websites for local Cagayan de Oro musicians, each with a built-in Git-backed Content Portal for self-service updates: Kerls (kerlscgy.vercel.app, with a draggable vinyl turntable and persistent AudioDock) and HRLD VICADA (hrldvicada.vercel.app, with a custom GLSL Three.js bust sound gate, orbiting multi-album player, and draggable sticker wall).`;
  }
  if (q.includes('game') || q.includes('unity') || q.includes('codequest') || q.includes('slime')) {
    return `He shipped two 2D Unity games in C# on itch.io and GitHub: CodeQuest: Chronicles of Code (an educational RPG teaching Java fundamentals on WebGL and Android) and Slime Dash (a precision cavern platformer).`;
  }
  if (q.includes('haraya') || q.includes('safety') || q.includes('legal') || q.includes('dairy') || q.includes('lacto')) {
    return `Haraya (haraya-eta.vercel.app) is a stealthy safety PWA with Notes Disguise Mode, on-device SHA-256 hashed evidence storage with AES-256-GCM encrypted backups, and a PII-sanitizing Gemini AI legal triage chatbot. LactoFeedMoo is a full-stack Java 25 + Spring Boot 4 + Thymeleaf smart dairy system with weighted feed-to-yield correlation, rolling-baseline health anomaly detection, and Farmer, Vet, and Admin portals.`;
  }
  if (q.includes('waitwhat') || q.includes('wait what') || q.includes('radar') || q.includes('news') || q.includes('d1')) {
    return `WaitWhat (waitwhat.sleepdeprived.workers.dev) is an open $0-tier tech radar PWA on Cloudflare Workers, D1 (SQLite), WebCrypto Web Push, and Gemini Flash. It tracks 12 rotating topics across Hacker News, GitHub, Reddit, Bluesky, and last30days-skill, with an instant offline "Confused?" plain-English toggle and daily 08:30 AM push alerts.`;
  }
  if (q.includes('slap') || q.includes('228') || q.includes('sticker') || q.includes('webgl')) {
    return `Slap228 (slap228.sleepdeprived.workers.dev) is a zero-login, client-side street sticker press built with Next.js static export, WebGL2 shaders, Canvas2D, OKLab color remapping, IndexedDB, and pdf-lib on Cloudflare Workers. It includes 36 street-culture styles, 317 fonts, 81 stickers, a Die-Cut converter, and printable A4/Letter/4x6 PDF sheets.`;
  }
  if (q.includes('swine') || q.includes('intelli') || q.includes('capstone') || q.includes('project') || q.includes('build')) {
    return `Across 10 featured builds, his highlights include SwineFattening DSS (offline-first React + Spring Boot PWA at swinefattening.app), Slap228 (WebGL2 street sticker studio), WaitWhat (open tech radar PWA on Cloudflare Workers + D1), IntelliSwine (GDG 2nd Runner-Up prototype), Haraya (AI safety PWA), LactoFeedMoo (Spring Boot 4 dairy platform), two Unity games (CodeQuest & Slime Dash), and two CDO artist sites (Kerls & HRLD VICADA).`;
  }
  if (q.includes('stack') || q.includes('skill') || q.includes('tech') || q.includes('java') || q.includes('react') || q.includes('three')) {
    return `His main stack covers React, TypeScript, JavaScript, Tailwind CSS, Three.js, WebGL2, Framer Motion, Zustand, PWA, Java (Spring Boot & Thymeleaf), C# (ASP.NET Core & Unity), PHP, Cloudflare Workers, JWT, PostgreSQL, SQL Server, MySQL, Cloudflare D1, Redis, Flyway, IndexedDB, H2, Docker, Vercel Blob, JUnit 5, Vitest, NUnit, xUnit, Bruno, Postman, and Brevo.`;
  }
  if (q.includes('ojt') || q.includes('freelance') || q.includes('available') || q.includes('hire') || q.includes('intern') || q.includes('role')) {
    return `Yes! Wendel takes on freelance web and full-stack client builds, and is also open to junior software engineering roles and OJT / internships in Cagayan de Oro or remote. You can book a 15-minute call or send an inquiry right in the Contact section.`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('resume')) {
    return `You can reach Wendel at ${data.contact.email} or ${data.contact.phone}, browse his GitHub (${data.contact.github}), or grab his Resume PDF from the header and contact section.`;
  }
  return `Ask me about Wendel's 10 featured projects (web apps, PWAs, browser tools, Unity games, or CDO artist sites), his tech stack, or how to work together on a project or role.`;
}

function getGreeting(isSimple) {
  return isSimple
    ? "Hi! Ask me what Wendel can build, how self-editable client websites work, or how to book a free call."
    : "Hi! Ask me about Wendel's projects, client websites, tech stack, or how to get in touch.";
}

export default function ChatWidget({ data }) {
  const { isSimple } = useAudienceMode();
  const quickPrompts = isSimple ? SIMPLE_QUICK_PROMPTS : TECH_QUICK_PROMPTS;
  const bubblePrompts = isSimple ? SIMPLE_BUBBLE_PROMPTS : TECH_BUBBLE_PROMPTS;

  const [open, setOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [
    { role: 'assistant', text: getGreeting(isSimple) },
  ]);

  // Typing & deleting animation for the floating bubble prompt
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Sync opening greeting & bubble animation cleanly when mode switches
  useEffect(() => {
    setPhraseIdx(0);
    setCharCount(0);
    setDeleting(false);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', text: getGreeting(isSimple) }];
      }
      return prev;
    });
  }, [isSimple]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (open) return;
    const current = bubblePrompts[phraseIdx] || bubblePrompts[0];
    let timeout;

    if (!deleting && charCount < current.length) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 55);
    } else if (!deleting && charCount === current.length) {
      timeout = setTimeout(() => setDeleting(true), 2200);
    } else if (deleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 28);
    } else if (deleting && charCount === 0) {
      setDeleting(false);
      setPhraseIdx((i) => (i + 1) % bubblePrompts.length);
    }

    return () => clearTimeout(timeout);
  }, [open, phraseIdx, charCount, deleting, bubblePrompts]);

  const ask = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = getGroundedReply(trimmed, data, isSimple);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'assistant', text: reply }]);
    setInput('');
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {showScrollTop && !open && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-blue-500 shadow-lg transition-all duration-150 ease-snappy hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-[var(--bg-surface)]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
      {open ? (
        <div className="animate-fade-up flex h-[28rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                <MessageCircleQuestion className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">Wendel’s Assistant</p>
                <p className="font-mono-code text-[10px] text-[var(--text-secondary)]">
                  {isSimple ? 'Plain-English Guide' : 'Quick Portfolio Guide'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${m.role === 'user'
                  ? 'ml-auto bg-blue-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
              >
                {m.text}
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-2">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => ask(p)}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-blue-500/50 hover:text-[var(--text-primary)]"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isSimple
                  ? 'Ask about websites, apps, or booking...'
                  : 'Ask about projects, stack, or work...'
              }
              className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-500"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open chat with Wendel's assistant"
          className="group flex items-center gap-3 focus:outline-none"
        >
          {/* Typing-animated speech bubble pill */}
          <span className="hidden items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-lg transition-all duration-150 ease-snappy group-hover:border-blue-500/50 sm:inline-flex">
            <span>{(bubblePrompts[phraseIdx] || bubblePrompts[0]).slice(0, charCount)}</span>
            <span
              aria-hidden="true"
              className="animate-cursor-blink ml-0.5 inline-block h-3.5 w-[2px] bg-[var(--text-primary)]"
            />
          </span>

          {/* Support & Q&A icon button with green online dot */}
          <span className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-blue-600 text-white shadow-xl transition-transform duration-150 ease-snappy group-hover:scale-105 group-hover:bg-blue-500">
            <MessageCircleQuestion className="h-6 w-6" />
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-primary)] bg-emerald-500"
            />
          </span>
        </button>
      )}
    </div>
  );
}
