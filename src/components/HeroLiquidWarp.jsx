import { useEffect, useRef } from 'react';

const SIM_WIDTH = 256;
const SIM_HEIGHT = 144;

const QUAD_VERT_SRC = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Adds a smooth aspect-corrected fluid velocity splat + subtle curl along cursor wipe
const SPLAT_FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D u_target;
  uniform vec2 u_point;
  uniform vec2 u_delta;
  uniform float u_radius;
  uniform float u_aspect;
  in vec2 v_uv;
  out vec4 outColor;

  void main() {
    vec2 base = texture(u_target, v_uv).rg;
    vec2 diff = v_uv - u_point;
    diff.x *= u_aspect;
    float d2 = dot(diff, diff);
    float r2 = u_radius * u_radius;
    float w = exp(-d2 / max(r2, 1e-6));

    // Tangential swirl component gives organic wet-paint wipe folds
    vec2 perp = vec2(-diff.y, diff.x);
    float speed = length(u_delta);
    vec2 swirl = perp * (speed * 1.35 * w);
    vec2 impulse = u_delta * w + swirl;

    outColor = vec4(base + impulse, 0.0, 1.0);
  }
`;

// Advects the fluid velocity field itself, diffuses smoothly like thick liquid, and decays
const ADVECT_VEL_FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D u_vel;
  uniform vec2 u_texel;
  uniform float u_advect;
  uniform float u_decay;
  in vec2 v_uv;
  out vec4 outColor;

  void main() {
    vec2 v = texture(u_vel, v_uv).rg;
    vec2 backUv = clamp(v_uv - v * u_advect, 0.0, 1.0);
    vec2 advected = texture(u_vel, backUv).rg;

    vec2 n = texture(u_vel, backUv + vec2(0.0, u_texel.y)).rg;
    vec2 s = texture(u_vel, backUv - vec2(0.0, u_texel.y)).rg;
    vec2 e = texture(u_vel, backUv + vec2(u_texel.x, 0.0)).rg;
    vec2 w = texture(u_vel, backUv - vec2(u_texel.x, 0.0)).rg;
    vec2 smoothed = mix(advected, (n + s + e + w) * 0.25, 0.22);

    outColor = vec4(smoothed * u_decay, 0.0, 1.0);
  }
`;

// Self-advects cumulative pixel wipe displacement and monotonically relaxes (zero bounce)
const ADVECT_DISP_FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D u_disp;
  uniform sampler2D u_vel;
  uniform vec2 u_texel;
  uniform float u_advect;
  uniform float u_push;
  uniform float u_decay;
  in vec2 v_uv;
  out vec4 outColor;

  void main() {
    vec2 v = texture(u_vel, v_uv).rg;
    vec2 backUv = clamp(v_uv - v * u_advect, 0.0, 1.0);
    vec2 d = texture(u_disp, backUv).rg;

    vec2 n = texture(u_disp, backUv + vec2(0.0, u_texel.y)).rg;
    vec2 s = texture(u_disp, backUv - vec2(0.0, u_texel.y)).rg;
    vec2 e = texture(u_disp, backUv + vec2(u_texel.x, 0.0)).rg;
    vec2 w = texture(u_disp, backUv - vec2(u_texel.x, 0.0)).rg;
    vec2 smoothDisp = mix(d, (n + s + e + w) * 0.25, 0.14);

    // Taper smoothly near canvas edges so borders stay clean
    vec2 edge = smoothstep(vec2(0.0), vec2(0.035), v_uv) *
                smoothstep(vec2(0.0), vec2(0.035), 1.0 - v_uv);
    float edgeMask = edge.x * edge.y;

    vec2 nextDisp = (smoothDisp * u_decay + v * u_push) * edgeMask;
    outColor = vec4(clamp(nextDisp, vec2(-0.55), vec2(0.55)), 0.0, 1.0);
  }
