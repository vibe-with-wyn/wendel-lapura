import { useEffect, useRef } from 'react';

const ACCENT_COLORS_DARK = [
  [59, 130, 246],  // blue-500
  [96, 165, 250],  // blue-400
  [37, 99, 235],   // blue-600
  [56, 189, 248],  // sky-400
];

const ACCENT_COLORS_LIGHT = [
  [37, 99, 235],   // blue-600
  [29, 78, 216],   // blue-700
  [59, 130, 246],  // blue-500
  [2, 132, 199],   // sky-600
];

const easeInOutQuint = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

/**
 * Sample `count` stippled target points along polylines in pixel space.
 */
function sampleSymbolPixels(polylines, count, cx, cy, halfW, halfH, bandPx, seed) {
  const segments = [];
  let totalLen = 0;
  for (const line of polylines) {
    for (let i = 0; i < line.length - 1; i++) {
      const x1 = cx + line[i][0] * halfW;
      const y1 = cy + line[i][1] * halfH;
      const x2 = cx + line[i + 1][0] * halfW;
      const y2 = cy + line[i + 1][1] * halfH;
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len > 0.01) {
        segments.push({ x1, y1, x2, y2, len, start: totalLen });
        totalLen += len;
      }
    }
  }

  const pts = [];
  for (let i = 0; i < count; i++) {
    const hash = (((i + seed) * 2654435761) >>> 0);
    const u = (i + ((hash % 1000) / 1000) * 0.85) / count;
    const targetDist = Math.min(totalLen * 0.9999, u * totalLen);

    let seg = segments[segments.length - 1];
    for (let s = 0; s < segments.length; s++) {
      if (targetDist <= segments[s].start + segments[s].len) {
        seg = segments[s];
        break;
      }
    }

    const localT = (targetDist - seg.start) / seg.len;
    const bx = seg.x1 + (seg.x2 - seg.x1) * localT;
    const by = seg.y1 + (seg.y2 - seg.y1) * localT;

    const angle = (((hash >> 5) % 1000) / 1000) * Math.PI * 2;
    const rad = Math.sqrt(((hash >> 15) % 1000) / 1000) * bandPx;

    pts.push({
      tx: bx + Math.cos(angle) * rad,
      ty: by + Math.sin(angle) * rad,
    });
  }
  return pts;
}

/**
 * Assign each curly-brace target point to its closest scattered home dot (1-to-1).
 */
function assignNearestDots(homeDots, targets) {
  const nHome = homeDots.length;
  const used = new Uint8Array(nHome);
  const assignments = new Array(nHome).fill(null);

  for (let t = 0; t < targets.length; t++) {
    const target = targets[t];
    let bestIdx = -1;
    let bestDistSq = Infinity;

    for (let h = 0; h < nHome; h++) {
      if (used[h]) continue;
      const dx = homeDots[h].hx - target.tx;
      const dy = homeDots[h].hy - target.ty;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = h;
      }
    }

    if (bestIdx !== -1) {
      used[bestIdx] = 1;
      const dist = Math.sqrt(bestDistSq);
      assignments[bestIdx] = {
        tx: target.tx,
        ty: target.ty,
        delay: Math.min(0.26, dist / 1300),
      };
    }
  }
  return assignments;
}

// Architectural curly braces `{` and `}` (modeled on antigravity.google "For developers")
const LEFT_BRACE = [
  [
    [0.58, -0.92],
    [0.14, -0.92],
    [-0.06, -0.82],
    [-0.12, -0.64],
    [-0.12, -0.18],
    [-0.5, 0.0],
    [-0.12, 0.18],
    [-0.12, 0.64],
    [-0.06, 0.82],
    [0.14, 0.92],
    [0.58, 0.92],
  ],
];
const RIGHT_BRACE = [LEFT_BRACE[0].map(([x, y]) => [-x, y])];

/**
 * Supports:
 * - variant="codeMorph" (Hero): Continuously slow-drifting scattered particles that
 *   periodically condense into Google-Blue `{` and `}` curly braces framing the Hero,
 *   shimmer gently while formed, and slowly release back into the drifting field.
 * - variant="ribbon" (Contact): Soft 3D twisted-ribbon loop.
 */
