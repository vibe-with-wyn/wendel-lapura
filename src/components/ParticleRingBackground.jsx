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
    const u = (i + 0.3 + ((hash % 1000) / 1000) * 0.4) / count;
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

// Small coding symbol templates normalized to [-1, 1]
const SMALL_CODE_SYMBOLS = [
  // </>
  [
    [
      [-0.48, -0.42],
      [-0.95, 0],
      [-0.48, 0.42],
    ],
    [
      [-0.18, 0.6],
      [0.18, -0.6],
    ],
    [
      [0.48, -0.42],
      [0.95, 0],
      [0.48, 0.42],
    ],
  ],
  // {}
  [
    [
      [-0.24, -0.7],
      [-0.46, -0.7],
      [-0.56, -0.58],
      [-0.56, -0.14],
      [-0.78, 0],
      [-0.56, 0.14],
      [-0.56, 0.58],
      [-0.46, 0.7],
      [-0.24, 0.7],
    ],
    [
      [0.24, -0.7],
      [0.46, -0.7],
      [0.56, -0.58],
      [0.56, -0.14],
      [0.78, 0],
      [0.56, 0.14],
      [0.56, 0.58],
      [0.46, 0.7],
      [0.24, 0.7],
    ],
  ],
  // []
  [
    [
      [-0.26, -0.68],
      [-0.64, -0.68],
      [-0.64, 0.68],
      [-0.26, 0.68],
    ],
    [
      [0.26, -0.68],
      [0.64, -0.68],
      [0.64, 0.68],
      [0.26, 0.68],
    ],
  ],
  // ()
  [
    [
      [-0.3, -0.68],
      [-0.56, -0.36],
      [-0.64, 0],
      [-0.56, 0.36],
      [-0.3, 0.68],
    ],
    [
      [0.3, -0.68],
      [0.56, -0.36],
      [0.64, 0],
      [0.56, 0.36],
      [0.3, 0.68],
    ],
  ],
  // =>
  [
    [
      [-0.8, -0.18],
      [0.08, -0.18],
    ],
    [
      [-0.8, 0.18],
      [0.08, 0.18],
    ],
    [
      [0.24, -0.46],
      [0.86, 0],
      [0.24, 0.46],
    ],
  ],
  // !=
  [
    [
      [-0.66, -0.6],
      [-0.66, 0.14],
    ],
    [
      [-0.66, 0.4],
      [-0.66, 0.58],
    ],
    [
      [-0.22, -0.18],
      [0.78, -0.18],
    ],
    [
      [-0.22, 0.18],
      [0.78, 0.18],
    ],
  ],
  // //
  [
    [
      [-0.48, 0.64],
      [-0.02, -0.64],
    ],
    [
      [0.08, 0.64],
      [0.54, -0.64],
    ],
  ],
  // #
  [
    [
      [-0.28, -0.66],
      [-0.44, 0.66],
    ],
    [
      [0.44, -0.66],
      [0.28, 0.66],
    ],
    [
      [-0.74, -0.22],
      [0.74, -0.22],
    ],
    [
      [-0.74, 0.22],
      [0.74, 0.22],
    ],
  ],
];

function rotatePolylines(polylines, angle) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  return polylines.map((line) =>
    line.map(([x, y]) => [x * cosA - y * sinA, x * sinA + y * cosA])
  );
}

/**
 * Generate N small coding symbols (`</>`, `{}`, `[]`, `()`, `=>`, `!=`, `//`, `#`)
 * positioned strictly along open left, right, top, and bottom edge zones so they
 * frame the Hero cleanly without overlapping text or the center portrait.
 */