`;

// Samples Hero with directional wipe-smudge + local liquid blur proportional to warp intensity
const COMPOSITE_FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D u_heroTex;
  uniform sampler2D u_disp;
  uniform sampler2D u_vel;
  uniform vec2 u_texel;
  in vec2 v_uv;
  out vec4 outColor;

  void main() {
    vec2 disp = texture(u_disp, v_uv).rg;
    vec2 vel = texture(u_vel, v_uv).rg;
    vec2 baseUv = clamp(v_uv - disp, 0.001, 0.999);

    float dispLen = length(disp);
    float velLen = length(vel);
    float smudge = clamp(dispLen * 8.5 + velLen * 5.0, 0.0, 1.0);

    if (smudge < 0.01) {
      outColor = texture(u_heroTex, baseUv);
      return;
    }

    // Wipe direction & orthogonal axis for silky smudged-paint blur
    vec2 motion = disp + vel * 0.65;
    float mLen = max(length(motion), 1e-5);
    vec2 dir = motion / mLen;
    vec2 ortho = vec2(-dir.y, dir.x);

    // Directional smear along the wiped streak + soft lateral liquid blur
    float trailSpan = min(0.055, dispLen * 0.42 + velLen * 0.28);
    vec2 softSpread = u_texel * (smudge * 6.5);

    vec4 acc = vec4(0.0);
    float totalW = 0.0;

    for (int i = -3; i <= 4; i++) {
      float fi = float(i);
      float t = fi / 4.0;
      float w = exp(-0.18 * fi * fi);
      vec2 lat = ortho * (softSpread * sin(fi * 1.7));
      vec2 uvTap = clamp(baseUv + dir * (trailSpan * t * 0.55) + lat, 0.001, 0.999);
      acc += texture(u_heroTex, uvTap) * w;
      totalW += w;
    }

    // Blend subtle soft radial mist at peak wipe intensity
    vec4 blurPass = (
      texture(u_heroTex, clamp(baseUv + vec2(softSpread.x, 0.0), 0.001, 0.999)) +
      texture(u_heroTex, clamp(baseUv - vec2(softSpread.x, 0.0), 0.001, 0.999)) +
      texture(u_heroTex, clamp(baseUv + vec2(0.0, softSpread.y), 0.001, 0.999)) +
      texture(u_heroTex, clamp(baseUv - vec2(0.0, softSpread.y), 0.001, 0.999))
    ) * 0.25;

    vec4 directional = acc / totalW;
    outColor = mix(directional, blurPass, smudge * 0.35);
  }
`;

function buildProgram(gl, vertSrc, fragSrc) {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  gl.shaderSource(vs, vertSrc);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.shaderSource(fs, fragSrc);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'a_pos');
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createFBO(gl, width, height) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return null;
  }

  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  return { fbo, tex };
}