export default function ParticleRingBackground({
  variant = 'ribbon',
  intensity = 1,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Ribbon / Stream setup (for Contact "ribbon" and Journey Hero "journeyStream")
    const STREAMS = 15;
    const STEPS = 80;
    const ribbonMeta = [];
    if (variant === 'ribbon' || variant === 'journeyStream') {
      for (let s = 0; s < STREAMS; s++) {
        for (let i = 0; i < STEPS; i++) {
          const hash = ((s * 73 + i * 37) * 2654435761) >>> 0;
          const isAccent = hash % 100 < 14;
          const accentIdx = hash % 4;
          const jitterA = ((hash % 1000) / 1000 - 0.5) * 0.018;
          const jitterR = (((hash >> 8) % 1000) / 1000 - 0.5) * 6;
          ribbonMeta.push({ s, i, isAccent, accentIdx, jitterA, jitterR });
        }
      }
    }

    let homeDots = [];
    let formationBraces = [];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildScatterAndBraces = () => {
      if (variant !== 'codeMorph') return;

      homeDots = [];
      const cell = width < 640 ? 32 : 29;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = ((r * 131 + c * 73 + 19) * 2654435761) >>> 0;
          const hx = (c + 0.14 + ((h % 720) / 1000)) * cell;
          const hy = (r + 0.14 + (((h >> 10) % 720) / 1000)) * cell;
          if (hx > width || hy > height) continue;

          // Distinct slow drift frequencies & amplitudes per particle so the field glides organically
          const speedX = 0.28 + ((h >> 3) % 40) / 100; // 0.28 - 0.68 rad/s
          const speedY = 0.24 + ((h >> 7) % 40) / 100; // 0.24 - 0.64 rad/s
          const ampX = 14 + ((h >> 11) % 16);          // 14px - 29px slow wander
          const ampY = 14 + ((h >> 15) % 16);          // 14px - 29px slow wander

          homeDots.push({
            hx,
            hy,
            baseR: 0.9 + ((h >> 20) % 45) / 100,
            activeR: 1.3 + ((h >> 16) % 60) / 100,
            colorIdx: h % 4,
            phaseX: ((h >> 6) % 628) / 100,
            phaseY: ((h >> 12) % 628) / 100,
            speedX,
            speedY,
            ampX,
            ampY,
            ox: 0,
            oy: 0,
          });
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.4;
      const isDesktop = width >= 960;
      const spreadX = isDesktop ? Math.min(width * 0.38, 475) : width * 0.39;
      const symHalfW = isDesktop ? Math.min(width * 0.078, 96) : width * 0.085;
      const symHalfH = isDesktop ? Math.min(height * 0.26, 175) : Math.min(height * 0.2, 125);
      const bandPx = isDesktop ? 10.5 : 7.5;
      const braceCount = isDesktop ? 210 : 120;

      const braceTargets = [
        ...sampleSymbolPixels(LEFT_BRACE, braceCount, cx - spreadX, cy, symHalfW, symHalfH, bandPx, 307),
        ...sampleSymbolPixels(RIGHT_BRACE, braceCount, cx + spreadX, cy, symHalfW, symHalfH, bandPx, 419),
      ];

      formationBraces = assignNearestDots(homeDots, braceTargets);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScatterAndBraces();
    };

    const drawCodeMorph = (timeMs) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const baseRgb = isDark ? [180, 192, 210] : [35, 42, 54];
      const accents = isDark ? ACCENT_COLORS_DARK : ACCENT_COLORS_LIGHT;
      const baseScatterAlpha = isDark ? 0.25 : 0.28;

      const t = timeMs * 0.001;

      // 13.5-second calm curly-brace `{  }` cycle:
      //   0.0s - 2.2s : Free slow-drifting scattered particles
      //   2.2s - 5.4s : Slowly gather & turn blue into `{  }` (3.2s slow form)
      //   5.4s - 10.2s: Hold `{  }` while gently flowing/rippling (4.8s living hold)
      //  10.2s - 13.0s: Slowly scatter back out into the drifting field (2.8s release)
      //  13.0s - 13.5s: Free slow-drifting scattered particles
      const sub = reduceMotion ? 7.0 : t % 13.5;

      let phaseMode = 'scatter';
      let rawProgress = 0;

      if (sub < 2.2) {
        phaseMode = 'scatter';
        rawProgress = 0;
      } else if (sub < 5.4) {
        phaseMode = 'forming';
        rawProgress = (sub - 2.2) / 3.2;
      } else if (sub < 10.2) {
        phaseMode = 'hold';
        rawProgress = 1;
      } else if (sub < 13.0) {
        phaseMode = 'releasing';
        rawProgress = (sub - 10.2) / 2.8;
      } else {
        phaseMode = 'scatter';
        rawProgress = 0;
      }

      const isDesktop = width >= 960;

      for (let i = 0; i < homeDots.length; i++) {
        const dot = homeDots[i];
        const target = formationBraces[i];

        // Continuous slow organic wandering + gentle wave current when scattered
        const wanderX =
          Math.sin(t * dot.speedX + dot.phaseX) * dot.ampX +
          Math.cos(t * 0.22 + dot.hy * 0.01) * 10;
        const wanderY =
          Math.cos(t * dot.speedY + dot.phaseY) * dot.ampY +
          Math.sin(t * 0.19 + dot.hx * 0.01) * 10;

        const scatteredX = dot.hx + wanderX;
        const scatteredY = dot.hy + wanderY;

        let gather = 0;
        if (target) {
          if (phaseMode === 'hold') {
            gather = 1;
          } else if (phaseMode === 'forming') {
            const local = Math.max(
              0,
              Math.min(1, (rawProgress - target.delay) / (1 - target.delay))
            );
            gather = easeInOutQuint(local);
          } else if (phaseMode === 'releasing') {
            const local = Math.max(
              0,
              Math.min(1, (rawProgress - target.delay * 0.6) / (1 - target.delay * 0.6))
            );
            gather = 1 - easeInOutQuint(local);
          }
        }

        let anchorX = scatteredX;
        let anchorY = scatteredY;

        if (target && gather > 0.0001) {
          // Even when locked into `{` or `}`, keep a slow living drift/wave along the brace!
          const braceFlowX =
            Math.sin(t * 0.9 + dot.phaseX + target.ty * 0.018) * 3.8;
          const braceFlowY =
            Math.cos(t * 0.8 + dot.phaseY + target.tx * 0.015) * 4.4;

          const formedX = target.tx + braceFlowX;
          const formedY = target.ty + braceFlowY;

          anchorX = scatteredX + (formedX - scatteredX) * gather;
          anchorY = scatteredY + (formedY - scatteredY) * gather;
        }

        // Interactive cursor yield
        if (pointer.active) {
          const dx = anchorX + dot.ox - pointer.x;
          const dy = anchorY + dot.oy - pointer.y;
          const d2 = dx * dx + dy * dy;
          const rad = 110;
          if (d2 < rad * rad && d2 > 0.5) {
            const d = Math.sqrt(d2);
            const force = (1 - d / rad) * 4.2;
            dot.ox += (dx / d) * force;
            dot.oy += (dy / d) * force;
          }
        }
        dot.ox *= 0.9;
        dot.oy *= 0.9;

        const px = anchorX + dot.ox;
        const py = anchorY + dot.oy;

        const radius = dot.baseR + (dot.activeR - dot.baseR) * gather;
        const accent = accents[dot.colorIdx];
        const r = Math.round(baseRgb[0] + (accent[0] - baseRgb[0]) * gather);
        const g = Math.round(baseRgb[1] + (accent[1] - baseRgb[1]) * gather);
        const b = Math.round(baseRgb[2] + (accent[2] - baseRgb[2]) * gather);

        const targetPeakAlpha = isDesktop ? (isDark ? 0.86 : 0.82) : 0.48;
        const alpha = Math.min(
          1,
          (baseScatterAlpha + (targetPeakAlpha - baseScatterAlpha) * gather) * intensity
        );

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawRibbon = (timeMs) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const baseRgb = isDark ? [226, 232, 240] : [51, 65, 85];
      const accents = isDark ? ACCENT_COLORS_DARK : ACCENT_COLORS_LIGHT;

      const t = timeMs * 0.001;
      const cx = width * 0.5;
      const cy = height * 0.5;

      const rx = Math.min(width * 0.45, 640);
      const ry = Math.min(height * 0.41, 310);
      const ribbonThick = Math.min(width, height) * 0.085;

      for (let idx = 0; idx < ribbonMeta.length; idx++) {
        const { s, i, isAccent, accentIdx, jitterA, jitterR } = ribbonMeta[idx];

        const theta = (i / STEPS) * Math.PI * 2 + jitterA + t * 0.045;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const sqX = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.82);
        const sqY = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.86);

        const wave =
          1 +
          0.065 * Math.sin(3 * theta + t * 0.55) +
          0.045 * Math.cos(4 * theta - t * 0.42) +
          0.03 * Math.sin(2 * theta - t * 0.3);

        const phi = (s / STREAMS) * Math.PI * 2 + 2.5 * theta - t * 0.65;
        const tubeOffset = Math.cos(phi) * ribbonThick + jitterR;
        const depthZ = Math.sin(phi);

        let px = cx + sqX * rx * wave + cosT * tubeOffset;
        let py =
          cy +
          sqY * ry * wave +
          sinT * tubeOffset * 0.88 +
          Math.sin(phi * 1.5 + theta) * (ribbonThick * 0.22);

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distSq = dx * dx + dy * dy;
          const maxR = 140;
          if (distSq < maxR * maxR && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / maxR) * 16;
            px += (dx / dist) * push;
            py += (dy / dist) * push;
          }
        }

        const depthNorm = (depthZ + 1) * 0.5;
        const radius = (isAccent ? 1.3 : 0.95) + depthNorm * (isAccent ? 1.0 : 0.75);
        const baseAlpha = isDark
          ? isAccent
            ? 0.42 + depthNorm * 0.45
            : 0.11 + depthNorm * 0.3
          : isAccent
            ? 0.36 + depthNorm * 0.42
            : 0.1 + depthNorm * 0.24;

        const alpha = Math.min(1, baseAlpha * intensity);
        const rgb = isAccent ? accents[accentIdx] : baseRgb;

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawJourneyStream = (timeMs) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const baseRgb = isDark ? [226, 232, 240] : [51, 65, 85];
      const accents = isDark ? ACCENT_COLORS_DARK : ACCENT_COLORS_LIGHT;

      const t = timeMs * 0.001;
      const cx = width * 0.5;
      const cy = height * 0.5;

      // Wide figure-8 / infinity S-curve ribbon weaving across the Journey Hero
      const rx = Math.min(width * 0.47, 680);
      const ry = Math.min(height * 0.36, 270);
      const ribbonThick = Math.min(width, height) * 0.078;

      for (let idx = 0; idx < ribbonMeta.length; idx++) {
        const { s, i, isAccent, accentIdx, jitterA, jitterR } = ribbonMeta[idx];

        const u = (i / STEPS) * Math.PI * 2 + jitterA + t * 0.05;

        // Lissajous figure-8 / flowing infinity curve (distinct from Contact's closed stadium loop)
        const baseX = cx + Math.cos(u) * rx;
        const baseY =
          cy +
          Math.sin(2 * u + 0.4 + Math.sin(t * 0.32) * 0.3) * ry +
          Math.sin(u - t * 0.38) * (ry * 0.22);

        // 3D twisted ribbon cross-section around the figure-8 path
        const phi = (s / STREAMS) * Math.PI * 2 + 2.0 * u - t * 0.6;
        const tubeX = Math.cos(phi) * (ribbonThick * 0.55) + jitterR * 0.6;
        const tubeY = Math.sin(phi * 1.2 + u) * ribbonThick + jitterR;
        const depthZ = Math.sin(phi);

        let px = baseX + tubeX;
        let py = baseY + tubeY;

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distSq = dx * dx + dy * dy;
          const maxR = 145;
          if (distSq < maxR * maxR && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / maxR) * 18;
            px += (dx / dist) * push;
            py += (dy / dist) * push;
          }
        }

        // Soft attenuation directly behind the left headline block so display text stays crisp
        const textDx = (px - width * 0.3) / Math.max(220, width * 0.26);
        const textDy = (py - height * 0.46) / Math.max(150, height * 0.26);
        const textDist = Math.hypot(textDx, textDy);
        const textMask = textDist < 1 ? 0.35 + 0.65 * textDist : 1;

        const depthNorm = (depthZ + 1) * 0.5;
        const radius = (isAccent ? 1.3 : 0.95) + depthNorm * (isAccent ? 1.05 : 0.78);
        const baseAlpha = isDark
          ? isAccent
            ? 0.44 + depthNorm * 0.46
            : 0.12 + depthNorm * 0.32
          : isAccent
            ? 0.38 + depthNorm * 0.44
            : 0.1 + depthNorm * 0.26;

        const alpha = Math.min(1, baseAlpha * textMask * intensity);
        const rgb = isAccent ? accents[accentIdx] : baseRgb;

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawFrame = (now) => {
      if (!width || !height) return;
      if (variant === 'codeMorph') {
        drawCodeMorph(now);
      } else if (variant === 'journeyStream') {
        drawJourneyStream(now);
      } else {
        drawRibbon(now);
      }
    };

    const loop = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reduceMotion) {
        drawFrame(7000);
        return;
      }
      if (rafId === null && isVisible) {
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();
    startLoop();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) drawFrame(7000);
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const parent = canvas.parentElement;
    const onMove = (e) => {
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    parent?.addEventListener('pointermove', onMove, { passive: true });
    parent?.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      parent?.removeEventListener('pointermove', onMove);
      parent?.removeEventListener('pointerleave', onLeave);
    };
  }, [variant, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
