/* global __WENDEL_APP_BUILD_ID__ */

const CURRENT_BUILD_ID =
  typeof __WENDEL_APP_BUILD_ID__ !== 'undefined' ? __WENDEL_APP_BUILD_ID__ : 'dev';

const RELOAD_GUARD_KEY = 'wendel_pwa_reloaded_at';
const RELOAD_GUARD_MS = 8000;
const CHECK_INTERVAL_MS = 2 * 1000;
const PERIODIC_CHECK_MS = 30 * 1000;
const WAKE_RETRY_MS = 2500;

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

async function clearShellCaches() {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('wendel-shell-') || k.startsWith('html-shell-'))
        .map((k) => window.caches.delete(k))
    );
  } catch {
    // Ignore cache storage errors in restricted contexts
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
  let wakeRetryTimer = null;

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
    // Clear cached HTML shells before promoting the waiting SW or reloading so mobile WebKit
    // never serves a stale root document on reload.
    void clearShellCaches().finally(() => {
      if (waiting) {
        waiting.postMessage({ type: 'SKIP_WAITING' });
        // Fallback for iOS standalone WebKit if controllerchange is delayed or missed
        window.setTimeout(triggerReloadOnce, 1000);
        return;
      }
      triggerReloadOnce();
    });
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

  const probeVersionManifest = async (allowRetry = false) => {
    if (!active || notified || CURRENT_BUILD_ID === 'dev') return;
    try {
      const res = await fetch(`/version.json?_=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json().catch(() => null);
      if (data?.buildId && data.buildId !== CURRENT_BUILD_ID) {
        // Kick SW update in background and notify immediately (works even when iOS throttles sw.js checks)
        void registration?.update().catch(() => {});
        notifyOnce();
      }
    } catch {
      // Mobile radios on iOS/Android can still be waking up on visibilitychange/pageshow;
      // schedule one short retry before backing off to the periodic interval.
      if (allowRetry && active && !notified) {
        window.clearTimeout(wakeRetryTimer);
        wakeRetryTimer = window.setTimeout(() => {
          void probeVersionManifest(false);
        }, WAKE_RETRY_MS);
      }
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

  const checkForUpdate = (force = false, allowRetry = false) => {
    if (!active || notified || document.visibilityState === 'hidden') return;
    const now = Date.now();
    if (!force && now - lastCheckAt < CHECK_INTERVAL_MS) return;
    lastCheckAt = now;
    if (registration) {
      void registration.update().catch(() => {});
    }
    void probeVersionManifest(allowRetry);
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate(true, true);
    }
  };
  const handleFocus = () => checkForUpdate(false, true);
  const handleOnline = () => checkForUpdate(true, true);
  const handlePageShow = (event) => {
    // Always re-check when iOS Safari/PWA restores a page from BFCache or resumes
    checkForUpdate(true, event.persisted === true || true);
  };

  // Deferred initial /version.json check so it never competes with LCP
  const initialTimer = window.setTimeout(() => {
    if (lastCheckAt === 0) {
      checkForUpdate(true, true);
    }
  }, 1200);

  // Poll every 30s while visible so open mobile tabs & PWAs catch fresh deploys promptly
  const periodicTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      checkForUpdate(false, false);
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
    window.clearTimeout(wakeRetryTimer);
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