function generateRandomFormations(homeDots, width, height, cycleIdx, sessionSeed) {
  const isDesktop = width >= 960;
  const count = isDesktop ? 5 : 3;

  let rng = (cycleIdx * 1103515245 + sessionSeed * 2654435761 + 12345) >>> 0;
  const nextRand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };

  const margin = isDesktop ? 56 : 36;
  const outerFlank = Math.max(0, (width - 1280) * 0.5);

  // Edge-only safe zones clear of the top headline, side text columns, buttons, location, and portrait
  const zones = isDesktop
    ? [
        // Top-left edge corner
        {
          minX: margin,
          maxX: Math.max(margin + 30, width * 0.13),
          minY: margin,
          maxY: Math.max(margin + 20, height * 0.25),
        },
        // Top-right edge corner
        {
          minX: Math.min(width - margin - 30, width * 0.87),
          maxX: width - margin,
          minY: margin,
          maxY: Math.max(margin + 20, height * 0.25),
        },
        // Bottom-left edge (below left role column)
        {
          minX: Math.max(margin + 10, width * 0.06),
          maxX: width * 0.28,
          minY: height * 0.81,
          maxY: Math.max(height * 0.84, height - margin),
        },
        // Bottom-right edge (between portrait and bottom-right location label)
        {
          minX: width * 0.67,
          maxX: Math.max(width * 0.72, Math.min(width - 230, width * 0.79)),
          minY: height * 0.82,
          maxY: Math.max(height * 0.85, height - margin),
        },
        // Left edge flank (outer margin on wide screens, upper-left gap on standard laptops)
        outerFlank >= 96
          ? {
              minX: margin,
              maxX: Math.max(margin + 16, outerFlank - 24),
              minY: height * 0.38,
              maxY: height * 0.72,
            }
          : {
              minX: margin,
              maxX: Math.max(margin + 24, width * 0.16),
              minY: height * 0.32,
              maxY: height * 0.39,
            },
        // Right edge flank (outer margin on wide screens, upper-right gap on standard laptops)
        outerFlank >= 96
          ? {
              minX: Math.min(width - margin - 16, width - outerFlank + 24),
              maxX: width - margin,
              minY: height * 0.38,
              maxY: height * 0.72,
            }
          : {
              minX: Math.min(width - margin - 24, width * 0.84),
              maxX: width - margin,
              minY: height * 0.32,
              maxY: height * 0.39,
            },
      ]
    : [
        // Mobile/tablet upper-left edge flanking the portrait
        {
          minX: margin,
          maxX: Math.max(margin + 12, width * 0.15),
          minY: height * 0.21,
          maxY: height * 0.34,
        },
        // Mobile/tablet upper-right edge flanking the portrait
        {
          minX: Math.min(width - margin - 12, width * 0.85),
          maxX: width - margin,
          minY: height * 0.21,
          maxY: height * 0.34,
        },
        // Mobile/tablet mid-left edge beside portrait
        {
          minX: margin,
          maxX: Math.max(margin + 10, width * 0.14),
          minY: height * 0.41,
          maxY: height * 0.51,
        },
        // Mobile/tablet mid-right edge beside portrait
        {
          minX: Math.min(width - margin - 10, width * 0.86),
          maxX: width - margin,
          minY: height * 0.41,
          maxY: height * 0.51,
        },
      ];

  // Shuffle safe edge zones each cycle so placements stay varied across all edges
  const zoneOrder = zones.map((_, i) => i);
  for (let i = zoneOrder.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [zoneOrder[i], zoneOrder[j]] = [zoneOrder[j], zoneOrder[i]];
  }

  const centers = [];
  for (let i = 0; i < Math.min(count, zoneOrder.length); i++) {
    const z = zones[zoneOrder[i]];
    const minX = Math.min(z.minX, z.maxX);
    const maxX = Math.max(z.minX, z.maxX);
    const minY = Math.min(z.minY, z.maxY);
    const maxY = Math.max(z.minY, z.maxY);
    centers.push({
      x: minX + nextRand() * Math.max(1, maxX - minX),
      y: minY + nextRand() * Math.max(1, maxY - minY),
    });
  }

  // Shuffle symbol indices per cycle so each cycle renders varied coding symbols
  const symbolPool = SMALL_CODE_SYMBOLS.map((_, i) => i);
  for (let i = symbolPool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [symbolPool[i], symbolPool[j]] = [symbolPool[j], symbolPool[i]];
  }

  const allTargets = [];
  for (let idx = 0; idx < centers.length; idx++) {
    const symbolIdx = symbolPool[idx % symbolPool.length];
    // Gentle subtle tilt (-8° to +8°) so coding glyphs stay legible
    const angle = (nextRand() - 0.5) * 0.28;
    const halfSize = isDesktop
      ? 32 + nextRand() * 14 // 32px - 46px crisp edge symbols
      : 22 + nextRand() * 8;
    const ptsCount = isDesktop ? 74 : 50;
    const bandPx = isDesktop ? 1.5 : 1.3;
    const tilted = rotatePolylines(SMALL_CODE_SYMBOLS[symbolIdx], angle);

    const pts = sampleSymbolPixels(
      tilted,
      ptsCount,
      centers[idx].x,
      centers[idx].y,
      halfSize,
      halfSize,
      bandPx,
      cycleIdx * 97 + idx * 31
    );
    for (const p of pts) {
      allTargets.push(p);
    }
  }

  return assignNearestDots(homeDots, allTargets);
}