function createPingPongFBO(gl, width, height) {
  let read = createFBO(gl, width, height);
  let write = createFBO(gl, width, height);
  if (!read || !write) return null;

  return {
    get read() {
      return read;
    },
    get write() {
      return write;
    },
    swap() {
      const tmp = read;
      read = write;
      write = tmp;
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, read.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    destroy() {
      gl.deleteFramebuffer(read.fbo);
      gl.deleteTexture(read.tex);
      gl.deleteFramebuffer(write.fbo);
      gl.deleteTexture(write.tex);
    },
  };
}

function drawLucideIcon(ctx, name, rect, sectionRect, color) {
  const x = rect.left - sectionRect.left;
  const y = rect.top - sectionRect.top;
  const sx = rect.width / 24;
  const sy = rect.height / 24;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  if (name === 'arrow-right') {
    ctx.moveTo(5, 12);
    ctx.lineTo(19, 12);
    ctx.moveTo(12, 5);
    ctx.lineTo(19, 12);
    ctx.lineTo(12, 19);
  } else if (name === 'file-down') {
    ctx.moveTo(15, 2);
    ctx.lineTo(6, 2);
    ctx.lineTo(6, 22);
    ctx.lineTo(18, 22);
    ctx.lineTo(18, 5);
    ctx.closePath();
    ctx.moveTo(12, 18);
    ctx.lineTo(12, 12);
    ctx.moveTo(9, 15);
    ctx.lineTo(12, 18);
    ctx.lineTo(15, 15);
  } else if (name === 'map-pin') {
    ctx.moveTo(20, 10);
    ctx.bezierCurveTo(20, 15, 12, 22, 12, 22);
    ctx.bezierCurveTo(12, 22, 4, 15, 4, 10);
    ctx.arc(12, 10, 8, Math.PI, 0, false);
    ctx.moveTo(15, 10);
    ctx.arc(12, 10, 3, 0, Math.PI * 2);
  }

  ctx.stroke();
  ctx.restore();
}

function drawDomTextLines(ctx, el, sectionRect, gradientFill = null) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue || '';
    if (!raw.trim()) continue;

    const targetEl = node.parentElement || el;
    const cs = getComputedStyle(targetEl);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const isUppercase = cs.textTransform === 'uppercase';
    const letterSpacing =
      cs.letterSpacing && cs.letterSpacing !== 'normal' ? cs.letterSpacing : '0px';

    ctx.save();
    ctx.font = font;
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = letterSpacing;
    }
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = gradientFill || cs.color;

    const tokens = [];
    const regex = /\S+|\s+/g;
    let match;
    while ((match = regex.exec(raw))) {
      tokens.push({
        text: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }

    const lines = [];
    let currentLine = null;
    const range = document.createRange();

    for (const tok of tokens) {
      if (!tok.text.trim()) {
        if (currentLine) currentLine.pendingSpace += tok.text;
        continue;
      }
      range.setStart(node, tok.start);
      range.setEnd(node, tok.end);
      const rects = range.getClientRects();
      if (!rects.length) continue;

      const r = rects[0];
      const lineKey = Math.round(r.top / 4);
      if (!currentLine || Math.abs(currentLine.key - lineKey) > 1) {
        currentLine = {
          key: lineKey,
          x: r.left,
          top: r.top,
          height: r.height,
          text: tok.text,
          pendingSpace: '',
        };
        lines.push(currentLine);
      } else {
        currentLine.text += currentLine.pendingSpace + tok.text;
        currentLine.pendingSpace = '';
      }
    }

    const metrics = ctx.measureText('Mg');
    const ascent = metrics.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
    const descent = metrics.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;

    for (const ln of lines) {
      const text = isUppercase ? ln.text.toUpperCase() : ln.text;
      const drawX = ln.x - sectionRect.left;
      const drawY =
        ln.top -
        sectionRect.top +
        (ln.height - (ascent + descent)) * 0.5 +
        ascent;
      ctx.fillText(text, drawX, drawY);
    }

    ctx.restore();
  }
}

