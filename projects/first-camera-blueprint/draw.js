// Drafting engine: paper coordinates → cabinet oblique projection → camera → screen; all geometry is polylines.
// ink canvas: white = exposed line, black = paper (black fill = hidden-line removal). fx canvas: R cast shadow / G water stain / B stamp (lighter blending).
export const W = 1080, H = 1920;
export const inkC = document.createElement('canvas'); inkC.width = W; inkC.height = H;
export const fxC = document.createElement('canvas'); fxC.width = W; fxC.height = H;
export const ovC = document.createElement('canvas'); ovC.width = W; ovC.height = H;
export const g = inkC.getContext('2d'), f = fxC.getContext('2d'), ov = ovC.getContext('2d');
export const TAU = Math.PI * 2;
export const cam = { x: 1100, y: 1700, z: .52, r: 0 };
export const proj = { k: 0, a: Math.PI / 4 };
export const LW = { out: 3.2, det: 2.0, thin: 1.25, hair: .9 };
let zp = 1;
export function setCam(c) { Object.assign(cam, c); zp = Math.pow(cam.z, .65); }
export const lw = w => w * zp;
export function clear() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.filter = 'none';
  f.fillStyle = '#000'; f.fillRect(0, 0, W, H);
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, W, H);
}
// Paper point (with depth) → screen
export function S(x, y, d = 0) {
  if (d) { x += d * proj.k * Math.cos(proj.a); y -= d * proj.k * Math.sin(proj.a); }
  const dx = x - cam.x, dy = y - cam.y, c = Math.cos(cam.r), s = Math.sin(cam.r);
  return [(c * dx - s * dy) * cam.z + W / 2, (s * dx + c * dy) * cam.z + H / 2];
}
// Camera matrix (for text / clipping)
export function camMatrix(ctx, x = 0, y = 0, rot = 0, d = 0) {
  const [sx, sy] = S(x, y, d), c = Math.cos(cam.r + rot) * cam.z, s = Math.sin(cam.r + rot) * cam.z;
  ctx.setTransform(c, s, -s, c, sx, sy);
}
export function plen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
// Take the first u (0–1) of a polyline, returns [polyline, pen-tip point]
export function trunc(p, u) {
  if (u >= 1) return [p, null]; if (u <= 0) return [[], null];
  const L = plen(p) * u; let acc = 0; const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (acc + l >= L) { const k = (L - acc) / (l || 1); const q = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; out.push(q); return [out, q]; }
    acc += l; out.push(p[i]);
  }
  return [out, p[p.length - 1]];
}
const DASH = { center: [34, 7, 6, 7], hidden: [11, 7], phantom: [30, 6, 5, 6, 5, 6], dot: [2, 7] };
function pathScreen(ctx, pts, d, closed) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) { const [x, y] = S(pts[i][0], pts[i][1], d); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  if (closed) ctx.closePath();
}
// Polyline: stroke onto ink canvas; if nib, draws glowing nib at pen-tip
export const nibs = [];
export function line(pts, o = {}) {
  const { w = LW.det, dash = null, closed = false, u = 1, d = 0, c = '#fff', nib = false, v = 1 } = o;
  if (!pts || pts.length < 2 || u <= 0 || v <= 0) return;
  const [usePts, tip] = trunc(pts, u);
  if (usePts.length < 2) return;
  g.save(); g.globalAlpha = v; g.strokeStyle = c; g.lineWidth = lw(w);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (dash && DASH[dash]) g.setLineDash(DASH[dash].map(x => x * cam.z));
  pathScreen(g, usePts, d, closed && u >= 1);
  g.stroke();
  g.restore();
  if (nib && tip && u < 1) nibs.push(S(tip[0], tip[1], d));
}
// Paper-filled solid: fills black first (hiding lines behind), then strokes outline in white
export function solid(pts, o = {}) {
  const { w = LW.out, d = 0, fill = '#000', stroke = '#fff', u = 1, closed = true } = o;
  if (!pts || pts.length < 3) return;
  if (fill) { g.save(); g.fillStyle = fill; pathScreen(g, pts, d, true); g.fill(); g.restore(); }
  if (stroke) line(pts, { w, closed, u, d, c: stroke });
}
// Hatching at 45° across a polygon (sheet coordinates)
export function hatch(pts, o = {}) {
  const { spacing = 12, angle = Math.PI / 4, w = LW.hair, d = 0, u = 1, v = 1 } = o;
  if (!pts || pts.length < 3 || u <= 0) return;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const diag = Math.hypot(maxX - minX, maxY - minY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const N = Math.ceil(diag / spacing);
  g.save(); g.globalAlpha = v;
  pathScreen(g, pts, d, true); g.clip();
  g.strokeStyle = '#fff'; g.lineWidth = lw(w); g.beginPath();
  const count = Math.round(N * u);
  for (let i = -count; i <= count; i++) {
    const off = i * spacing;
    const px = cx + -sin * off, py = cy + cos * off;
    const [sx1, sy1] = S(px - cos * diag, py - sin * diag, d);
    const [sx2, sy2] = S(px + cos * diag, py + sin * diag, d);
    g.moveTo(sx1, sy1); g.lineTo(sx2, sy2);
  }
  g.stroke(); g.restore();
}
// Dimension line with extension ticks and numeric text plate
export function dim(p0, p1, off = 60, valStr = '', o = {}) {
  const { u = 1, d = 0, size = 28, font = FONT.tech } = o;
  if (u <= 0) return;
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
  if (L < 2) return;
  const nx = -dy / L, ny = dx / L;
  const a0 = [p0[0] + nx * off, p0[1] + ny * off], a1 = [p1[0] + nx * off, p1[1] + ny * off];
  // Extension witness lines
  const ext = Math.sign(off) * 16;
  line([p0, [a0[0] + nx * ext, a0[1] + ny * ext]], { w: LW.hair, d, u });
  line([p1, [a1[0] + nx * ext, a1[1] + ny * ext]], { w: LW.hair, d, u });
  // Dimension bar with arrowheads
  line([a0, a1], { w: LW.thin, d, u });
  // Arrow ticks
  const ax = dx / L * 18, ay = dy / L * 18, awx = -ny * 6, awy = nx * 6;
  line([a0, [a0[0] + ax + awx, a0[1] + ay + awy]], { w: LW.thin, d, u });
  line([a0, [a0[0] + ax - awx, a0[1] + ay - awy]], { w: LW.thin, d, u });
  line([a1, [a1[0] - ax + awx, a1[1] - ay + awy]], { w: LW.thin, d, u });
  line([a1, [a1[0] - ax - awx, a1[1] - ay - awy]], { w: LW.thin, d, u });
  // Number plate
  if (valStr && u >= .5) {
    const mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2;
    text(valStr, mx, my, { size, font, align: 'center', baseline: 'middle', d, bg: '#000', rot: Math.atan2(dy, dx) });
  }
}
// Leader line with numbered balloon circle
export function balloon(pt, numStr, textStr = '', o = {}) {
  const { d = 0, side = 'right', len = 120, rad = 28, u = 1 } = o;
  if (u <= 0) return;
  const isR = side === 'right';
  const p1 = [pt[0] + (isR ? 60 : -60), pt[1] - 60];
  const p2 = [p1[0] + (isR ? len : -len), p1[1]];
  // Line
  line([pt, p1, p2], { w: LW.thin, d, u });
  // Anchor dot
  circ(pt[0], pt[1], 5, { fill: '#fff', d });
  // Balloon circle
  const bx = p2[0] + (isR ? rad : -rad), by = p2[1];
  circ(bx, by, rad, { fill: '#000', stroke: '#fff', w: LW.det, d });
  text(String(numStr), bx, by, { size: 24, font: FONT.tech, align: 'center', baseline: 'middle', d });
  if (textStr) {
    text(textStr, bx + (isR ? rad + 14 : -rad - 14), by, { size: 22, font: FONT.hand, align: isR ? 'left' : 'right', baseline: 'middle', d });
  }
}
export function circ(x, y, r, o = {}) {
  const { fill = null, stroke = '#fff', w = LW.det, d = 0 } = o;
  const N = 36, pts = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  if (fill) solid(pts, { fill, stroke: null, d });
  if (stroke) line(pts, { w, closed: true, d, c: stroke });
}
export function rect(x, y, w, h, o = {}) {
  const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  solid(pts, o);
}
export const FONT = {
  hand: 'Architects',
  tech: 'B612',
  techBold: 'B612',
  mono: 'B612Mono',
  sign: 'Allura'
};
export function text(str, x, y, o = {}) {
  const { size = 32, font = FONT.hand, align = 'left', baseline = 'alphabetic', rot = 0, ls = 0, d = 0, c = '#fff', bg = null, u = 1 } = o;
  if (!str || u <= 0) return;
  g.save();
  camMatrix(g, x, y, rot, d);
  g.font = `${font === FONT.techBold ? '700' : '400'} ${size}px "${font}"`;
  g.textAlign = align; g.textBaseline = baseline;
  if (ls) g.letterSpacing = `${ls}px`;
  if (bg) {
    const m = g.measureText(str);
    const pad = 8;
    g.fillStyle = bg;
    let bx = 0;
    if (align === 'center') bx = -m.width / 2 - pad;
    else if (align === 'right') bx = -m.width - pad;
    else bx = -pad;
    g.fillRect(bx, -size * .75 - pad / 2, m.width + pad * 2, size + pad);
  }
  g.fillStyle = c;
  if (u < 1) {
    const len = Math.ceil(str.length * u);
    str = str.slice(0, len);
  }
  g.fillText(str, 0, 0);
  g.restore();
}
