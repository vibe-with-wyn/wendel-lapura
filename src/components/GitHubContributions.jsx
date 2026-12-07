import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const YEARS = [2026, 2025, 2024, 2023];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LEVEL_CLASSES = [
  'bg-[#e2e5ea] dark:bg-[#1e2026]',
  'bg-blue-400 dark:bg-blue-800',
  'bg-blue-500 dark:bg-blue-600',
  'bg-blue-700 dark:bg-blue-500',
  'bg-blue-900 dark:bg-blue-400',
];

function buildWeeksForYear(contributions, year) {
  const byDate = new Map();
  for (const c of contributions) {
    byDate.set(c.date, c);
  }

  const jan1 = new Date(Date.UTC(year, 0, 1));
  const dec31 = new Date(Date.UTC(year, 11, 31));
  const start = new Date(jan1);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay()); // Sunday start

  const weeks = [];
  const cur = new Date(start);
  while (cur <= dec31) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const iso = cur.toISOString().slice(0, 10);
      const inYear = cur.getUTCFullYear() === year;
      const entry = inYear ? byDate.get(iso) : null;
      week.push({
        date: iso,
        inYear,
        count: entry ? entry.count : 0,
        level: entry ? Math.min(4, Math.max(0, entry.level)) : 0,
      });
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function readCachedContributions(handle) {
  try {
    const raw = window.localStorage.getItem(`gh_contrib_v1_${handle}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data) return null;
    return {
      data: parsed.data,
      isFresh: Date.now() - (parsed.ts || 0) < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

function writeCachedContributions(handle, data) {
  try {
    window.localStorage.setItem(
      `gh_contrib_v1_${handle}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export default function GitHubContributions({ githubHandle, githubUrl }) {
  const cached = useMemo(() => readCachedContributions(githubHandle), [githubHandle]);
  const [selectedYear, setSelectedYear] = useState(2026);
  const [apiData, setApiData] = useState(() => cached?.data || null);
  const [loading, setLoading] = useState(() => !cached?.data);

  useEffect(() => {
    let cancelled = false;
    const localHit = readCachedContributions(githubHandle);
    if (localHit?.data) {
      setApiData(localHit.data);
      setLoading(false);
      if (localHit.isFresh) return undefined;
    } else {
      setLoading(true);
    }

    fetch(`https://github-contributions-api.jogruber.de/v4/${githubHandle}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((json) => {
        if (!cancelled) {
          setApiData(json);
          setLoading(false);
          writeCachedContributions(githubHandle, json);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [githubHandle]);

  const yearTotal = useMemo(() => {
    if (!apiData?.total) return 0;
    return apiData.total[String(selectedYear)] ?? 0;
  }, [apiData, selectedYear]);

  const weeks = useMemo(() => {
    const list = (apiData?.contributions || []).filter((c) =>
      c.date.startsWith(`${selectedYear}-`)
    );
    return buildWeeksForYear(list, selectedYear);
  }, [apiData, selectedYear]);

  return (
    <div className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">GitHub contributions</p>
            <p className="font-display text-lg font-bold text-[var(--text-primary)]">
              {loading
                ? 'Loading contribution history…'
                : `${yearTotal.toLocaleString()} contributions in ${selectedYear}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Year Switcher Pill */}
          <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {YEARS.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-150 ease-snappy ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>

          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-blue-500"
          >
            <span>View profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="mt-6 overflow-x-auto pb-2">
        <div className="min-w-[700px]">
          {/* Month Labels */}
          <div className="mb-1.5 grid grid-cols-12 pl-8 text-[11px] text-[var(--text-secondary)]">
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Weekday Labels */}
            <div className="flex w-6 flex-col justify-between py-2 text-[10px] text-[var(--text-secondary)]">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            {/* 52-53 Week Columns */}
            <div className="flex flex-1 justify-between gap-[3px]">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-[3px]">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      title={
                        day.inYear
                          ? `${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`
                          : ''
                      }
                      className={`h-[11px] w-[11px] rounded-[2.5px] transition-colors ${
                        day.inYear ? LEVEL_CLASSES[day.level] : 'opacity-0'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-[var(--text-secondary)]">
        <span>Less</span>
        {LEVEL_CLASSES.map((cls, i) => (
          <span key={i} className={`inline-block h-[11px] w-[11px] rounded-[2.5px] ${cls}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
