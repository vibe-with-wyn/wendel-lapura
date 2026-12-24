import { registerSW } from 'virtual:pwa-register';

const RELOAD_GUARD_KEY = 'wendel_pwa_reloaded_at';
const RELOAD_GUARD_MS = 8000;
const MIN_CHECK_GAP_MS = 30000;
const PERIODIC_CHECK_MS = 30 * 60 * 1000;

/**
 * Registers the PWA Service Worker with aggressive, loop-safe auto-updating so
 * both regular browser tabs and installed standalone PWAs pick up even small
 * deploys automatically without users clearing their cache manually.
 */
export function initPwaAutoUpdate() {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  let reloading = false;
  const reloadOnce = () => {
    if (reloading) return;
    try {
      const lastReload = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (Date.now() - lastReload < RELOAD_GUARD_MS) return;
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
    } catch {
      // sessionStorage may be blocked in restricted contexts; fall through safely
    }
    reloading = true;
    window.location.reload();
  };

  // Recover seamlessly if a user opens a lazy-loaded route right after a deploy replaces chunk hashes
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadOnce();
  });

  if (!('serviceWorker' in navigator)) return;

  const hadController = Boolean(navigator.serviceWorker.controller);

  // Backup listener in case another tab or background PWA sync activates a newer SW
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) {
      reloadOnce();
    }
  });

  registerSW({
    immediate: true,
    onNeedReload: reloadOnce,
    onRegisteredSW(swUrl, registration) {
      if (!registration) return;

      let lastCheckAt = 0;
      let checking = false;

      const checkForUpdate = async (force = false) => {
        if (checking || registration.installing || !navigator.onLine) return;
        const now = Date.now();
        if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) return;

        checking = true;
        lastCheckAt = now;
        try {
          const response = await fetch(swUrl, {
            cache: 'no-store',
            headers: {
              cache: 'no-store',
              'cache-control': 'no-cache',
            },
          });
          if (response?.status === 200) {
            await registration.update();
          }
        } catch {
          // Offline or transient network issue; retry on next resume/online event
        } finally {
          checking = false;
        }
      };

      // Check shortly after launch (critical for installed standalone PWAs waking from precache)
      checkForUpdate(true);

      // Installed PWAs often stay alive in memory and resume via visibility/focus/pageshow
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate(false);
        }
      });

      window.addEventListener('focus', () => {
        checkForUpdate(false);
      });

      window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
          checkForUpdate(true);
        }
      });

      window.addEventListener('online', () => {
        checkForUpdate(true);
      });

      window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          checkForUpdate(false);
        }
      }, PERIODIC_CHECK_MS);
    },
  });
}
