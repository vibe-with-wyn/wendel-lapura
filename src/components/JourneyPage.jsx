import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  X,
  Maximize2,
  Code2,
  Award,
  Layers,
  Users,
} from 'lucide-react';
import '../journey.css';
import ParticleRingBackground from './ParticleRingBackground';
import AudienceModeToggle from './AudienceModeToggle';
import { useAudienceMode } from '../context/AudienceModeContext';
import {
  SIMPLE_MILESTONE_REEL,
  SIMPLE_PRINCIPLES,
  SIMPLE_TIMELINE,
} from '../data/simplePortfolioData';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function SplitWords({ text, offset = 0 }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="j-w">
            <span className="j-wi" style={{ '--w': offset + i }}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

const MAX_CHAPTER_PHOTOS = 3;

function ChapterMediaTile({ item, year, aspectClass, compact = false, onOpen }) {
  if (item.placeholder || !item.src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--j-line)] bg-[var(--j-paper-2)]/70 text-center ${aspectClass} ${
          compact ? 'px-4 py-4' : 'px-6 py-6'
        }`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full border border-[var(--j-line)] bg-[var(--j-paper)] text-[var(--j-ink-2)] ${
            compact ? 'h-9 w-9' : 'h-11 w-11'
          }`}
        >
          <Camera className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
        </span>
        <div>
          <p className="font-mono-code text-[11px] font-semibold tracking-wider text-blue-500 uppercase">
            {item.label || `Photo · ${year}`}
          </p>
          {item.prompt && (
            <p
              className={`mt-1 leading-relaxed text-[var(--j-ink-3)] ${
                compact ? 'max-w-[22ch] text-[11px]' : 'max-w-[28ch] text-xs'
              }`}
            >
              {item.prompt}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`j-media group relative h-full w-full cursor-zoom-in border border-[var(--j-line)] ${aspectClass}`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={item.alt ? `Open photo: ${item.alt}` : `Open ${year} photo`}
        className="block h-full w-full text-left focus:outline-none"
      >
        <img
          src={item.src}
          alt={item.alt || `${year} journey moment`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 scale-90 items-center justify-center rounded-full bg-[var(--j-paper)] text-[var(--j-ink)] opacity-0 shadow-md transition-[transform,opacity] duration-150 group-hover:scale-100 group-hover:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  );
}

function ChapterMediaGallery({ year, photos = [], onOpenLightbox }) {
  const items = photos.slice(0, MAX_CHAPTER_PHOTOS);
  if (!items.length) return null;

  const realSlides = items
    .filter((item) => !item.placeholder && item.src)
    .map((item) => ({
      src: item.src,
      year,
      caption: item.caption || item.alt || `${year} highlight`,
    }));

  const openFor = (item) => {
    const idx = realSlides.findIndex((s) => s.src === item.src);
    if (idx === -1) return;
    onOpenLightbox({ slides: realSlides, index: idx });
  };

  const leadCaption = items.find((item) => !item.placeholder && item.caption)?.caption;

  if (items.length === 1) {
    return (
      <figure className="m-0 max-w-lg" data-j-reveal="media">
        <ChapterMediaTile
          item={items[0]}
          year={year}
          aspectClass="aspect-[16/10]"
          onOpen={() => openFor(items[0])}
        />
        {leadCaption && (
          <figcaption className="mt-2.5 text-sm text-[var(--j-ink-3)]">{leadCaption}</figcaption>
        )}
      </figure>
    );
  }

  if (items.length === 2) {
    return (
      <figure className="m-0 max-w-2xl" data-j-reveal="media">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {items.map((item, idx) => (
            <ChapterMediaTile
              key={item.src || item.label || idx}
              item={item}
              year={year}
              aspectClass="aspect-[4/3]"
              compact
              onOpen={() => openFor(item)}
            />
          ))}
        </div>
        {leadCaption && (
          <figcaption className="mt-2.5 text-sm text-[var(--j-ink-3)]">{leadCaption}</figcaption>
        )}
      </figure>
    );
  }

  // 3 items: Editorial bento (1 primary tile on left + 2 stacked tiles on right)
  return (
    <figure className="m-0 max-w-2xl" data-j-reveal="media">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
        <div className="sm:col-span-7">
          <ChapterMediaTile
            item={items[0]}
            year={year}
            aspectClass="aspect-[16/10] sm:aspect-auto sm:min-h-[270px]"
            onOpen={() => openFor(items[0])}
          />
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:col-span-5 sm:grid-cols-1">
          {items.slice(1, 3).map((item, idx) => (
            <ChapterMediaTile
              key={item.src || item.label || idx}
              item={item}
              year={year}
              aspectClass="aspect-[4/3] sm:aspect-[16/10]"
              compact
              onOpen={() => openFor(item)}
            />
          ))}
        </div>
      </div>
      {leadCaption && (
        <figcaption className="mt-2.5 text-sm text-[var(--j-ink-3)]">{leadCaption}</figcaption>
      )}
    </figure>
  );
}

const milestoneReel = [
  {
    tag: 'Client Commissions · CDO',
    title: 'Custom Artist & Client Websites',
    role: 'Custom websites for local Cagayan de Oro artists and independent clients, complete with interactive showcases, inquiry flows, and self-service content portals',
    Icon: Code2,
  },
  {
    tag: 'Capstone & Startup Lab · 1.00',
    title: 'SwineFattening Decision Support System',
    role: 'Led product delivery of an offline-first farm app field-tested with 60 hog raisers in Barangay Balubal',
    Icon: Layers,
  },
  {
    tag: 'GDG Solution Challenge · 2nd Runner-Up',
    title: 'IntelliSwine & DevFest Buildathon',
    role: 'Rapid prototyping and live pitching across Northern Mindanao Google Developer events',
    Icon: Award,
  },
  {
    tag: 'CEDO City Scholarship · CDO',
    title: 'ISDA Balubal Association: Events Head',
    role: 'Organizing scholar assemblies and community programs ("Turning plans into moments that matter")',
    Icon: Users,
  },
];

export default function JourneyPage({ data, dark, onToggleTheme, onBack, initialYear }) {
  const { isSimple } = useAudienceMode();
  const { profile, contact, timeline: rawTimeline, principles: rawPrinciples } = data;
  const timeline = useMemo(
    () =>
      isSimple
        ? rawTimeline.map((ch, idx) => ({ ...ch, ...(SIMPLE_TIMELINE[idx] || {}) }))
        : rawTimeline,
    [rawTimeline, isSimple]
  );
  const principles = useMemo(
    () => (isSimple ? SIMPLE_PRINCIPLES : rawPrinciples),
    [rawPrinciples, isSimple]
  );
  const activeReel = useMemo(
    () =>
      isSimple
        ? milestoneReel.map((item, idx) => ({ ...item, ...(SIMPLE_MILESTONE_REEL[idx] || {}) }))
        : milestoneReel,
    [isSimple]
  );
  const pageRef = useRef(null);
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const sentinelRef = useRef(null);
  const startBtnRef = useRef(null);
  const storyRef = useRef(null);
  const wipeRef = useRef(null);
  const wipeYearRef = useRef(null);
  const railYearRef = useRef(null);
  const railLabelRef = useRef(null);
  const railIndexRef = useRef(null);
  const railMarkerRef = useRef(null);
  const reelRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [reelEdges, setReelEdges] = useState({ atStart: true, atEnd: false });
  const startingRef = useRef(false);
  const currentYearRef = useRef(timeline[0]?.year || '2023');

  // Always start at top and lazily load Journey-specific display/body fonts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!document.getElementById('journey-fonts-css')) {
      const link = document.createElement('link');
      link.id = 'journey-fonts-css';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Hanken+Grotesk:ital,wght@0,400..700;1,400..700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!unlocked) {
      html.classList.add('j-is-gated');
      window.scrollTo({ top: 0, behavior: 'instant' });

      const blockScroll = (e) => {
        if (e.cancelable) e.preventDefault();
      };
      const blockScrollKeys = (e) => {
        const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '];
        if (keys.includes(e.key)) {
          const tag = document.activeElement?.tagName;
          if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
            e.preventDefault();
          } else if (e.key !== ' ' && e.key !== 'Enter') {
            e.preventDefault();
          }
        }
      };

      window.addEventListener('wheel', blockScroll, { passive: false });
      window.addEventListener('touchmove', blockScroll, { passive: false });
      window.addEventListener('keydown', blockScrollKeys, { passive: false });

      return () => {
        html.classList.remove('j-is-gated');
        window.removeEventListener('wheel', blockScroll);
        window.removeEventListener('touchmove', blockScroll);
        window.removeEventListener('keydown', blockScrollKeys);
      };
    }

    html.classList.remove('j-is-gated');
    return () => {
      html.classList.remove('j-is-gated');
    };
  }, [unlocked]);

  // Build odometer digit slots once
  useEffect(() => {
    const ry = railYearRef.current;
    if (!ry) return;
    const initial = currentYearRef.current;
    ry.textContent = '';
    initial.split('').forEach((d) => {
      const slot = document.createElement('span');
      slot.className = 'j-digit';
      const inner = document.createElement('span');
      inner.className = 'j-d';
      inner.textContent = d;
      slot.appendChild(inner);
      ry.appendChild(slot);
    });
  }, []);

  // Scroll-reveal observer, count-up numbers, nav indicator, and chapter odometer rail
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Sentinel for top navbar hairline
    let sentinelObs;
    if (sentinelRef.current) {
      sentinelObs = new IntersectionObserver(([entry]) => {
        setScrolled(!entry.isIntersecting);
      });
      sentinelObs.observe(sentinelRef.current);
    }

    // Reveal observer
    const revealEls = [...root.querySelectorAll('[data-j-reveal]')];
    let revealObs;
    if (reduceMotion) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            revealObs.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      revealEls.forEach((el) => revealObs.observe(el));
    }

    // Count-up numbers
    const counters = [...root.querySelectorAll('[data-j-count]')];
    const runCounter = (el) => {
      const target = parseFloat(el.dataset.jCount);
      const decimals = el.dataset.jDecimals ? parseInt(el.dataset.jDecimals, 10) : 0;
      const format = (n) =>
        decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString('en-US');

      if (reduceMotion) {
        el.textContent = format(target);
        return;
      }
      const duration = 1100;
      const start = performance.now();
      const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = format(target * easeOutExpo(t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    let countObs;
    if (counters.length) {
      if (!reduceMotion) counters.forEach((el) => (el.textContent = '0'));
      countObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            countObs.unobserve(entry.target);
          });
        },
        { threshold: 0.55 }
      );
      counters.forEach((el) => countObs.observe(el));
    }

    // Odometer roll helper
    const rollYear = (year) => {
      const ry = railYearRef.current;
      if (!ry) return;
      const slots = ry.querySelectorAll('.j-digit');
      year.split('').forEach((ch, i) => {
        const slot = slots[i];
        if (!slot) return;
        const current = slot.querySelector('.j-d:last-child');
        if (!current || current.textContent === ch) return;
        if (reduceMotion || typeof current.animate !== 'function') {
          current.textContent = ch;
          return;
        }
        const dir = ch > current.textContent ? 1 : -1;
        const next = document.createElement('span');
        next.className = 'j-d';
        next.textContent = ch;
        slot.appendChild(next);
        const delay = i * 40;
        current
          .animate(
            [{ transform: 'translateY(0)' }, { transform: `translateY(${-100 * dir}%)` }],
            { duration: 520, delay, easing: EASE_IN_OUT, fill: 'forwards' }
          )
          .finished.then(() => current.remove())
          .catch(() => {});
        next.animate(
          [{ transform: `translateY(${100 * dir}%)` }, { transform: 'translateY(0)' }],
          { duration: 520, delay, easing: EASE_IN_OUT, fill: 'forwards' }
        );
      });
    };

    const placeMarker = (idx) => {
      const rIdx = railIndexRef.current;
      const marker = railMarkerRef.current;
      if (!rIdx || !marker) return;
      const links = rIdx.querySelectorAll('a');
      const target = links[idx] || links[0];
      if (!target) return;
      marker.style.height = `${target.offsetHeight}px`;
      marker.style.translate = `0 ${target.offsetTop}px`;
    };

    const swapRail = (year, label, idx) => {
      setActiveIndex(idx);
      placeMarker(idx);
      if (year === currentYearRef.current) return;
      currentYearRef.current = year;
      rollYear(year);

      const rl = railLabelRef.current;
      if (!rl) return;
      if (reduceMotion || typeof rl.animate !== 'function') {
        rl.textContent = label;
        return;
      }
      rl.animate(
        [
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
          { opacity: 0, transform: 'translateY(-6px)', filter: 'blur(4px)' },
        ],
        { duration: 160, easing: EASE_OUT, fill: 'forwards' }
      )
        .finished.then(() => {
          rl.textContent = label;
          rl.animate(
            [
              { opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' },
              { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
            ],
            { duration: 320, easing: EASE_OUT, fill: 'forwards' }
          );
        })
        .catch(() => {});
    };

    // Chapter observer
    const chapterEls = [...root.querySelectorAll('.j-chapter')];
    const visibleChapters = new Set();
    let chapterObs;
    if (chapterEls.length) {
      placeMarker(0);
      chapterObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!chapterEls.includes(entry.target)) return;
            if (entry.isIntersecting) visibleChapters.add(entry.target);
            else visibleChapters.delete(entry.target);
          });
          let current = chapterEls.filter((c) => visibleChapters.has(c)).pop();
          if (!current) {
            const first = chapterEls[0].getBoundingClientRect();
            current =
              first.top > window.innerHeight * 0.45
                ? chapterEls[0]
                : chapterEls[chapterEls.length - 1];
          }
          swapRail(current.dataset.year, current.dataset.label, chapterEls.indexOf(current));
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );
      chapterEls.forEach((c) => chapterObs.observe(c));
    }

    // Sliding Nav Indicator (measured against indicator's offsetParent so centered max-w-6xl aligns 1:1)
    const navEl = navRef.current;
    const indEl = indicatorRef.current;
    const navLinks = navEl ? [...navEl.querySelectorAll('a[data-j-nav]')] : [];
    const navTargets = navLinks
      .map((l) => root.querySelector(l.getAttribute('href')))
      .filter(Boolean);
    let currentActiveId = null;

    const placeNavIndicator = () => {
      if (!navEl || !indEl) return;
      const activeLink = navLinks.find((l) => l.getAttribute('aria-current') === 'true');
      if (!activeLink || window.innerWidth < 768) {
        navEl.classList.remove('has-indicator');
        return;
      }
      const host = indEl.offsetParent || navEl;
      const r = activeLink.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      indEl.style.scale = `${(r.width / 100).toFixed(3)} 1`;
      indEl.style.translate = `${Math.round(r.left - h.left)}px 0`;
      navEl.classList.add('has-indicator');
    };

    const setActiveNavSection = (activeId) => {
      currentActiveId = activeId;
      navLinks.forEach((l) => {
        if (activeId && l.getAttribute('href') === `#${activeId}`) {
          l.setAttribute('aria-current', 'true');
        } else {
          l.removeAttribute('aria-current');
        }
      });
      placeNavIndicator();
    };

    const syncNavFromScroll = () => {
      if (!navTargets.length) return;
      const isGated = document.documentElement.classList.contains('j-is-gated');
      if (isGated) {
        if (currentActiveId !== null) setActiveNavSection(null);
        return;
      }

      const triggerY = window.innerHeight * 0.36;
      const canScroll = document.documentElement.scrollHeight > window.innerHeight + 100;
      // If user scrolled all the way to the bottom of the page, mark the last section active
      const nearBottom =
        canScroll &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      let nextId = null;

      if (nearBottom) {
        nextId = navTargets[navTargets.length - 1].id;
      } else {
        for (const sec of navTargets) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= triggerY && rect.bottom > triggerY) {
            nextId = sec.id;
            break;
          }
        }
      }

      if (nextId !== currentActiveId) {
        setActiveNavSection(nextId);
      }
    };

    let navResizeObs;
    if (navTargets.length) {
      syncNavFromScroll();
      window.addEventListener('scroll', syncNavFromScroll, { passive: true });
      window.addEventListener('resize', placeNavIndicator, { passive: true });
      if (document.fonts?.ready) {
        document.fonts.ready.then(placeNavIndicator);
      }
      const host = indEl?.offsetParent || navEl;
      if ('ResizeObserver' in window && host) {
        navResizeObs = new ResizeObserver(placeNavIndicator);
        navResizeObs.observe(host);
      }
    }

    return () => {
      sentinelObs?.disconnect();
      revealObs?.disconnect();
      countObs?.disconnect();
      chapterObs?.disconnect();
      navResizeObs?.disconnect();
      window.removeEventListener('scroll', syncNavFromScroll);
      window.removeEventListener('resize', placeNavIndicator);
    };
  }, [timeline]);

  // Magnetic button hover pull
  const handleMagnetMove = (e) => {
    const btn = e.currentTarget;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const r = btn.getBoundingClientRect();
    const mx = ((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1);
    const my = ((e.clientY - (r.top + r.height / 2)) * 0.28).toFixed(1);
    btn.style.setProperty('--mx', `${mx}px`);
    btn.style.setProperty('--my', `${my}px`);
  };
  const handleMagnetLeave = (e) => {
    e.currentTarget.style.setProperty('--mx', '0px');
    e.currentTarget.style.setProperty('--my', '0px');
  };

  const handleNavSectionClick = (e, sectionId) => {
    e.preventDefault();
    if (!unlocked) {
      handleStartClick(sectionId);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  // Signature "Start Now" circular wipe + giant year title card + curtain lift
  const handleStartClick = async (targetSectionId = null) => {
    if (startingRef.current) return;
    const story = storyRef.current;
    const wipe = wipeRef.current;
    const wipeYear = wipeYearRef.current;
    const startBtn = startBtnRef.current;
    if (!story) return;

    const getTargetTop = () => {
      if (typeof targetSectionId === 'string') {
        const targetEl = document.getElementById(targetSectionId);
        if (targetEl) {
          return targetEl.getBoundingClientRect().top + window.scrollY - 72;
        }
      }
      if (initialYear) {
        const targetChapter = document.getElementById(`y${initialYear}`);
        if (targetChapter) {
          return targetChapter.getBoundingClientRect().top + window.scrollY - 72;
        }
      }
      return story.getBoundingClientRect().top + window.scrollY - 72;
    };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !wipe || !startBtn || typeof wipe.animate !== 'function') {
      document.documentElement.classList.remove('j-is-gated');
      setUnlocked(true);
      await wait(30);
      window.scrollTo({ top: getTargetTop(), behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }

    startingRef.current = true;
    const r = startBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const radius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy)
    );

    wipe.classList.add('is-active');
    const grow = wipe.animate(
      [
        { clipPath: `circle(0px at ${cx}px ${cy}px)` },
        { clipPath: `circle(${radius}px at ${cx}px ${cy}px)` },
      ],
      { duration: 640, easing: EASE_IN_OUT, fill: 'forwards' }
    );
    await grow.finished;

    let yearIn = null;
    if (wipeYear) {
      wipeYear.textContent = initialYear || timeline[0]?.year || '2023';
      yearIn = wipeYear.animate(
        [
          { opacity: 0, transform: 'translateY(18px) scale(0.96)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 380, easing: EASE_OUT, fill: 'forwards' }
      );
      await yearIn.finished;
      await wait(440);
    }

    // Unlock scroll gate underneath the curtain, then jump to the story
    document.documentElement.classList.remove('j-is-gated');
    setUnlocked(true);
    await wait(40);
    window.scrollTo({ top: getTargetTop(), behavior: 'auto' });
    await wait(100);

    let yearOut = null;
    if (wipeYear) {
      yearOut = wipeYear.animate(
        [
          { opacity: 1, transform: 'translateY(0)' },
          { opacity: 0, transform: 'translateY(-56px)' },
        ],
        { duration: 480, easing: EASE_IN_OUT, fill: 'forwards' }
      );
    }
    const lift = wipe.animate(
      [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
      { duration: 760, easing: EASE_IN_OUT, fill: 'forwards' }
    );
    await lift.finished;

    wipe.classList.remove('is-active');
    grow.cancel();
    lift.cancel();
    yearIn?.cancel();
    yearOut?.cancel();
    startingRef.current = false;
  };

  // Reel scroll buttons, edge detection & pointer drag-to-scroll
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;

    const updateEdges = () => {
      const maxScroll = Math.max(0, reel.scrollWidth - reel.clientWidth);
      setReelEdges({
        atStart: reel.scrollLeft <= 4,
        atEnd: reel.scrollLeft >= maxScroll - 4,
      });
    };

    updateEdges();
    reel.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges, { passive: true });

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch') return;
      isDown = true;
      startX = e.clientX;
      startScrollLeft = reel.scrollLeft;
      reel.classList.add('is-dragging');
      reel.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      reel.scrollLeft = startScrollLeft - dx;
    };
    const onPointerUp = (e) => {
      if (!isDown) return;
      isDown = false;
      reel.classList.remove('is-dragging');
      reel.releasePointerCapture?.(e.pointerId);
    };

    reel.addEventListener('pointerdown', onPointerDown);
    reel.addEventListener('pointermove', onPointerMove);
    reel.addEventListener('pointerup', onPointerUp);
    reel.addEventListener('pointercancel', onPointerUp);

    return () => {
      reel.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
      reel.removeEventListener('pointerdown', onPointerDown);
      reel.removeEventListener('pointermove', onPointerMove);
      reel.removeEventListener('pointerup', onPointerUp);
      reel.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const scrollReel = (dir) => {
    const reel = reelRef.current;
    if (!reel) return;
    const firstCard = reel.querySelector('.j-ep');
    const step = firstCard ? firstCard.getBoundingClientRect().width + 18 : 360;
    reel.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // Keyboard controls for lightbox (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight' && lightbox.slides.length > 1) {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.slides.length } : null
        );
      }
      if (e.key === 'ArrowLeft' && lightbox.slides.length > 1) {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.slides.length) % prev.slides.length }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const activeLightboxSlide = lightbox ? lightbox.slides[lightbox.index] || lightbox.slides[0] : null;

  return (
    <div ref={pageRef} className="journey-page journey-ready min-h-screen">
      <div ref={sentinelRef} className="pointer-events-none absolute top-0 h-px w-px" />

      {/* Sticky Editorial Nav with Sliding Underline Indicator */}
      <nav
        ref={navRef}
        aria-label="Journey Navigation"
        className={`j-nav sticky top-0 z-40 ${scrolled ? 'is-scrolled' : ''}`}
      >
        <div className="relative mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--j-line)] px-3.5 py-1.5 text-xs font-semibold text-[var(--j-ink)] transition-colors hover:border-blue-500 hover:text-blue-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </button>
            <a
              href="#top"
              className="font-display text-base font-bold tracking-tight text-[var(--j-ink)] no-underline"
            >
              {profile.name}
            </a>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-6 md:flex">
              <a
                href="#story"
                data-j-nav
                onClick={(e) => handleNavSectionClick(e, 'story')}
                className="py-1 text-sm font-medium text-[var(--j-ink-2)] no-underline transition-colors hover:text-[var(--j-ink)] aria-[current=true]:font-semibold aria-[current=true]:text-[var(--j-ink)]"
              >
                Story
              </a>
              <a
                href="#highlights"
                data-j-nav
                onClick={(e) => handleNavSectionClick(e, 'highlights')}
                className="py-1 text-sm font-medium text-[var(--j-ink-2)] no-underline transition-colors hover:text-[var(--j-ink)] aria-[current=true]:font-semibold aria-[current=true]:text-[var(--j-ink)]"
              >
                Highlights
              </a>
              <a
                href="#lessons"
                data-j-nav
                onClick={(e) => handleNavSectionClick(e, 'lessons')}
                className="py-1 text-sm font-medium text-[var(--j-ink-2)] no-underline transition-colors hover:text-[var(--j-ink)] aria-[current=true]:font-semibold aria-[current=true]:text-[var(--j-ink)]"
              >
                Lessons
              </a>
            </div>

            <div className="hidden sm:flex">
              <AudienceModeToggle variant="journey" />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--j-line)] text-[var(--j-ink-2)] transition-colors hover:text-[var(--j-ink)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <span ref={indicatorRef} className="j-nav-indicator" aria-hidden="true" />
        </div>
        <div className="flex items-center justify-center gap-2.5 border-t border-[var(--j-line)]/70 px-4 py-1.5 sm:hidden">
          <span className="text-[11px] font-medium text-[var(--j-ink-2)]">View</span>
          <AudienceModeToggle variant="journey" />
        </div>
      </nav>

      {/* Full-Viewport Editorial Hero with Infinity-Stream Particle Ribbon */}
      <header id="top" className="j-hero relative overflow-hidden">
        <ParticleRingBackground variant="journeyStream" intensity={0.78} />
        <div className="j-hero-grid relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-center gap-6 pb-8">
            <h1 className="j-hero-title" data-j-reveal="words">
              <span className="j-hero-line">
                <SplitWords text="How I became" offset={0} />
              </span>
              <span className="j-hero-line">
                <SplitWords text="a developer" offset={3} />
              </span>
            </h1>

            <p className="j-hero-lead" data-j-reveal="" style={{ '--i': 4 }}>
              {isSimple
                ? 'From a kid who loved computers and games, through high school agriculture in Balubal, to teaching myself how to build apps, working with local farmers, and launching websites for real clients. Four years, told in chapters.'
                : 'From a kid who loved games and computers, through TVL Agri-Fishery Arts in Balubal, to learning C# and Java from scratch, surviving capstone, and taking on real clients. Four years, told in chapters.'}
            </p>

            <button
              ref={startBtnRef}
              type="button"
              onClick={() => handleStartClick()}
              onMouseMove={handleMagnetMove}
              onMouseLeave={handleMagnetLeave}
              className="j-btn-start"
              data-j-reveal=""
              style={{ '--i': 5 }}
            >
              <span>Start now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <figure
            className="m-0 flex min-h-0 flex-col max-lg:max-h-[36dvh]"
            data-j-reveal="media"
            style={{ '--i': 2 }}
          >
            <div className="j-media group relative min-h-[200px] flex-1 cursor-zoom-in lg:min-h-[320px]">
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    slides: [
                      {
                        src: profile.avatarPath,
                        year: '2026',
                        caption: `${profile.name}, Full-Stack Developer based in Cagayan de Oro.`,
                      },
                    ],
                    index: 0,
                  })
                }
                aria-label="Open portrait in viewer"
                className="block h-full w-full text-left focus:outline-none"
              >
                <img
                  src={profile.avatarPath}
                  alt={profile.name}
                  className="h-full w-full object-cover object-[50%_38%]"
                />
                <span className="pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 scale-90 items-center justify-center rounded-full bg-[var(--j-paper)] text-[var(--j-ink)] opacity-0 shadow-md transition-all duration-150 group-hover:scale-100 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </span>
              </button>
            </div>
            <figcaption className="mt-2.5 text-sm text-[var(--j-ink-3)]">
              {profile.name}, {isSimple ? 'Web & Software Builder' : 'Full-Stack Developer'} ·
              Cagayan de Oro, 2026.
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Main Story: Sticky Odometer Rail + Editorial Chapters */}
      <main>
        <section
          id="story"
          ref={storyRef}
          aria-label="The story, 2023 to now"
          className="border-t border-[var(--j-line)] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left Sticky Odometer Rail */}
              <div className="j-rail-wrap lg:col-span-4">
                <div className="j-rail">
                  <div ref={railYearRef} className="j-rail-year" aria-hidden="true">
                    {timeline[0]?.year}
                  </div>
                  <div ref={railLabelRef} className="j-rail-label" aria-hidden="true">
                    {timeline[0]?.label}
                  </div>

                  <nav ref={railIndexRef} aria-label="Chapters" className="j-rail-index">
                    <span ref={railMarkerRef} className="j-rail-marker" aria-hidden="true" />
                    {timeline.map((ch, i) => (
                      <a
                        key={ch.year}
                        href={`#y${ch.year}`}
                        aria-current={activeIndex === i ? 'true' : undefined}
                      >
                        {ch.year}
                      </a>
                    ))}
                  </nav>

                  <div className="j-rail-progress" aria-hidden="true">
                    <span
                      style={{
                        transform: `scaleX(${(activeIndex + 1) / timeline.length})`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Right Chapters Column */}
              <div className="lg:col-span-8">
                {/* Chapter 2023 */}
                <article
                  id="y2023"
                  data-year="2023"
                  data-label={timeline[0].label}
                  className="j-chapter"
                >
                  <div data-j-reveal="words">
                    <h2 className="j-chapter-title">
                      <SplitWords text={timeline[0].title} />
                    </h2>
                  </div>
                  <div className="j-chapter-body" data-j-reveal="">
                    <p>{timeline[0].paragraphs[0]}</p>
                  </div>
                  <p className="j-pivot" data-j-reveal="">
                    Grateful for how God opened the way, placing{' '}
                    <mark className="j-hl">USTP Balubal</mark> right near home and blessing me with
                    a CEDO City Scholarship to finally pursue BSIT.
                  </p>
                  <div className="j-chapter-body" data-j-reveal="">
                    <p>{timeline[0].paragraphs[1]}</p>
                  </div>
                  <ChapterMediaGallery
                    year={timeline[0].year}
                    photos={timeline[0].photos}
                    onOpenLightbox={setLightbox}
                  />
                </article>

                {/* Chapter 2024 */}
                <article
                  id="y2024"
                  data-year="2024"
                  data-label={timeline[1].label}
                  className="j-chapter"
                >
                  <div data-j-reveal="words">
                    <h2 className="j-chapter-title">
                      <SplitWords text={timeline[1].title} />
                    </h2>
                  </div>
                  <div className="j-chapter-body" data-j-reveal="">
                    {timeline[1].paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <p className="j-stat" data-j-reveal="">
                    <span
                      className="j-stat-number"
                      data-j-count="1.08"
                      data-j-decimals="2"
                    >
                      1.08
                    </span>
                    <span className="j-stat-label">
                      First Honor semester GPA (AY 2024-2025) + 5 Cisco NetAcad certificates
                    </span>
                  </p>
                  <ChapterMediaGallery
                    year={timeline[1].year}
                    photos={timeline[1].photos}
                    onOpenLightbox={setLightbox}
                  />
                </article>

                {/* Chapter 2025 */}
                <article
                  id="y2025"
                  data-year="2025"
                  data-label={timeline[2].label}
                  className="j-chapter"
                >
                  <div data-j-reveal="words">
                    <h2 className="j-chapter-title">
                      <SplitWords text={timeline[2].title} />
                    </h2>
                  </div>
                  <div className="j-chapter-body" data-j-reveal="">
                    {timeline[2].paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <p className="j-pivot" data-j-reveal="">
                    {isSimple ? (
                      <>
                        Barns in Balubal rarely have steady cell signal, so we built our farm app to{' '}
                        <mark className="j-hl">work offline</mark> from day one.
                      </>
                    ) : (
                      <>
                        Barns in Balubal rarely have stable signal, so we built our capstone{' '}
                        <mark className="j-hl">offline-first</mark> from day one.
                      </>
                    )}
                  </p>
                  <ChapterMediaGallery
                    year={timeline[2].year}
                    photos={timeline[2].photos}
                    onOpenLightbox={setLightbox}
                  />
                </article>

                {/* Chapter 2026 */}
                <article
                  id="y2026"
                  data-year="2026"
                  data-label={timeline[3].label}
                  className="j-chapter"
                >
                  <div data-j-reveal="words">
                    <h2 className="j-chapter-title">
                      <SplitWords text={timeline[3].title} />
                    </h2>
                  </div>
                  <div className="j-chapter-body" data-j-reveal="">
                    {timeline[3].paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <p className="j-stat" data-j-reveal="">
                    {isSimple ? (
                      <>
                        <span className="j-stat-number">10+</span>
                        <span className="j-stat-label">
                          Launched websites, apps &amp; tools · 1.00 Startup Lab grade · GDG 2nd
                          Runner-Up
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="j-stat-number" data-j-count="1808">
                          1,808
                        </span>
                        <span className="j-stat-label">
                          GitHub contributions in 2026 · 1.00 Startup Lab grade · GDG 2nd Runner-Up
                        </span>
                      </>
                    )}
                  </p>

                  <ChapterMediaGallery
                    year={timeline[3].year}
                    photos={timeline[3].photos}
                    onOpenLightbox={setLightbox}
                  />
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Bleed Accent Block: Milestones & Leadership Reel */}
        <section id="highlights" className="j-reel-section">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h2 className="j-section-title text-white" data-j-reveal="words">
                  <SplitWords text="Milestones along the way" />
                </h2>
                <p
                  className="max-w-xl text-base text-white/80"
                  data-j-reveal=""
                  style={{ '--i': 2 }}
                >
                  Client websites, capstone field testing, GDG competitions, and student leadership
                  in Cagayan de Oro.
                </p>
              </div>

              <div className="flex gap-2" data-j-reveal="" style={{ '--i': 3 }}>
                <button
                  type="button"
                  onClick={() => scrollReel(-1)}
                  disabled={reelEdges.atStart}
                  aria-label="Previous milestones"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/60 text-white transition-all hover:bg-white hover:text-blue-600 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollReel(1)}
                  disabled={reelEdges.atEnd}
                  aria-label="Next milestones"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/60 text-white transition-all hover:bg-white hover:text-blue-600 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Full-bleed horizontal reel aligned to container gutter */}
          <ul ref={reelRef} className="j-reel" data-j-reveal="list">
            {activeReel.map((item, i) => {
              const Icon = item.Icon;
              return (
                <li key={item.title} className="j-ep" style={{ '--i': i }}>
                  <div className="flex h-full flex-col justify-between rounded-2xl bg-white/12 p-6 backdrop-blur-xs transition-transform duration-200 hover:-translate-y-1">
                    <div>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-white/75">
                        {item.tag}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-bold leading-snug text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-white/80">{item.role}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Two-Column Editorial Lessons Section */}
        <section id="lessons" className="j-lessons">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10">
              <h2 className="j-section-title" data-j-reveal="words">
                <SplitWords text="So, what did four years of building teach me?" />
              </h2>
              <p
                className="max-w-xl text-base text-[var(--j-ink-2)]"
                data-j-reveal=""
                style={{ '--i': 2 }}
              >
                What stuck after four years of self-study, competitions, capstone pressure, and
                client work.
              </p>
            </div>

            <ol className="m-0 list-none p-0">
              {principles.map((item, idx) => (
                <li key={item.lead} className="j-lesson" data-j-reveal="" style={{ '--i': idx }}>
                  <p className="j-lesson-claim">
                    {item.lead} <mark className="j-hl">{item.accent}</mark>
                  </p>
                  <p className="j-lesson-proof">{item.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10" data-j-reveal="">
              <button
                type="button"
                onClick={onBack}
                onMouseMove={handleMagnetMove}
                onMouseLeave={handleMagnetLeave}
                className="j-btn-start"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Portfolio & Case Studies</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[var(--j-line)] py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <blockquote className="mb-8 border-l-2 border-blue-500/70 pl-4">
            <p className="font-display text-base italic text-[var(--j-ink)] sm:text-lg">
              “Commit to the Lord whatever you do, and he will establish your plans.”
            </p>
            <cite className="mt-1 block text-xs font-medium tracking-wide text-[var(--j-ink-3)] not-italic">
              Proverbs 16:3
            </cite>
          </blockquote>

          <div className="flex flex-col justify-between gap-4 border-t border-[var(--j-line)]/70 pt-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-lg font-bold text-[var(--j-ink)]">{profile.name}</p>
              <p className="text-sm text-[var(--j-ink-2)]">
                {isSimple ? 'Web & Software Builder' : 'Full-Stack & Freelance Developer'} · Cagayan
                de Oro City.
              </p>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-medium">
              {!isSimple && (
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--j-ink)] hover:text-blue-500"
                >
                  GitHub
                </a>
              )}
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--j-ink)] hover:text-blue-500"
              >
                LinkedIn
              </a>
              <a
                href={profile.resumePath}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--j-ink)] hover:text-blue-500"
              >
                Resume PDF
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Signature Start Wipe Curtain + Giant Year Title Card */}
      <div ref={wipeRef} className="j-wipe" aria-hidden="true">
        <span ref={wipeYearRef} className="j-wipe-year">
          2023
        </span>
      </div>

      {/* Lightbox Photo Viewer */}
      {lightbox && activeLightboxSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 text-white sm:p-8"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-xs text-white/65">
              {lightbox.slides.length > 1
                ? `${lightbox.index + 1} / ${lightbox.slides.length}`
                : activeLightboxSlide.year}
            </span>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.slides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightbox((prev) =>
                    prev
                      ? { ...prev, index: (prev.index - 1 + prev.slides.length) % prev.slides.length }
                      : null
                  )
                }
                aria-label="Previous photo"
                className="absolute left-0 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white transition-colors hover:bg-white hover:text-black sm:left-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <img
              src={activeLightboxSlide.src}
              alt={activeLightboxSlide.caption}
              className="max-h-[75vh] max-w-full rounded-lg object-contain"
            />
            {lightbox.slides.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightbox((prev) =>
                    prev ? { ...prev, index: (prev.index + 1) % prev.slides.length } : null
                  )
                }
                aria-label="Next photo"
                className="absolute right-0 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white transition-colors hover:bg-white hover:text-black sm:right-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
          <div className="mx-auto w-full max-w-3xl text-sm text-white/85">
            <span className="font-display mr-2 font-bold text-blue-400">
              {activeLightboxSlide.year}
            </span>
            <span>{activeLightboxSlide.caption}</span>
          </div>
        </div>
      )}
    </div>
  );
}
