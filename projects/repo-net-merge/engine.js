// engine.js — Dark Tech Keynote Engine for Repository Net-Merge (Vertical 1080×1920)
import { clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU } from '/core/lib.js';
export { clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU };

export const W = 1080, H = 1920;

export const PAL = {
  bg0: '#07080B',
  bg1: '#121520',
  surf: '#11141C',
  surf2: '#181C26',
  surf3: '#222836',
  line: 'rgba(255, 255, 255, 0.08)',
  hi: 'rgba(255, 255, 255, 0.12)',
  text: '#ECEEF4',
  dim: '#8E95A8',
  mute: '#545B6C',
  accent: '#B7F34A', // Electric Lime
  red: '#FF4B4B',    // Conflict Warning Red
  cool: '#3A4B88',   // Cool ambient backlight
  cyan: '#38BDF8'    // Git branch cyan
};

export const FONT = {
  ui: '"Inter", sans-serif',
  disp: '"Inter", sans-serif',
  mono: '"JBMono", monospace'
};

export const font = (px, wt = 500, fam = 'ui') => `${wt} ${px}px ${FONT[fam] || fam}`;

export function rgba(hex, a) {
  if (hex.startsWith('rgba')) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${a})`;
}

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
}

// ──────────────── Background & Stage ────────────────
export function bg(g, o = {}) {
  const { lift = 1, cool = 1, dark = 0, cx = W * 0.5, cy = H * 0.35 } = o;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = PAL.bg0;
  g.fillRect(0, 0, W, H);

  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.85);
  gr.addColorStop(0, rgba(PAL.bg1, 0.95 * lift));
  gr.addColorStop(1, rgba(PAL.bg0, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  if (cool > 0) {
    glow(g, W * 0.5, H * 0.25, 600, PAL.cool, 0.09 * cool);
  }
  if (dark > 0) {
    g.fillStyle = `rgba(5, 6, 9, ${dark})`;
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
    g.strokeStyle = `rgba(255, 255, 255, ${(pass ? 0.06 : 0.028) * alpha})`;
    g.beginPath();
    for (let i = i0; i <= i1; i++) {
      if ((i % major === 0) !== !!pass) continue;
      const x = Math.round(ox + i * step) + 0.5;
      g.moveTo(x, 0); g.lineTo(x, H);
    }
    for (let j = j0; j <= j1; j++) {
      if ((j % major === 0) !== !!pass) continue;
      const y = Math.round(oy + j * step) + 0.5;
      g.moveTo(0, y); g.lineTo(W, y);
    }
    g.stroke();
  }
  g.restore();
}

// ──────────────── Panels & Windows ────────────────
export function panel(g, x, y, w, h, o = {}) {
  const { r = 16, fill = PAL.surf, stroke = PAL.line, shadow = 1, alpha = 1 } = o;
  g.save();
  g.globalAlpha *= alpha;

  if (shadow > 0) {
    g.shadowColor = 'rgba(0, 0, 0, 0.65)';
    g.shadowBlur = Math.min(80, 20 + h * 0.12);
    g.shadowOffsetY = Math.min(35, 6 + h * 0.05);
    g.fillStyle = fill;
    rr(g, x, y, w, h, r);
    g.fill();
    g.shadowColor = 'transparent';
  }

  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, '#1c212e');
  gr.addColorStop(Math.min(1, 50 / Math.max(h, 1)), fill);
  gr.addColorStop(1, fill);
  g.fillStyle = gr;
  rr(g, x, y, w, h, r);
  g.fill();

  g.lineWidth = 1;
  g.strokeStyle = stroke;
  rr(g, x + 0.5, y + 0.5, w - 1, h - 1, r);
  g.stroke();

  // Top highlight
  g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  g.beginPath();
  g.moveTo(x + r, y + 1.5);
  g.lineTo(x + w - r, y + 1.5);
  g.stroke();

  g.restore();
}

export function badge(g, x, y, text, col = PAL.accent, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.font = font(13, 600, 'mono');
  const tw = g.measureText(text).width;
  const bw = tw + 20, bh = 24;

  g.fillStyle = rgba(col, 0.15);
  rr(g, -bw / 2, -bh / 2, bw, bh, 6);
  g.fill();

  g.strokeStyle = rgba(col, 0.45);
  g.lineWidth = 1;
  rr(g, -bw / 2 + 0.5, -bh / 2 + 0.5, bw - 1, bh - 1, 6);
  g.stroke();

  g.fillStyle = col;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 1);
  g.restore();
}

// ──────────────── Repo Card UI ────────────────
export function repoCard(g, x, y, w, h, o = {}) {
  const { name, commits = 0, conflicts = 0, status = 'DIVERGED', col = PAL.red, alpha = 1, scale = 1 } = o;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.globalAlpha *= alpha;

  panel(g, -w / 2, -h / 2, w, h, { r: 14, fill: PAL.surf });

  // Status indicator dot
  g.fillStyle = col;
  g.beginPath();
  g.arc(-w / 2 + 24, -h / 2 + 28, 5, 0, TAU);
  g.fill();
  glow(g, -w / 2 + 24, -h / 2 + 28, 14, col, 0.5);

  // Repo name
  g.fillStyle = PAL.text;
  g.font = font(18, 600, 'mono');
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(name, -w / 2 + 42, -h / 2 + 28);

  // Status Badge
  badge(g, w / 2 - 55, -h / 2 + 28, status, col, 0.85);

  // Commit drift info
  g.fillStyle = PAL.dim;
  g.font = font(14, 500, 'mono');
  g.fillText(`+${commits} commits`, -w / 2 + 24, -h / 2 + 65);

  if (conflicts > 0) {
    g.fillStyle = PAL.red;
    g.fillText(`${conflicts} conflicts`, w / 2 - 110, -h / 2 + 65);
  } else {
    g.fillStyle = PAL.accent;
    g.fillText('0 conflicts', w / 2 - 105, -h / 2 + 65);
  }

  g.restore();
}

// ──────────────── Terminal Window ────────────────
export function terminalWindow(g, x, y, w, h, o = {}) {
  const { cmd = '', lines = [], caret = true, alpha = 1, scale = 1 } = o;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.globalAlpha *= alpha;

  panel(g, -w / 2, -h / 2, w, h, { r: 16, fill: '#0d1017' });

  // Title bar
  g.fillStyle = 'rgba(255, 255, 255, 0.03)';
  rr(g, -w / 2, -h / 2, w, 40, 16);
  g.fill();
  g.fillStyle = PAL.line;
  g.fillRect(-w / 2, -h / 2 + 40, w, 1);

  // 3 subtle window dots
  for (let i = 0; i < 3; i++) {
    g.fillStyle = 'rgba(255, 255, 255, 0.2)';
    g.beginPath();
    g.arc(-w / 2 + 24 + i * 16, -h / 2 + 20, 4, 0, TAU);
    g.fill();
  }

  // Title text
  g.fillStyle = PAL.mute;
  g.font = font(13, 500, 'mono');
  g.textAlign = 'center';
  g.fillText('net-merge · bash · 1080×1920', 0, -h / 2 + 24);

  // Command prompt
  g.textAlign = 'left';
  g.textBaseline = 'top';
  const startY = -h / 2 + 56;

  g.fillStyle = PAL.accent;
  g.font = font(16, 600, 'mono');
  g.fillText('$', -w / 2 + 24, startY);

  g.fillStyle = PAL.text;
  g.fillText(cmd, -w / 2 + 42, startY);

  if (caret) {
    const cw = g.measureText(cmd).width;
    g.fillStyle = PAL.accent;
    g.fillRect(-w / 2 + 46 + cw, startY, 9, 18);
    glow(g, -w / 2 + 50 + cw, startY + 9, 16, PAL.accent, 0.5);
  }

  // Output lines
  lines.forEach((l, idx) => {
    const ly = startY + 32 + idx * 24;
    g.fillStyle = l.col || PAL.dim;
    g.font = font(14, 400, 'mono');
    g.fillText(l.text, -w / 2 + 24, ly);
  });

  g.restore();
}

// ──────────────── Giant Stat Number ────────────────
export function giantNumber(g, x, y, numStr, label, sub, a = 1) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);

  // Large subtle background glow
  glow(g, 0, -30, 360, PAL.accent, 0.12 * a);

  // The Giant Number
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = PAL.text;
  g.font = `600 160px ${FONT.disp}`;
  g.fillText(numStr, 0, -30);

  // Primary label
  g.fillStyle = PAL.accent;
  g.font = font(26, 600, 'mono');
  g.fillText(label, 0, 70);

  // Subtitle
  if (sub) {
    g.fillStyle = PAL.dim;
    g.font = font(18, 400, 'ui');
    g.fillText(sub, 0, 110);
  }

  g.restore();
}

// ──────────────── Bottom Safe Zone Toast ────────────────
export function toast(g, text, a = 1, o = {}) {
  if (a <= 0) return;
  const { col = PAL.accent } = o;
  const ty = 1410; // Safe zone above y=1480

  g.save();
  g.globalAlpha *= a;
  g.font = font(22, 500, 'ui');
  const tw = g.measureText(text).width;
  const bw = Math.min(940, tw + 60), bh = 54;

  // Dark translucent pill
  g.shadowColor = 'rgba(0, 0, 0, 0.7)';
  g.shadowBlur = 25;
  g.shadowOffsetY = 10;
  g.fillStyle = 'rgba(14, 17, 24, 0.92)';
  rr(g, W / 2 - bw / 2, ty - bh / 2, bw, bh, 27);
  g.fill();
  g.shadowColor = 'transparent';

  g.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  g.lineWidth = 1;
  rr(g, W / 2 - bw / 2 + 0.5, ty - bh / 2 + 0.5, bw - 1, bh - 1, 27);
  g.stroke();

  // Green status dot
  g.fillStyle = col;
  g.beginPath();
  g.arc(W / 2 - bw / 2 + 28, ty, 5, 0, TAU);
  g.fill();
  glow(g, W / 2 - bw / 2 + 28, ty, 12, col, 0.6);

  // Text
  g.fillStyle = PAL.text;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2 - bw / 2 + 44, ty);

  g.restore();
}
