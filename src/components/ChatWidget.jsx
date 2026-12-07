import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircleQuestion, X, Send } from 'lucide-react';

const quickPrompts = [
  'Is Wendel available for OJT?',
  'Tell me about SwineFattening DSS',
  'What is his tech stack?',
  'How can I contact him?',
];

const bubblePrompts = [
  'Want to ask something?',
  'Available for 486-hr OJT!',
  'Ask about my Capstone & stack',
  'Need my Resume or GPA?',
];

function getGroundedReply(question, data) {
  const q = question.toLowerCase();
  if (q.includes('ojt') || q.includes('available') || q.includes('hours') || q.includes('intern')) {
    return `Yes! Wendel is a 4th-year BSIT student at USTP – Balubal Campus available for OJT / Internship (486 hours), based in Cagayan de Oro City or remote.`;
  }
  if (q.includes('swine') || q.includes('capstone') || q.includes('project')) {
    return `Wendel led the SwineFattening Decision Support System (offline-first PWA with Java Spring Boot, React, PostgreSQL & Flyway, earning a 1.00 grade in USTP Startup Lab) and IntelliSwine (2nd Runner-Up at GDG On Campus Solution Challenge, April 2026).`;
  }
  if (q.includes('stack') || q.includes('skill') || q.includes('tech') || q.includes('java') || q.includes('react')) {
    return `His core stack includes Java (Spring Boot), C# (ASP.NET Core), PHP, JavaScript, React.js, PostgreSQL, SQL Server, MySQL, H2, Redis, Flyway, Docker, Render, Vercel, Postman, and Bruno.`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('resume')) {
    return `You can reach Wendel at ${data.contact.email} or ${data.contact.phone}, or view his GitHub (${data.contact.github}) and LinkedIn.`;
  }
  return `I'm Wendel's portfolio assistant (Phase 2 AI-ready!). Ask about his 486-hour OJT availability, SwineFattening & IntelliSwine projects, tech stack, or contact details.`;
}

export default function ChatWidget({ data }) {
  const [open, setOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm Wendel's portfolio assistant. Ask me about his 486-hr OJT availability, capstone projects, or tech stack.",
    },
  ]);

  // Typing & deleting animation for the floating bubble prompt
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (open) return;
    const current = bubblePrompts[phraseIdx];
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
  }, [open, phraseIdx, charCount, deleting]);

  const ask = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = getGroundedReply(trimmed, data);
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
                  Phase 2 AI-Ready Preview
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
              placeholder="Ask about OJT, stack, projects..."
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
            <span>{bubblePrompts[phraseIdx].slice(0, charCount)}</span>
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
