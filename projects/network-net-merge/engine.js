// engine.js — Dark Tech Keynote Engine for Vertical 9:16 (1080x1920)
// Complete Lemo-Opuscar Dark Keynote runtime: 2.5D camera, strip perspective, light reveal,
// scrambled rolling digits with motion blur, snap flight, and network UI kit.

export const W = 1080, H = 1920;

export const TAU = Math.PI * 2;
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (t) => t * t * (3 - 2 * t);
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const ei = (t) => t * t * t;
export const eio = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function back(t, s = 1.35) {
  t = clamp(t);
  return t * t * ((s + 1) * t - s);
}

export function spring(t, omega = 9, zeta = 0.42) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const decay = Math.exp(-zeta * omega * t);
  const freq = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - decay * (Math.cos(freq * t) + (zeta * omega / freq) * Math.sin(freq * t));
}

export function mulberry(seed) {
  let s = seed | 0;
  return function() {
    s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function hash(n) {
  const x = Math.sin(n) * 43758.5453123;
  return x - Math.floor(x);
}

export const PAL = {
  bg0: '#08090C', bg1: '#11141D', surf: '#12151F', surf2: '#181D2A', surf3: '#202636',
  line: 'rgba(255,255,255,.08)', hi: 'rgba(255,255,255,.12)',
  text: '#F3F4F6', dim: '#9CA3AF', mute: '#4B5563',
  accent: '#B7F34A',      // Electric Lime
  red: '#FF4B4B',         // Warning Red
  cool: '#38BDF8',        // Cool Cyan
  wifi: '#C084FC',        // Wi-Fi 6 Purple
  lan: '#38BDF8',         // Gigabit LAN Cyan
  hotspot: '#FBBF24'      // 5G Hotspot Amber
};

export const FONT = {
  ui: 'Inter, -apple-system, sans-serif',
  disp: 'Inter, sans-serif',
  mono: '"JetBrains Mono", Menlo, Consolas, monospace'
};

export const font = (px, wt = 500, fam = 'ui') => `${wt} ${px}px ${FONT[fam] || fam}`;

export function rgba(hex, a = 1) {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}

export function mix(h1, h2, t) {
  const a = parseInt(h1.replace('#', ''), 16), b = parseInt(h2.replace('#', ''), 16);
  const c = s => Math.round(lerp(a >> s & 255, b >> s & 255, t));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

// ───────────────────────── Offscreen Buffers ─────────────────────────
const _pool = {};
export function buf(name, w = W, h = H) {
  let c = _pool[name];
  if (!c || c.width !== w || c.height !== h) {
    c = _pool[name] = document.createElement('canvas');
    c.width = w;
    c.height = h;
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.filter = 'none';
  return [c, g];
}

export function rr(g, x, y, w, h, r = 16) {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
}

// ───────────────────────── Stage, Grid, Glow ─────────────────────────
export function bg(g, o = {}) {
  const { lift = 1, cool = 1, dark = 0, cx = W * 0.5, cy = H * 0.38 } = o;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = PAL.bg0;
  g.fillRect(0, 0, W, H);

  let gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.95);
  gr.addColorStop(0, rgba(PAL.bg1, 0.95 * lift));
  gr.addColorStop(1, rgba(PAL.bg0, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  if (cool > 0) glow(g, W * 0.85, H * 0.15, 750, PAL.cool, 0.09 * cool);
  if (dark > 0) {
    g.fillStyle = `rgba(4, 5, 7, ${dark})`;
    g.fillRect(0, 0, W, H);
  }
  g.restore();
}

export function glow(g, x, y, r, color, a = 0.25) {
  if (a <= 0 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(color, a));
  gr.addColorStop(0.45, rgba(color, a * 0.35));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

export function grid(g, o = {}) {
  const { ox = 0, oy = 0, scale = 1, module = 48, alpha = 1, major = 4, rect = [0, 0, W, H], color = '255,255,255' } = o;
  const step = module * scale;
  if (step < 4 || alpha <= 0) return;
  const [rx, ry, rw, rh] = rect;
  g.save();
  g.beginPath();
  g.rect(rx, ry, rw, rh);
  g.clip();
  g.lineWidth = 1;

  const i0 = Math.floor((rx - ox) / step), i1 = Math.ceil((rx + rw - ox) / step);
  const j0 = Math.floor((ry - oy) / step), j1 = Math.ceil((ry + rh - oy) / step);

  for (let pass = 0; pass < 2; pass++) {
    g.strokeStyle = `rgba(${color}, ${(pass ? 0.055 : 0.028) * alpha})`;
    g.beginPath();
    for (let i = i0; i <= i1; i++) {
      if ((i % major === 0) !== !!pass) continue;
      const x = Math.round(ox + i * step) + 0.5;
      g.moveTo(x, ry);
      g.lineTo(x, ry + rh);
    }
    for (let j = j0; j <= j1; j++) {
      if ((j % major === 0) !== !!pass) continue;
      const y = Math.round(oy + j * step) + 0.5;
      g.moveTo(rx, y);
      g.lineTo(rx + rw, y);
    }
    g.stroke();
  }
  g.restore();
}

export function vignette(g, a = 0.52) {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}

// ───────────────────────── Keynote Panel ─────────────────────────
export function panel(g, x, y, w, h, o = {}) {
  const { r = 18, fill = PAL.surf, stroke = PAL.line, shadow = 1, cheap = false, hi = 1, alpha = 1 } = o;
  g.save();
  g.globalAlpha *= alpha;

  if (shadow > 0) {
    if (cheap) {
      g.fillStyle = `rgba(0,0,0,${0.35 * shadow})`;
      rr(g, x + 2, y + 8, w, h, r);
      g.fill();
    } else {
      g.shadowColor = `rgba(0,0,0,${0.6 * shadow})`;
      g.shadowBlur = Math.min(80, 16 + h * 0.15);
      g.shadowOffsetY = Math.min(32, 6 + h * 0.05);
      g.fillStyle = fill;
      rr(g, x, y, w, h, r);
      g.fill();
      g.shadowColor = 'transparent';
    }
  }

  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, mix(fill.startsWith('#') ? fill : '#12151F', '#242B3D', 0.28));
  gr.addColorStop(Math.min(1, 60 / Math.max(h, 1)), fill);
  gr.addColorStop(1, fill);
  g.fillStyle = gr;
  rr(g, x, y, w, h, r);
  g.fill();

  g.lineWidth = 1;
  g.strokeStyle = stroke;
  rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r);
  g.stroke();

  if (hi > 0) {
    g.strokeStyle = `rgba(255,255,255,${0.08 * hi})`;
    g.beginPath();
    g.moveTo(x + r, y + 1.5);
    g.lineTo(x + w - r, y + 1.5);
    g.stroke();
  }
  g.restore();
}

// ───────────────────────── Caret (Living Protagonist) ─────────────────────────
export function caret(g, x, y, h, o = {}) {
  const { sx = 1, sy = 1, on = 1, glow: gl = 1, color = PAL.accent, alpha = 1, wr = 1 / 14 } = o;
  if (on <= 0.001 || alpha <= 0) return;
  const w = Math.max(2.5, h * wr) * sx;
  const hh = h * sy;
  g.save();
  g.globalAlpha *= alpha * on;
  if (gl > 0) {
    glow(g, x, y, hh * 1.1 * gl, color, 0.26 * gl);
    g.shadowColor = rgba(color, 0.85);
    g.shadowBlur = hh * 0.25 * gl;
  }
  g.fillStyle = color;
  rr(g, x - w / 2, y - hh / 2, w, hh, Math.min(w / 2, 4 + h * 0.01));
  g.fill();
  g.shadowColor = 'transparent';
  g.restore();
}

// ───────────────────────── Badge ─────────────────────────
export function badge(g, x, y, text, o = {}) {
  const { col = PAL.accent, size = 20, mono = true, padX = 14, padY = 6, bgAlpha = 0.12, borderAlpha = 0.35 } = o;
  g.save();
  g.font = font(size, '600', mono ? 'mono' : 'ui');
  const tw = g.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = size + padY * 2;

  rr(g, x, y, bw, bh, bh / 2);
  g.fillStyle = rgba(col, bgAlpha);
  g.fill();
  g.strokeStyle = rgba(col, borderAlpha);
  g.lineWidth = 1;
  g.stroke();

  g.fillStyle = col;
  g.textBaseline = 'middle';
  g.fillText(text, x + padX, y + bh / 2 + 0.5);
  g.restore();
  return bw;
}

// ───────────────────────── Snap Flight ─────────────────────────
export function flyPose(from, to, p, o = {}) {
  const { over = 1.32 } = o;
  const q = back(p, over);
  const r = spring(p * 1.2, 9, 0.42);
  return {
    x: lerp(from.x, to.x, q),
    y: lerp(from.y, to.y, q),
    rot: lerp(from.rot || 0, to.rot || 0, clamp(r)),
    s: lerp(from.s ?? 1, to.s ?? 1, eo(p)),
    morph: ss(seg(p, 0.15, 0.7))
  };
}

// ───────────────────────── Light-Sweep Reveal ─────────────────────────
export function lightReveal(g, src, dx, dy, dw, dh, p, o = {}) {
  const { base = 0.08, angle = 0.58, soft = 280, band = 110, glint = 0.55, keep = 1 } = o;
  const [c, t] = buf('reveal', Math.ceil(dw), Math.ceil(dh));
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const L = Math.abs(dw * ca) + Math.abs(dh * sa);
  const front = -soft + p * (L + soft * 2);
  const cx = dw / 2, cy = dh / 2;
  const p0 = [cx - ca * L / 2, cy - sa * L / 2];
  const at = d => [p0[0] + ca * d, p0[1] + sa * d];

  t.drawImage(src, 0, 0, dw, dh);
  t.globalCompositeOperation = 'destination-in';
  const A = at(front - soft), B = at(front);
  let gr = t.createLinearGradient(A[0], A[1], B[0], B[1]);
  gr.addColorStop(0, `rgba(0,0,0,${keep})`);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  t.fillStyle = gr;
  t.fillRect(0, 0, dw, dh);

  g.save();
  g.globalAlpha = base;
  g.drawImage(src, dx, dy, dw, dh);
  g.globalAlpha = 1;
  g.drawImage(c, dx, dy);
  g.restore();

  if (glint > 0 && p > 0 && p < 1) {
    const [c2, t2] = buf('reveal2', Math.ceil(dw), Math.ceil(dh));
    t2.drawImage(src, 0, 0, dw, dh);
    t2.globalCompositeOperation = 'source-in';
    const A2 = at(front - band * 1.6), B2 = at(front + band * 0.4);
    const g2 = t2.createLinearGradient(A2[0], A2[1], B2[0], B2[1]);
    g2.addColorStop(0, 'rgba(255,255,255,0)');
    g2.addColorStop(0.7, `rgba(235,245,255,${glint})`);
    g2.addColorStop(1, 'rgba(255,255,255,0)');
    t2.fillStyle = g2;
    t2.fillRect(0, 0, dw, dh);

    g.save();
    g.globalCompositeOperation = 'lighter';
    g.drawImage(c2, dx, dy);
    g.restore();
  }
}

// ───────────────────────── Strip Perspective ─────────────────────────
export function perspective(g, src, cx, cy, w, h, rotY, o = {}) {
  const { slices = 96, dist = 2.4, alpha = 1 } = o;
  const D = dist * w, cs = Math.cos(rotY), sn = Math.sin(rotY);
  const map = (u, v) => {
    const X = (u - 0.5) * w, Z = X * sn, f = D / (D + Z);
    return [cx + X * cs * f, cy + (v - 0.5) * h * f];
  };
  g.save();
  g.globalAlpha *= alpha;
  const sw = src.width / slices;
  for (let i = 0; i < slices; i++) {
    const u0 = i / slices, u1 = (i + 1) / slices;
    const [x0] = map(u0, 0.5), [x1] = map(u1, 0.5);
    const X = ((u0 + u1) / 2 - 0.5) * w, f = D / (D + X * sn), hh = h * f;
    g.drawImage(src, i * sw, 0, sw, src.height, Math.min(x0, x1) - 0.35, cy - hh / 2, Math.abs(x1 - x0) + 0.7, hh);
  }
  g.restore();
  return map;
}

// ───────────────────────── Scrambled Rolling Digits ─────────────────────────
const GLYPH = '0123456789#%/*+=<>?$&@ABCDEFXZ';
export function scramble(g, text, x, y, t, locks, o = {}) {
  const { px = 160, wt = 700, fam = 'disp', color = PAL.accent, align = 'center', tracking = -0.04, start = 0, fps = 24 } = o;
  g.save();
  g.font = font(px, wt, fam);
  g.textBaseline = 'alphabetic';

  const tw = [...text].map(c => g.measureText(c).width);
  const adv = tw.map(w => w + tracking * px), total = adv.reduce((a, b) => a + b, 0) - tracking * px;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const f = Math.floor(t * fps);

  [...text].forEach((ch, i) => {
    const lk = locks[i] ?? locks[locks.length - 1];
    if (t < start) {
      cx += adv[i];
      return;
    }
    const isDigit = /[0-9]/.test(ch);
    if (t < lk && isDigit) {
      const gch = GLYPH[Math.floor(hash(f * 13.7 + i * 91.3) * GLYPH.length)];
      g.fillStyle = color;
      for (let k = 0; k < 3; k++) {
        g.globalAlpha = [0.85, 0.32, 0.15][k];
        g.fillText(gch, cx + (tw[i] - g.measureText(gch).width) / 2, y - k * px * 0.08);
      }
      g.globalAlpha = 1;
    } else if (t >= lk || !isDigit) {
      if (!isDigit && t < lk) {
        cx += adv[i];
        return;
      }
      const d = t - lk;
      const dy = d < 0.3 ? -px * 0.12 * Math.exp(-d * 14) * Math.cos(d * 40) : 0;
      g.fillStyle = color;
      g.globalAlpha = clamp(d * 30 + 0.4);
      g.fillText(ch, cx, y + dy);
      g.globalAlpha = 1;
    }
    cx += adv[i];
  });
  g.restore();
  return total;
}

// ───────────────────────── 2.5D Camera ─────────────────────────
export function camera(c) {
  const { x = W / 2, y = H / 2, zoom = 1, rot = 0, sx = 0, sy = 0 } = c;
  const inv = 1 / zoom;
  const proj = (px, py, z = 0) => {
    const d = inv - z;
    if (d <= 0.02) return null;
    const s = 1 / d;
    let X = (px - x) * s, Y = (py - y) * s;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    return { x: W / 2 + X * cr - Y * sr + sx, y: H / 2 + X * sr + Y * cr + sy, s };
  };
  const apply = (g, z = 0) => {
    const d = inv - z, s = 1 / Math.max(d, 0.02);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.translate(W / 2 + sx, H / 2 + sy);
    g.rotate(rot);
    g.scale(s, s);
    g.translate(-x, -y);
    return s;
  };
  return { x, y, zoom, rot, sx, sy, proj, apply };
}

// ───────────────────────── UI Subtitle Toast ─────────────────────────
export function toast(g, text, a, o = {}) {
  if (a <= 0) return;
  const { y = 1410, px = 30 } = o;

  g.save();
  g.font = font(px, 500, 'ui');
  const maxW = W - 140;
  const tw = g.measureText(text).width;

  let lines = [text];
  if (tw > maxW) {
    const words = text.split(' ');
    const mid = Math.ceil(words.length / 2);
    lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }

  const lineH = px * 1.35;
  const padX = px * 1.2;
  const padY = lines.length > 1 ? 16 : 18;

  let maxLineW = 0;
  lines.forEach(l => {
    const w = g.measureText(l).width;
    if (w > maxLineW) maxLineW = w;
  });

  const bw = Math.min(W - 80, maxLineW + padX * 2 + 28);
  const bh = lines.length * lineH + padY * 2;
  const bx = (W - bw) / 2;
  const by = y - bh / 2;

  g.globalAlpha = eo(a);
  g.shadowColor = 'rgba(0,0,0,.6)';
  g.shadowBlur = 35;
  g.shadowOffsetY = 12;

  rr(g, bx, by, bw, bh, 22);
  g.fillStyle = 'rgba(12, 15, 22, 0.92)';
  g.fill();
  g.shadowColor = 'transparent';

  g.strokeStyle = 'rgba(255,255,255,.11)';
  g.lineWidth = 1;
  rr(g, bx + 0.5, by + 0.5, bw - 1, bh - 1, 22);
  g.stroke();

  // Lime speaking dot
  g.fillStyle = PAL.accent;
  g.shadowColor = rgba(PAL.accent, 0.85);
  g.shadowBlur = 12;
  g.beginPath();
  g.arc(bx + padX * 0.7, y, 5, 0, TAU);
  g.fill();
  g.shadowColor = 'transparent';

  g.fillStyle = PAL.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  if (lines.length === 1) {
    g.fillText(lines[0], W / 2 + 10, y);
  } else {
    g.fillText(lines[0], W / 2 + 10, y - lineH * 0.5);
    g.fillText(lines[1], W / 2 + 10, y + lineH * 0.5);
  }
  g.restore();
}
