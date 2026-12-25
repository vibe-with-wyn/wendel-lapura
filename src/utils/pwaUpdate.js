/* global __APP_BUILD_ID__ */

const CURRENT_BUILD_ID = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev';
const RELOAD_GUARD_KEY = 'wendel_pwa_reloaded_at';
const RELOAD_GUARD_MS = 8000;
const MIN_CHECK_GAP_MS = 15000;
const PERIODIC_CHECK_MS = 5 * 60 * 1000;
const HTML_SHELL_CACHE = 'html-shell-v1';

/**
 * Keeps both regular browser tabs and installed standalone PWAs synced with the
 * newest Vercel deploy automatically:
 * 1. Registers `/sw.js` with `updateViaCache: 'none'` (so SW checks never hit HTTP cache).
 * 2. Compares `/version.json` against the baked-in `__APP_BUILD_ID__` on launch, resume,
 *    focus, bfcache restore, online reconnect, and periodic intervals.
 * 3. Clears cached HTML shell and reloads once (loop-guarded) whenever a new deploy is live.
 */
export function initPwaAutoUpdate() {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  let reloading = false;
  let swRegistration = null;
  let lastCheckAt = 0;
  let checking = false;

  const reloadOnce = async () => {
    if (reloading) return;
    try {
      const lastReload = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (Date.now() - lastReload < RELOAD_GUARD_MS) return;
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
    } catch {
      // sessionStorage may be blocked in restricted contexts; fall through safely
    }
    reloading = true;

    // Drop the cached HTML shell before reloading so the browser/PWA fetches fresh index.html
    try {
      if ('caches' in window) {
        await window.caches.delete(HTML_SHELL_CACHE);
      }
    } catch {
      // Ignore cache deletion errors
    }

    window.location.reload();
  };

  // Recover seamlessly if a user opens a lazy-loaded route right after a deploy replaces chunk hashes
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadOnce();
  });

  const checkForNewDeploy = async (force = false) => {
    if (checking || !navigator.onLine) return;
    const now = Date.now();
    if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) return;

    checking = true;
    lastCheckAt = now;
    try {
      const res = await fetch(`/version.json?t=${now}`, {
        cache: 'no-store',
        headers: {
          'cache-control': 'no-cache',
          pragma: 'no-cache',
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.buildId && data.buildId !== CURRENT_BUILD_ID) {
          if (swRegistration?.waiting) {
            swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
          } else {
            swRegistration?.update().catch(() => {});
          }
          await reloadOnce();
          return;
        }
      }

      // Also nudge SW update check so icons/manifest/SW logic stay fresh
      if (swRegistration && !swRegistration.installing) {
        await swRegistration.update();
      }
    } catch {
      // Offline or transient network issue; will retry on next resume/online event
    } finally {
      checking = false;
    }
  };

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) {
        reloadOnce();
      }
    });

    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((registration) => {
        swRegistration = registration;

        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              installing.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });

        checkForNewDeploy(true);
      })
      .catch(() => {
        // Still run version checks even if SW registration fails
        checkForNewDeploy(true);
      });
  } else {
    checkForNewDeploy(true);
  }

  // Installed PWAs stay alive in memory and resume via visibility/focus/pageshow
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForNewDeploy(false);
    }
  });

  window.addEventListener('focus', () => {
    checkForNewDeploy(false);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      checkForNewDeploy(true);
    }
  });

  window.addEventListener('online', () => {
    checkForNewDeploy(true);
  });

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      checkForNewDeploy(false);
    }
  }, PERIODIC_CHECK_MS);
}