function captureHeroSnapshot(sectionEl, targetCanvas, dpr) {
  const sRect = sectionEl.getBoundingClientRect();
  const w = Math.max(1, Math.round(sRect.width));
  const h = Math.max(1, Math.round(sRect.height));

  targetCanvas.width = Math.round(w * dpr);
  targetCanvas.height = Math.round(h * dpr);

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return false;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const isDark = document.documentElement.classList.contains('dark');
  const rootStyle = getComputedStyle(document.documentElement);
  const bgColor =
    rootStyle.getPropertyValue('--bg-primary').trim() ||
    getComputedStyle(document.body).backgroundColor ||
    (isDark ? '#0e0f12' : '#ffffff');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  const glowGrad = ctx.createRadialGradient(w * 0.5, 24, 10, w * 0.5, 24, 360);
  glowGrad.addColorStop(0, isDark ? 'rgba(59, 130, 246, 0.16)' : 'rgba(37, 99, 235, 0.10)');
  glowGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, w, h);

  const particleCanvas = sectionEl.querySelector('canvas[data-particle-bg="true"]');
  if (particleCanvas) {
    ctx.drawImage(particleCanvas, 0, 0, w, h);
  }

  const h1 = sectionEl.querySelector('h1');
  if (h1) {
    const h1Rect = h1.getBoundingClientRect();
    const grad = ctx.createLinearGradient(
      0,
      h1Rect.top - sRect.top,
      0,
      h1Rect.bottom - sRect.top
    );
    const primaryRgb = isDark ? '230, 234, 240' : '32, 33, 36';
    grad.addColorStop(0, `rgba(${primaryRgb}, 1)`);
    grad.addColorStop(0.55, `rgba(${primaryRgb}, 0.6)`);
    grad.addColorStop(1, `rgba(${primaryRgb}, 0)`);

    h1.querySelectorAll('span').forEach((sp) => drawDomTextLines(ctx, sp, sRect, grad));
  }

  const img = sectionEl.querySelector('img[data-liquid-portrait="true"]');
  if (img && img.complete && img.naturalWidth > 0) {
    const iRect = img.getBoundingClientRect();
    const cx = iRect.left - sRect.left + iRect.width * 0.5;
    const cy = iRect.top - sRect.top + iRect.height * 0.65;
    const pGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 180);
    pGlow.addColorStop(0, isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(37, 99, 235, 0.14)');
    pGlow.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = pGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 20;
    ctx.drawImage(
      img,
      iRect.left - sRect.left,
      iRect.top - sRect.top,
      iRect.width,
      iRect.height
    );
    ctx.restore();
  }

  const statusDot = sectionEl.querySelector('[data-liquid-dot="true"]');
  if (statusDot) {
    const dRect = statusDot.getBoundingClientRect();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(
      dRect.left - sRect.left + dRect.width * 0.5,
      dRect.top - sRect.top + dRect.height * 0.5,
      dRect.width * 0.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  sectionEl.querySelectorAll('[data-liquid-btn="true"]').forEach((btn) => {
    const bRect = btn.getBoundingClientRect();
    const cs = getComputedStyle(btn);
    const bx = bRect.left - sRect.left;
    const by = bRect.top - sRect.top;
    const r = Math.min(bRect.height * 0.5, 999);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, by, bRect.width, bRect.height, r);
    ctx.fillStyle = cs.backgroundColor;
    ctx.fill();
    const bw = parseFloat(cs.borderTopWidth) || 0;
    if (bw > 0) {
      ctx.lineWidth = bw;
      ctx.strokeStyle = cs.borderTopColor;
      ctx.stroke();
    }
    ctx.restore();
  });

  sectionEl
    .querySelectorAll('[data-liquid-text="true"]')
    .forEach((el) => drawDomTextLines(ctx, el, sRect));

  sectionEl.querySelectorAll('[data-liquid-icon]').forEach((iconEl) => {
    const iRect = iconEl.getBoundingClientRect();
    const color = getComputedStyle(iconEl).color;
    drawLucideIcon(ctx, iconEl.dataset.liquidIcon, iRect, sRect, color);
  });

  return true;
}

/**
 * WebGL2 Ping-Pong FBO Fluid Wipe Overlay triggered on Hero drag.
 * Uses GPU self-advection + curl velocity fields so cursor drags wipe and smear
 * pixels like wet paint/ink on glass, then smoothly relax back without bounce.
 */
