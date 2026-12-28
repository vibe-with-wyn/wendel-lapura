/* global __WENDEL_APP_BUILD_ID__ */

const CURRENT_BUILD_ID =
  typeof __WENDEL_APP_BUILD_ID__ !== 'undefined' ? __WENDEL_APP_BUILD_ID__ : 'dev';

const RELOAD_GUARD_KEY = 'wendel_pwa_reloaded_at';
const RELOAD_GUARD_MS = 8000;
const CHECK_INTERVAL_MS = 2 * 1000;
const PERIODIC_CHECK_MS = 5 * 60 * 1000;

export async function registerServiceWorker() {
  if (typeof window === 'undefined' || import.meta.env.DEV) return null;
  if (!('serviceWorker' in navigator)) return null;
  try {
    // updateViaCache: 'none' ensures browsers always fetch fresh sw.js on update checks
    return await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    });
  } catch {
    return null;
  }
}

/**
 * Watches for newly deployed builds across Desktop, Android, and iOS Home Screen PWAs
 * using both Service Worker lifecycle events and a /version.json fallback probe.
 * Calls `onUpdateReady(applyUpdate)` once a fresher deploy is ready.
 */
export function watchServiceWorkerUpdates(onUpdateReady) {
  if (typeof window === 'undefined' || import.meta.env.DEV) return () => {};

  let reloading = false;
  let notified = false;
  let lastCheckAt = 0;
  let registration = null;
  let active = true;

  const triggerReloadOnce = () => {
    if (reloading) return;
    try {
      const lastReload = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (Date.now() - lastReload < RELOAD_GUARD_MS) return;
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }
    reloading = true;
    window.location.reload();
  };

  const applyPendingUpdate = () => {
    const waiting = registration?.waiting;
    if (waiting) {
      waiting.postMessage({ type: 'SKIP_WAITING' });
      // Fallback for iOS standalone WebKit if controllerchange is delayed or missed
      window.setTimeout(triggerReloadOnce, 1200);
      return;
    }

    // No waiting SW (e.g. detected via /version.json on iOS or non-SW context): clear shell caches and reload
    if ('caches' in window) {
      void window.caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith('wendel-shell-') || k.startsWith('html-shell-'))
              .map((k) => window.caches.delete(k))
          )
        )
        .catch(() => {})
        .finally(triggerReloadOnce);
    } else {
      triggerReloadOnce();
    }
  };

  const notifyOnce = () => {
    if (!active || notified) return;
    notified = true;
    onUpdateReady?.(applyPendingUpdate);
  };

  const watchInstallingWorker = (worker) => {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker?.controller) {
        notifyOnce();
      }
    });
  };

  const handleUpdateFound = () => {
    watchInstallingWorker(registration?.installing);
  };

  const handlePreloadError = (event) => {
    event.preventDefault();
    applyPendingUpdate();
  };

  const probeVersionManifest = async () => {
    if (!active || notified || !navigator.onLine || CURRENT_BUILD_ID === 'dev') return;
    try {
      const res = await fetch(`/version.json?_=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data?.buildId && data.buildId !== CURRENT_BUILD_ID) {
        // Kick SW update in background and notify immediately (works even when iOS throttles sw.js checks)
        void registration?.update().catch(() => {});
        notifyOnce();
      }
    } catch {
      // Offline or transient network glitch: ignore quietly
    }
  };

  window.addEventListener('vite:preloadError', handlePreloadError);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', triggerReloadOnce);

    void registerServiceWorker().then((reg) => {
      if (!active || !reg) return;
      registration = reg;

      // Catch already-waiting or already-installing workers on boot
      if (reg.waiting && navigator.serviceWorker.controller) {
        notifyOnce();
      }
      if (reg.installing) {
        watchInstallingWorker(reg.installing);
      }

      reg.addEventListener('updatefound', handleUpdateFound);
      void reg.update().catch(() => {});
    });
  }

  const checkForUpdate = (force = false) => {
    if (!active || notified || document.visibilityState === 'hidden') return;
    const now = Date.now();
    if (!force && now - lastCheckAt < CHECK_INTERVAL_MS) return;
    lastCheckAt = now;
    if (registration) {
      void registration.update().catch(() => {});
    }
    void probeVersionManifest();
  };

  const handleVisibilityChange = () => checkForUpdate();
  const handleFocus = () => checkForUpdate();
  const handleOnline = () => checkForUpdate();
  const handlePageShow = (event) => {
    // Always re-check when iOS Safari/PWA restores a page from BFCache
    checkForUpdate(event.persisted === true);
  };

  // Deferred initial /version.json check so it never competes with LCP
  const initialTimer = window.setTimeout(() => {
    if (lastCheckAt === 0) {
      checkForUpdate(true);
    }
  }, 1500);

  const periodicTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      checkForUpdate();
    }
  }, PERIODIC_CHECK_MS);

  // Cover resume events across iOS Home Screen PWA (pageshow/focus), Android PWA, and Desktop
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleFocus);
  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('online', handleOnline);

  return () => {
    active = false;
    window.clearTimeout(initialTimer);
    window.clearInterval(periodicTimer);
    window.removeEventListener('vite:preloadError', handlePreloadError);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.removeEventListener('controllerchange', triggerReloadOnce);
    }
    registration?.removeEventListener('updatefound', handleUpdateFound);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleFocus);
    window.removeEventListener('pageshow', handlePageShow);
    window.removeEventListener('online', handleOnline);
  };
}