/**
 * Supports:
 * - variant="codeMorph" (Hero): Continuously slow-drifting fine scattered particles that
 *   periodically condense into small Google-Blue geometric clusters at random positions across
 *   the background, shimmer gently while formed, and drift back into the field.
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

    const sessionSeed = Math.floor(Math.random() * 100000);
    let homeDots = [];
    let activeFormations = [];
    let lastCycleIdx = -1;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false, dragging: false };
    const ripples = [];

    const buildScatterDots = () => {
      if (variant !== 'codeMorph') return;

      homeDots = [];
      const cell = width < 640 ? 28 : 26;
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
            baseR: 0.85 + ((h >> 20) % 35) / 100,
            activeR: 1.35 + ((h >> 16) % 45) / 100,
            colorIdx: h % 4,
            phaseX: ((h >> 6) % 628) / 100,
            phaseY: ((h >> 12) % 628) / 100,
            speedX,
            speedY,
            ampX,
            ampY,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
          });
        }
      }

      lastCycleIdx = -1;
      activeFormations = generateRandomFormations(homeDots, width, height, 0, sessionSeed);
      lastCycleIdx = 0;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScatterDots();
    };

    const drawCodeMorph = (timeMs) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const baseRgb = isDark ? [180, 192, 210] : [24, 34, 52];
      const accents = isDark ? ACCENT_COLORS_DARK : ACCENT_COLORS_LIGHT;
      const baseScatterAlpha = isDark ? 0.22 : 0.38;

      const t = timeMs * 0.001;
      const CYCLE_SEC = 10.5;
      const cycleIdx = reduceMotion ? 0 : Math.floor(t / CYCLE_SEC);

      if (cycleIdx !== lastCycleIdx) {
        lastCycleIdx = cycleIdx;
        activeFormations = generateRandomFormations(homeDots, width, height, cycleIdx, sessionSeed);
      }

      // 10.5-second cycle per randomized set of small formations:
      //   0.0s - 1.4s : Free slow-drifting fine scattered particles
      //   1.4s - 4.0s : Gather & turn blue into small random geometric clusters
      //   4.0s - 7.6s : Living shimmer hold while drifting softly
      //   7.6s - 10.0s: Release back into the drifting particle field
      //  10.0s - 10.5s: Free drift before next random cycle
      const sub = reduceMotion ? 5.2 : t % CYCLE_SEC;

      let phaseMode = 'scatter';
      let rawProgress = 0;

      if (sub < 1.4) {
        phaseMode = 'scatter';
        rawProgress = 0;
      } else if (sub < 4.0) {
        phaseMode = 'forming';
        rawProgress = (sub - 1.4) / 2.6;
      } else if (sub < 7.6) {
        phaseMode = 'hold';
        rawProgress = 1;
      } else if (sub < 10.0) {
        phaseMode = 'releasing';
        rawProgress = (sub - 7.6) / 2.4;
      } else {
        phaseMode = 'scatter';
        rawProgress = 0;
      }

      // Advance expanding liquid drag ripples
      for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
        ripples[rIdx].radius += 5.2;
        ripples[rIdx].strength *= 0.94;
        if (ripples[rIdx].strength < 0.04 || ripples[rIdx].radius > 340) {
          ripples.splice(rIdx, 1);
        }
      }

      const isDesktop = width >= 960;

      for (let i = 0; i < homeDots.length; i++) {
        const dot = homeDots[i];
        const target = activeFormations[i];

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
          // Subtle living shimmer on formed coding symbols without blurring glyph strokes
          const clusterFlowX =
            Math.sin(t * 0.9 + dot.phaseX + target.ty * 0.024) * 0.85;
          const clusterFlowY =
            Math.cos(t * 0.8 + dot.phaseY + target.tx * 0.022) * 0.95;

          const formedX = target.tx + clusterFlowX;
          const formedY = target.ty + clusterFlowY;

          anchorX = scatteredX + (formedX - scatteredX) * gather;
          anchorY = scatteredY + (formedY - scatteredY) * gather;
        }

        // Viscous cursor hover & liquid drag distortion
        let rippleGlow = 0;
        if (pointer.active) {
          const dx = anchorX + dot.ox - pointer.x;
          const dy = anchorY + dot.oy - pointer.y;
          const d2 = dx * dx + dy * dy;
          const rad = pointer.dragging ? 175 : 105;
          if (d2 < rad * rad && d2 > 0.5) {
            const d = Math.sqrt(d2);
            const falloff = 1 - d / rad;
            if (pointer.dragging) {
              // Fluid vortex + directional drag wake
              const radialForce = falloff * 3.8;
              const swirl = falloff * 2.4;
              dot.vx += (dx / d) * radialForce - (dy / d) * swirl + pointer.vx * falloff * 0.28;
              dot.vy += (dy / d) * radialForce + (dx / d) * swirl + pointer.vy * falloff * 0.28;
              rippleGlow = Math.max(rippleGlow, falloff * 0.85);
            } else {
              const force = falloff * 3.6;
              dot.ox += (dx / d) * force;
              dot.oy += (dy / d) * force;
            }
          }
        }

        // Propagating liquid ripple waves spawned along drag path
        for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
          const rp = ripples[rIdx];
          const rdx = anchorX + dot.ox - rp.x;
          const rdy = anchorY + dot.oy - rp.y;
          const dist = Math.hypot(rdx, rdy);
          const band = Math.abs(dist - rp.radius);
          if (band < 48 && dist > 1) {
            const wave = Math.cos((band / 48) * (Math.PI * 0.5)) * rp.strength;
            dot.vx += (rdx / dist) * wave * 1.9;
            dot.vy += (rdy / dist) * wave * 1.9;
            rippleGlow = Math.max(rippleGlow, Math.min(1, wave * 0.75));
          }
        }

        dot.ox += dot.vx;
        dot.oy += dot.vy;
        dot.vx *= 0.86;
        dot.vy *= 0.86;
        dot.ox *= 0.91;
        dot.oy *= 0.91;

        const px = anchorX + dot.ox;
        const py = anchorY + dot.oy;

        const colorMix = Math.min(1, gather + rippleGlow * (1 - gather));
        const radius =
          (dot.baseR + (dot.activeR - dot.baseR) * colorMix) * (isDark ? 1 : 1.18);
        const accent = accents[dot.colorIdx];
        const r = Math.round(baseRgb[0] + (accent[0] - baseRgb[0]) * colorMix);
        const g = Math.round(baseRgb[1] + (accent[1] - baseRgb[1]) * colorMix);
        const b = Math.round(baseRgb[2] + (accent[2] - baseRgb[2]) * colorMix);

        const targetPeakAlpha = isDesktop
          ? isDark
            ? 0.96
            : 0.98
          : isDark
            ? 0.8
            : 0.86;
        const alpha = Math.min(
          1,
          (baseScatterAlpha + (targetPeakAlpha - baseScatterAlpha) * colorMix) * intensity
        );

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      pointer.vx *= 0.78;
      pointer.vy *= 0.78;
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
        const radius =
          ((isAccent ? 1.3 : 0.95) + depthNorm * (isAccent ? 1.0 : 0.75)) * (isDark ? 1 : 1.12);
        const baseAlpha = isDark
          ? isAccent
            ? 0.42 + depthNorm * 0.45
            : 0.11 + depthNorm * 0.3
          : isAccent
            ? 0.5 + depthNorm * 0.44
            : 0.2 + depthNorm * 0.34;

        const alpha = Math.min(1, baseAlpha * intensity);
        const rgb = isAccent ? accents[accentIdx] : baseRgb;

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      pointer.vx *= 0.78;
      pointer.vy *= 0.78;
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
        const radius =
          ((isAccent ? 1.3 : 0.95) + depthNorm * (isAccent ? 1.05 : 0.78)) * (isDark ? 1 : 1.12);
        const baseAlpha = isDark
          ? isAccent
            ? 0.44 + depthNorm * 0.46
            : 0.12 + depthNorm * 0.32
          : isAccent
            ? 0.52 + depthNorm * 0.44
            : 0.2 + depthNorm * 0.34;

        const alpha = Math.min(1, baseAlpha * textMask * intensity);
        const rgb = isAccent ? accents[accentIdx] : baseRgb;

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      pointer.vx *= 0.78;
      pointer.vy *= 0.78;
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
    const onDown = (e) => {
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.active = true;
      pointer.dragging = true;
      ripples.push({ x: pointer.x, y: pointer.y, radius: 10, strength: 1.0 });
      if (ripples.length > 8) ripples.shift();
    };
    const onMove = (e) => {
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      pointer.vx = pointer.active ? Math.max(-24, Math.min(24, nx - pointer.x)) : 0;
      pointer.vy = pointer.active ? Math.max(-24, Math.min(24, ny - pointer.y)) : 0;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;

      if (pointer.dragging && Math.hypot(pointer.vx, pointer.vy) > 6) {
        const last = ripples[ripples.length - 1];
        if (!last || Math.hypot(nx - last.x, ny - last.y) > 42) {
          ripples.push({ x: nx, y: ny, radius: 8, strength: 0.9 });
          if (ripples.length > 8) ripples.shift();
        }
      }
    };
    const onUp = () => {
      pointer.dragging = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.dragging = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    parent?.addEventListener('pointerdown', onDown, { passive: true });
    parent?.addEventListener('pointermove', onMove, { passive: true });
    parent?.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      parent?.removeEventListener('pointerdown', onDown);
      parent?.removeEventListener('pointermove', onMove);
      parent?.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [variant, intensity]);

  return (
    <canvas
      ref={canvasRef}
      data-particle-bg={variant === 'codeMorph' ? 'true' : undefined}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