export default function HeroLiquidWarp({ sectionRef, contentRef }) {
  const glCanvasRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const glCanvas = glCanvasRef.current;
    if (!section || !glCanvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const gl = glCanvas.getContext('webgl2', { alpha: false, antialias: true });
    if (!gl) return;

    const floatExt =
      gl.getExtension('EXT_color_buffer_float') ||
      gl.getExtension('EXT_color_buffer_half_float');
    if (!floatExt) return;

    const splatProg = buildProgram(gl, QUAD_VERT_SRC, SPLAT_FRAG_SRC);
    const advectVelProg = buildProgram(gl, QUAD_VERT_SRC, ADVECT_VEL_FRAG_SRC);
    const advectDispProg = buildProgram(gl, QUAD_VERT_SRC, ADVECT_DISP_FRAG_SRC);
    const compositeProg = buildProgram(gl, QUAD_VERT_SRC, COMPOSITE_FRAG_SRC);
    if (!splatProg || !advectVelProg || !advectDispProg || !compositeProg) return;

    const velFBO = createPingPongFBO(gl, SIM_WIDTH, SIM_HEIGHT);
    const dispFBO = createPingPongFBO(gl, SIM_WIDTH, SIM_HEIGHT);
    if (!velFBO || !dispFBO) return;

    const vao = gl.createVertexArray();
    const quadBuf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const heroTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, heroTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const snapshotCanvas = document.createElement('canvas');

    let width = 1;
    let height = 1;
    let dpr = 1;
    let activeWarp = false;
    let energy = 0;
    let rafId = null;

    const pointer = {
      down: false,
      dragging: false,
      downX: 0,
      downY: 0,
      lastX: 0,
      lastY: 0,
      dist: 0,
    };

    const syncViewport = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      glCanvas.width = Math.round(width * dpr);
      glCanvas.height = Math.round(height * dpr);
    };

    const setWarpVisibility = (visible) => {
      glCanvas.style.opacity = visible ? '1' : '0';
      if (contentRef.current) {
        contentRef.current.style.opacity = visible ? '0' : '1';
      }
    };

    const splatVelocity = (x0, y0, x1, y1) => {
      const dxPx = x1 - x0;
      const dyPx = y1 - y0;
      const len = Math.hypot(dxPx, dyPx);
      if (len < 0.3) return;

      const steps = Math.max(1, Math.min(8, Math.ceil(len / 18)));
      const stepDx = dxPx / steps;
      const stepDy = dyPx / steps;
      const du = Math.max(-0.08, Math.min(0.08, stepDx / width));
      const dv = Math.max(-0.08, Math.min(0.08, -stepDy / height));
      const aspect = width / Math.max(1, height);

      energy = Math.max(energy, 1.0);

      gl.bindVertexArray(vao);
      gl.viewport(0, 0, SIM_WIDTH, SIM_HEIGHT);
      gl.useProgram(splatProg);
      gl.uniform1i(gl.getUniformLocation(splatProg, 'u_target'), 0);
      gl.uniform2f(gl.getUniformLocation(splatProg, 'u_delta'), du * 1.65, dv * 1.65);
      gl.uniform1f(gl.getUniformLocation(splatProg, 'u_radius'), 0.08);
      gl.uniform1f(gl.getUniformLocation(splatProg, 'u_aspect'), aspect);

      const uPointLoc = gl.getUniformLocation(splatProg, 'u_point');

      for (let s = 1; s <= steps; s++) {
        const px = x0 + stepDx * s;
        const py = y0 + stepDy * s;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, velFBO.read.tex);
        gl.uniform2f(uPointLoc, px / width, 1 - py / height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, velFBO.write.fbo);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        velFBO.swap();
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    const stepSimulation = () => {
      gl.bindVertexArray(vao);
      gl.viewport(0, 0, SIM_WIDTH, SIM_HEIGHT);

      // 1. Advect & smoothly decay velocity field
      gl.useProgram(advectVelProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(advectVelProg, 'u_vel'), 0);
      gl.uniform2f(gl.getUniformLocation(advectVelProg, 'u_texel'), 1 / SIM_WIDTH, 1 / SIM_HEIGHT);
      gl.uniform1f(gl.getUniformLocation(advectVelProg, 'u_advect'), 0.65);
      gl.uniform1f(
        gl.getUniformLocation(advectVelProg, 'u_decay'),
        pointer.dragging ? 0.90 : 0.865
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, velFBO.write.fbo);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      velFBO.swap();

      // 2. Self-advect cumulative wipe displacement & relax monotonically toward 0
      gl.useProgram(advectDispProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dispFBO.read.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(advectDispProg, 'u_disp'), 0);
      gl.uniform1i(gl.getUniformLocation(advectDispProg, 'u_vel'), 1);
      gl.uniform2f(
        gl.getUniformLocation(advectDispProg, 'u_texel'),
        1 / SIM_WIDTH,
        1 / SIM_HEIGHT
      );
      gl.uniform1f(gl.getUniformLocation(advectDispProg, 'u_advect'), 0.42);
      gl.uniform1f(gl.getUniformLocation(advectDispProg, 'u_push'), 0.48);
      gl.uniform1f(
        gl.getUniformLocation(advectDispProg, 'u_decay'),
        pointer.dragging ? 0.972 : 0.942
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, dispFBO.write.fbo);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      dispFBO.swap();

      // 3. Composite distorted + wiped-blurred Hero onto main canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      gl.useProgram(compositeProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, heroTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, dispFBO.read.tex);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, velFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(compositeProg, 'u_heroTex'), 0);
      gl.uniform1i(gl.getUniformLocation(compositeProg, 'u_disp'), 1);
      gl.uniform1i(gl.getUniformLocation(compositeProg, 'u_vel'), 2);
      gl.uniform2f(
        gl.getUniformLocation(compositeProg, 'u_texel'),
        1 / Math.max(1, width),
        1 / Math.max(1, height)
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      energy *= pointer.dragging ? 0.972 : 0.942;

      if (pointer.dragging || energy >= 0.16) {
        glCanvas.style.opacity = '1';
        if (contentRef.current) {
          contentRef.current.style.opacity = '0';
        }
      } else if (energy > 0.006) {
        // Crossfade smoothly back to live DOM over the final settle tail
        const t = Math.max(0, Math.min(1, (energy - 0.006) / (0.16 - 0.006)));
        const smooth = t * t * (3 - 2 * t);
        if (contentRef.current) {
          contentRef.current.style.opacity = '1';
        }
        glCanvas.style.opacity = smooth.toFixed(3);
      } else {
        energy = 0;
        velFBO.clear();
        dispFBO.clear();
        activeWarp = false;
        setWarpVisibility(false);
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(stepSimulation);
    };

    const startWarp = () => {
      syncViewport();
      const ok = captureHeroSnapshot(section, snapshotCanvas, dpr);
      if (!ok) return;

      gl.bindTexture(gl.TEXTURE_2D, heroTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snapshotCanvas);

      activeWarp = true;
      setWarpVisibility(true);
      if (rafId === null) {
        rafId = requestAnimationFrame(stepSimulation);
      }
    };

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      const rect = section.getBoundingClientRect();
      pointer.down = true;
      pointer.dragging = false;
      pointer.downX = e.clientX - rect.left;
      pointer.downY = e.clientY - rect.top;
      pointer.lastX = pointer.downX;
      pointer.lastY = pointer.downY;
      pointer.dist = 0;
    };

    const onPointerMove = (e) => {
      if (!pointer.down) return;
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const step = Math.hypot(x - pointer.lastX, y - pointer.lastY);
      pointer.dist += step;

      if (!pointer.dragging && pointer.dist > 5) {
        if (
          e.pointerType === 'touch' &&
          Math.abs(y - pointer.downY) > Math.abs(x - pointer.downX) * 1.2
        ) {
          pointer.down = false;
          return;
        }
        pointer.dragging = true;
        if (!activeWarp) startWarp();
        splatVelocity(pointer.downX, pointer.downY, x, y);
      } else if (pointer.dragging) {
        splatVelocity(pointer.lastX, pointer.lastY, x, y);
      }

      pointer.lastX = x;
      pointer.lastY = y;
    };

    const onPointerUp = () => {
      pointer.down = false;
      pointer.dragging = false;
    };

    const onClickCapture = (e) => {
      if (pointer.dist > 8) {
        e.preventDefault();
        e.stopPropagation();
        pointer.dist = 0;
      }
    };

    syncViewport();
    const ro = new ResizeObserver(() => {
      if (!activeWarp) syncViewport();
    });
    ro.observe(section);

    section.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    section.addEventListener('click', onClickCapture, true);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      section.removeEventListener('click', onClickCapture, true);
      velFBO.destroy();
      dispFBO.destroy();
      gl.deleteTexture(heroTex);
      gl.deleteBuffer(quadBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(splatProg);
      gl.deleteProgram(advectVelProg);
      gl.deleteProgram(advectDispProg);
      gl.deleteProgram(compositeProg);
      setWarpVisibility(false);
    };
  }, [sectionRef, contentRef]);

  return (
    <canvas
      ref={glCanvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full opacity-0"
    />
  );
}
