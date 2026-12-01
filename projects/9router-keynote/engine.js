// engine.js — Dark Tech Keynote Engine for 9Router (Vertical 1080×1920)
// High-craft, bespoke canvas engine: zero generic AI-slop boxes, dynamic typography, authentic terminal.
import { clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU } from '/core/lib.js';
export { clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU };

export const W = 1080, H = 1920;

export const PAL = {
  bg0: '#060709',
  bg1: '#0F121A',
  surf: '#11141D',
  surf2: '#171B26',
  surf3: '#202534',
  line: 'rgba(255, 255, 255, 0.08)',
  lineBright: 'rgba(255, 255, 255, 0.16)',
  hi: 'rgba(255, 255, 255, 0.12)',
  text: '#EEF0F6',
  dim: '#8A92A6',
  mute: '#505668',
  accent: '#B7F34A', // Electric Lime
  red: '#FF4757',    // 429 Error Red
  cyan: '#38BDF8',   // Tier 1 Blue/Cyan
  amber: '#F59E0B',  // Tier 2 Amber
  emerald: '#10B981' // Tier 3 Emerald
};

export const FONT = {
  ui: '"Inter", -apple-system, sans-serif',
  disp: '"Inter", -apple-system, sans-serif',
  mono: '"JetBrains Mono", monospace'
};

export const font = (px, wt = 500, fam = 'ui') => `${wt} ${px}px ${FONT[fam] || fam}`;

export function rgba(hex, a) {
  if (hex.startsWith('rgba')) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${a})`;
}

export function mix(h1, h2, t) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  const c = s => Math.round(lerp(a >> s & 255, b >> s & 255, t));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
}

// ───────────────────────── Background & Grid ─────────────────────────
export function bg(g, o = {}) {
  const { lift = 1, cool = 1, dark = 0, cx = W * 0.5, cy = H * 0.38 } = o;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = PAL.bg0;
  g.fillRect(0, 0, W, H);

  // Soft subtle radial lift at upper center
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.95);
  gr.addColorStop(0, rgba(PAL.bg1, 0.95 * lift));
  gr.addColorStop(1, rgba(PAL.bg0, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  // Cool backlight
  if (cool > 0) {
    glow(g, W * 0.5, H * 0.28, 700, '#314275', 0.10 * cool);
  }
  if (dark > 0) {
    g.fillStyle = `rgba(4, 5, 8, ${dark})`;
    g.fillRect(0, 0, W, H);
  }
  g.restore();
}

export function glow(g, x, y, r, color, a) {
  if (a <= 0 || r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(color, a));
  gr.addColorStop(0.45, rgba(color, a * 0.35));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

export function grid(g, o = {}) {
  const { ox = 0, oy = 0, scale = 1, module = 48, alpha = 1, major = 4 } = o;
  const step = module * scale;
  if (step < 4 || alpha <= 0) return;

  g.save();
  g.lineWidth = 1;
  const i0 = Math.floor(-ox / step), i1 = Math.ceil((W - ox) / step);
  const j0 = Math.floor(-oy / step), j1 = Math.ceil((H - oy) / step);

  for (let pass = 0; pass < 2; pass++) {
    g.strokeStyle = `rgba(255, 255, 255, ${(pass ? 0.05 : 0.024) * alpha})`;
    g.beginPath();
    for (let i = i0; i <= i1; i++) {
      if ((i % major === 0) !== !pass) continue;
      const x = Math.round(ox + i * step) + 0.5;
      g.moveTo(x, 0); g.lineTo(x, H);
    }
    for (let j = j0; j <= j1; j++) {
      if ((j % major === 0) !== !pass) continue;
      const y = Math.round(oy + j * step) + 0.5;
      g.moveTo(0, y); g.lineTo(W, y);
    }
    g.stroke();
  }
  g.restore();
}

export function vignette(g, a = 0.55) {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.95);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}

// ───────────────────────── Precision UI Panels ─────────────────────────
export function panel(g, x, y, w, h, o = {}) {
  const { r = 14, fill = PAL.surf, stroke = PAL.line, shadow = 1, alpha = 1 } = o;
  g.save();
  g.globalAlpha *= alpha;
  if (shadow > 0) {
    g.shadowColor = `rgba(0, 0, 0, ${0.5 * shadow})`;
    g.shadowBlur = Math.min(60, 16 + h * 0.1);
    g.shadowOffsetY = Math.min(30, 6 + h * 0.04);
    g.fillStyle = fill;
    rr(g, x, y, w, h, r);
    g.fill();
    g.shadowColor = 'transparent';
  }
  g.fillStyle = fill;
  rr(g, x, y, w, h, r);
  g.fill();

  g.lineWidth = 1;
  g.strokeStyle = stroke;
  rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r);
  g.stroke();

  // Top highlight hairline
  g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  g.beginPath();
  g.moveTo(x + r, y + 1.5);
  g.lineTo(x + w - r, y + 1.5);
  g.stroke();

  g.restore();
}

// ───────────────────────── Clean Pill Badge (Auto Width, Never Overflow) ─────────────────────────
export function pillBadge(g, x, y, text, color, o = {}) {
  const { fontSize = 11, alpha = 1 } = o;
  g.save();
  g.globalAlpha *= alpha;
  g.font = font(fontSize, 600, 'mono');
  const tw = g.measureText(text).width;
  const padX = 12;
  const bw = tw + padX * 2;
  const bh = fontSize + 12;

  // Background
  g.fillStyle = rgba(color, 0.15);
  rr(g, x, y, bw, bh, 6);
  g.fill();

  // Border
  g.strokeStyle = rgba(color, 0.45);
  g.lineWidth = 1;
  rr(g, x + 0.5, y + 0.5, bw - 1, bh - 1, 6);
  g.stroke();

  // Text
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x + bw / 2, y + bh / 2 + 1);

  g.restore();
  return bw;
}

// ───────────────────────── Keynote Caption Toast ─────────────────────────
export function toast(g, text, a, o = {}) {
  if (a <= 0) return;
  const { y = H - 110, px = 28 } = o;
  g.save();

  // Ensure text fits screen width
  let fontSize = px;
  g.font = font(fontSize, 500);
  while (g.measureText(text).width > (W - 140) && fontSize > 18) {
    fontSize -= 1;
    g.font = font(fontSize, 500);
  }

  const tw = g.measureText(text).width;
  const h = Math.round(fontSize * 2.2);
  const w = tw + fontSize * 2.6;
  const x = W / 2 - w / 2;
  const yy = y - h + (1 - eo(a)) * 12;

  g.globalAlpha = eo(a);
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 32;
  g.shadowOffsetY = 10;
  g.fillStyle = 'rgba(10, 13, 19, 0.94)';
  rr(g, x, yy, w, h, h / 2);
  g.fill();
  g.shadowColor = 'transparent';

  g.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  g.lineWidth = 1;
  rr(g, x + 0.5, yy + 0.5, w - 1, h - 1, h / 2);
  g.stroke();

  // Electric Lime indicator dot
  g.fillStyle = PAL.accent;
  g.shadowColor = rgba(PAL.accent, 0.8);
  g.shadowBlur = 8;
  g.beginPath();
  g.arc(x + fontSize * 1.05, yy + h / 2, fontSize * 0.16, 0, TAU);
  g.fill();
  g.shadowColor = 'transparent';

  g.fillStyle = PAL.text;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillText(text, x + fontSize * 1.5, yy + h / 2 + 1);

  g.restore();
}
