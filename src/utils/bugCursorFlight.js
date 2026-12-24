/**
 * Triggers occasional graceful hindwing flight flutters on the custom Debug Bug cursor
 * by briefly cycling `data-bug-flight="up" | "down"` on `<html>` (fine pointers only,
 * respects `prefers-reduced-motion`, zero per-frame React state).
 */
export function initBugCursorFlight() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const finePointer = window.matchMedia('(pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) {
    return () => {};
  }

  const root = document.documentElement;
  let lastX = 0;
  let lastY = 0;
  let lastMoveTs = 0;
  let hasPos = false;
  let isFluttering = false;
  let lastFlutterEnd = 0;
  let timers = [];
  let idleTimer = null;

  const clearTimers = () => {
    for (const id of timers) window.clearTimeout(id);
    timers = [];
  };

  const triggerFlutter = (beats = 12) => {
    if (isFluttering || reducedMotion.matches) return;
    isFluttering = true;
    clearTimers();

    // Smooth 85ms up/down hindwing strokes (~1.0s - 1.2s total flight), then fold wings closed
    const stepMs = 85;
    for (let i = 0; i < beats; i++) {
      const state = i % 2 === 0 ? 'up' : 'down';
      timers.push(
        window.setTimeout(() => {
          root.dataset.bugFlight = state;
        }, i * stepMs)
      );
    }

    timers.push(
      window.setTimeout(() => {
        delete root.dataset.bugFlight;
        isFluttering = false;
        lastFlutterEnd = performance.now();
      }, beats * stepMs)
    );
  };

  const scheduleAmbientFlutter = () => {
    if (idleTimer) window.clearTimeout(idleTimer);
    // Occasional gentle flutter every 4.5s - 7.5s while the visitor is active
    const delay = 4500 + Math.random() * 3000;
    idleTimer = window.setTimeout(() => {
      const now = performance.now();
      const recentlyActive = now - lastMoveTs < 14000;
      if (recentlyActive && !document.hidden && now - lastFlutterEnd > 3000) {
        triggerFlutter(12);
      }
      scheduleAmbientFlutter();
    }, delay);
  };

  const onPointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const now = performance.now();

    if (hasPos) {
      const dt = Math.max(8, now - lastMoveTs);
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      const speed = dist / dt; // px per ms

      // Brisk glide across the viewport triggers a ~1.2s flight flutter (3.2s cooldown)
      if (speed > 1.35 && dist > 28 && now - lastFlutterEnd > 3200) {
        triggerFlutter(14);
      }
    }

    lastX = e.clientX;
    lastY = e.clientY;
    lastMoveTs = now;
    hasPos = true;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  scheduleAmbientFlutter();

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    clearTimers();
    if (idleTimer) window.clearTimeout(idleTimer);
    delete root.dataset.bugFlight;
  };
}
