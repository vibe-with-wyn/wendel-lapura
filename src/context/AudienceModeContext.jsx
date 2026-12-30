import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'wendel_audience_mode';
const VALID_MODES = new Set(['technical', 'simple']);

function normalizeMode(value) {
  if (!value) return null;
  const raw = String(value).trim().toLowerCase();
  if (raw === 'simple' || raw === 'client' || raw === 'non-technical' || raw === 'plain') {
    return 'simple';
  }
  if (raw === 'technical' || raw === 'tech' || raw === 'dev') {
    return 'technical';
  }
  return null;
}

function getInitialMode() {
  if (typeof window === 'undefined') return 'technical';

  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeMode(params.get('mode') || params.get('view'));
    if (fromUrl) return fromUrl;
  } catch {
    // Ignore malformed query string
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_MODES.has(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }

  return 'technical';
}

const AudienceModeContext = createContext({
  mode: 'technical',
  isSimple: false,
  setMode: () => {},
  toggleMode: () => {},
});

export function AudienceModeProvider({ children }) {
  const [mode, setModeState] = useState(getInitialMode);
  const [announcement, setAnnouncement] = useState('');

  const setMode = useCallback((nextMode) => {
    const resolved = normalizeMode(nextMode) || 'technical';
    setModeState((prev) => {
      if (prev === resolved) return prev;
      setAnnouncement(
        resolved === 'simple'
          ? 'Switched to Simple view. Technical jargon and developer-only sections are hidden.'
          : 'Switched to Technical view. Full architecture, code links, and stack details are shown.'
      );
      return resolved;
    });
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next = prev === 'simple' ? 'technical' : 'simple';
      setAnnouncement(
        next === 'simple'
          ? 'Switched to Simple view. Technical jargon and developer-only sections are hidden.'
          : 'Switched to Technical view. Full architecture, code links, and stack details are shown.'
      );
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.audienceMode = mode;
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage write restrictions
    }
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      isSimple: mode === 'simple',
      setMode,
      toggleMode,
    }),
    [mode, setMode, toggleMode]
  );

  return (
    <AudienceModeContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </AudienceModeContext.Provider>
  );
}

export function useAudienceMode() {
  return useContext(AudienceModeContext);
}
