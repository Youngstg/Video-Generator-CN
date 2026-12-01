// Assembly-Line Diagram Drawing Engine
// Adapted for Vertical 1080x1920 Application Lifecycle Factory

const PALS = {
  A: {
    paper: '#F2ECE0', paperD: '#E3D9C7', shade: '#DCCFB8',
    ink: '#1D2030', ground: '#24345A', groundL: '#2F4270', groundD: '#1C2A4A',
    wall: '#FBF7EE', wallD: '#EFE7D7', wallS: '#E6DCC8',
    blush: '#EE9F87', blushD: '#C8735C', blushL: '#F8CBBA', blushK: '#6B3A33', // Backend logic
    red: '#E04A2F', redD: '#AC321F', redL: '#F59A80',                         // API Gateway / Security
    sun: '#F3B23A', sunD: '#C98A1E', sunL: '#FAD98E',                         // Client / Input
    teal: '#2E8D87', tealD: '#1D625E', tealL: '#A3D5CE',                      // Database Vault
    cream: '#FFFBF3', skin: '#F2D3BE', codeBg: '#1A2338', green: '#2EA043'
  }
};
const C = PALS.A;

// Misregistration offset: each color plate shifts 1-1.6px in one direction
const REG = { red: [1.4, 0.7], sun: [-1.1, 1.2], teal: [0.9, -1.0], blush: [-0.7, -0.5] };
const PLATE = {};
for (const k of Object.keys(C)) {
  const p = ['red', 'sun', 'teal', 'blush'].find(s => k.startsWith(s));
  if (p && !PLATE[C[k]]) PLATE[C[k]] = p;
}
const reg = f => REG[PLATE[f]] || [0, 0];

const S = [];
let UID = 0;
let KS = 1;
let ZL = 1;
const out = s => S.push(s);
const tr = f => { const [x, y] = reg(f); return (x || y) ? ` transform="translate(${x} ${y})"` : ''; };
const f1 = v => (Math.round(v * 10) / 10);

// Basic Shapes
const R = (x, y, w, h, r = 0) => r ?
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z` :
  `M${x} ${y}h${w}v${h}h${-w}Z`;

const E = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const PL = pts => typeof pts === 'string' ? pts : ('M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L'));

function shape(d, fill, sw = 3, extra = '') {
  if (fill) out(`<path d="${d}" fill="${fill}"${tr(fill)} ${extra}/>`);
  if (sw) out(`<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${f1(sw * KS * 100) / 100}" stroke-linejoin="round" stroke-linecap="round"/>`);
}
const fillOnly = (d, fill, extra = '') => out(`<path d="${d}" fill="${fill}"${tr(fill)} ${extra}/>`);
const line = (pts, w = 3, col = C.ink, extra = '') => out(`<path d="${PL(pts)}" fill="none" stroke="${col}" stroke-width="${f1(w * KS * 100) / 100}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`);
const gline = (pts, w, col = C.ink, extra = '') => out(`<path d="${PL(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`);
const shadow = (d, dx = 12, dy = 10, col = C.shade) => out(`<path d="${d}" fill="${col}" transform="translate(${dx} ${dy})"/>`);

// Typography
const FONT = {
  en: 'Inter, sans-serif',
  sans: 'Inter, sans-serif',
  mono: 'Mono, monospace',
  ticket: 'Inter, sans-serif'
};

function txt(x, y, s, size, o = {}) {
  if (typeof ZL !== 'undefined' && ZL < 0.22) return;
  const fam = o.fam || FONT.sans;
  const w = o.w || 700;
  const fill = o.fill || C.ink;
  const anchor = o.anchor || 'start';
  const ls = o.ls || 0;
  out(`<text x="${f1(x)}" y="${f1(y)}" font-family="${fam}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="alphabetic" letter-spacing="${ls}"${fill !== C.ink ? tr(fill) : ''}>${s}</text>`);
}

// Pipes: ink edge -> color -> masked highlight strip
function pipe(pts, w, col, colL, o = {}) {
  const d = typeof pts === 'string' ? pts : (o.d || PL(pts));
  const id = 'pm' + (UID++);
  const cap = o.cap || 'round';
  out(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${w - 3}" stroke-linejoin="round" stroke-linecap="${cap}"/></mask>`);
  out(`<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${f1(w + 6 * KS)}" stroke-linejoin="round" stroke-linecap="${cap}"/>`);
  out(`<g${tr(col)}><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="${cap}"/>`);
  const k = w * 0.22;
  out(`<g mask="url(#${id})"><path d="${d}" fill="none" stroke="${colL}" stroke-width="${f1(w * 0.18)}" stroke-linejoin="round" transform="translate(${f1(-k)} ${f1(-k)})"/></g></g>`);
}

function rpoly(pts, r = 30) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by), rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = [bx - (bx - ax) / l1 * rr, by - (by - ay) / l1 * rr];
    const p2 = [bx + (cx - bx) / l2 * rr, by + (cy - by) / l2 * rr];
    d += `L${f1(p1[0])} ${f1(p1[1])}Q${bx} ${by} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  const L = pts[pts.length - 1];
  return d + `L${L[0]} ${L[1]}`;
}

function flange(x, y, w, vertical, col = C.wallD) {
  const t = 10, L = w + 14;
  shape(vertical ? R(x - L / 2, y - t / 2, L, t, 2) : R(x - t / 2, y - L / 2, t, L, 2), col, 2.4);
}

function chev(x, y, rot, col = C.ink, k = 1, op = 0.85) {
  out(`<path d="M-10 -6L0 4L10 -6" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
}

function lamp(x, y0, y1, on = false) {
  line([[x, y0], [x, y1 - 12]], 2);
  if (on) out(`<path d="M${x - 16} ${y1}L${x - 90} ${y1 + 200}H${x + 90}L${x + 16} ${y1}Z" fill="${C.sunL}" opacity=".22"/>`);
  shape(`M${x - 18} ${y1}Q${x - 18} ${y1 - 14} ${x} ${y1 - 14}Q${x + 18} ${y1 - 14} ${x + 18} ${y1}Z`, C.sun, 2.4);
  shape(E(x, y1 + 2, 5), C.sunL, 1.8);
}

function gauge(cx, cy, r, v) {
  shape(E(cx, cy, r), C.cream, 2.6);
  const a0 = -210, a1 = 30, a = (a0 + (a1 - a0) * v) * Math.PI / 180;
  out(`<path d="M${f1(cx + Math.cos(30 * Math.PI / 180) * r * .72)} ${f1(cy + Math.sin(30 * Math.PI / 180) * r * .72)}A${r * .72} ${r * .72} 0 0 0 ${f1(cx + Math.cos(-20 * Math.PI / 180) * r * .72)} ${f1(cy + Math.sin(-20 * Math.PI / 180) * r * .72)}" fill="none" stroke="${C.red}" stroke-width="${r * .18}"/>`);
  line([[cx, cy], [cx + Math.cos(a) * r * .7, cy + Math.sin(a) * r * .7]], 2.6);
  out(`<circle cx="${cx}" cy="${cy}" r="3" fill="${C.ink}"/>`);
}

// Numbered Station Plaque: 2-line Industrial Plaque with Left Number Stub
function plaque(x, y, en, idn, o = {}) {
  if (typeof ZL !== 'undefined' && ZL < 0.22) return 0;
  const w = o.w || 380;
  const h = 58;
  const stub = 54;
  
  shadow(R(x, y, w, h, 4), 6, 5, o.sh || C.shade);
  shape(R(x, y, w, h, 4), o.bg || C.cream, 2.6);
  
  // Left Stub with Number
  if (o.n) {
    fillOnly(R(x + 2, y + 2, stub - 2, h - 4, 3), o.lit !== false ? C.sun : C.wallD);
    out(`<path d="M${x + stub} ${y + 6}V${y + h - 6}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="4 4"/>`);
    shape(E(x + stub / 2, y + h / 2, 17), C.cream, 2.2);
    txt(x + stub / 2, y + h / 2 + 7, String(o.n), 20, { fam: FONT.sans, w: 900, anchor: 'middle' });
  }
  
  // Line 1: English Main (Bold Upper)
  txt(x + stub + 16, y + 25, en, 18, { fam: FONT.sans, w: 900, fill: C.ink, ls: 0.8 });
  // Line 2: Indonesian Sub (Medium)
  if (idn) {
    txt(x + stub + 16, y + 47, idn, 13, { fam: FONT.sans, w: 600, fill: C.groundL });
  }
  return w;
}

// Holmes-style Legend Tag: 2-line tag with color chip
function tag(x, y, en, idn, col, o = {}) {
  if (typeof ZL !== 'undefined' && ZL < 0.22) return 0;
  const w = o.w || 340;
  const h = 50;
  const chipW = 24;
  
  shadow(R(x, y, w, h, 4), 5, 4);
  shape(R(x, y, w, h, 4), C.cream, 2.4);
  
  // Color Chip on Left
  shape(R(x, y, chipW, h, 4), col, 0);
  out(`<path d="M${x + chipW} ${y}V${y + h}" stroke="${C.ink}" stroke-width="2.4"/>`);
  shape(R(x, y, w, h, 4), null, 2.4);
  
  // Line 1: English Tag
  txt(x + chipW + 12, y + 22, en, 15, { fam: FONT.sans, w: 800, ls: 0.6 });
  // Line 2: Indonesian Description
  txt(x + chipW + 12, y + 41, idn, 12, { fam: FONT.sans, w: 600, fill: C.groundL });
  return w;
}

// Little Faceless Worker in White Coat
function worker(x, y, o = {}) {
  if (typeof ZL !== 'undefined' && ZL < 0.22) return;
  const s = o.s || 1, coat = o.coat || C.cream, lean = o.lean || 0, flip = o.flip ? -1 : 1;
  out(`<g transform="translate(${x} ${y}) rotate(${lean}) scale(${s * flip} ${s})">`);
  const arm = (side, a, b = 0, L1 = 13, L2 = 12) => {
    const sx = side * 8, sy = -47, r = Math.PI / 180;
    const ex = sx + Math.sin(a * r) * L1, ey = sy + Math.cos(a * r) * L1;
    const hx = ex + Math.sin((a + b) * r) * L2, hy = ey + Math.cos((a + b) * r) * L2;
    out(`<path d="M${sx} ${sy}L${f1(ex)} ${f1(ey)}L${f1(hx)} ${f1(hy)}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);
    out(`<path d="M${sx} ${sy}L${f1(ex)} ${f1(ey)}L${f1(hx)} ${f1(hy)}" fill="none" stroke="${coat}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`);
    out(`<circle cx="${f1(hx)}" cy="${f1(hy)}" r="3.2" fill="${C.skin}" stroke="${C.ink}" stroke-width="1.6"/>`);
    return [hx, hy];
  };
  const w = o.walk || 0;
  if (o.back !== undefined) arm(-1, o.back[0], o.back[1] || 0);
  if (o.sit) {
    out(`<path d="M-4 -24L14 -22L14 -2M4 -24L20 -22L20 -2" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`);
  } else {
    out(`<path d="M-4 -24L${-6 - w} 0M4 -24L${6 + w} 0" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round"/>`);
    out(`<path d="M${-9 - w} 0h7M${3 + w} 0h7" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>`);
  }
  shape('M-8 -51Q0 -54 8 -51L12 -21Q0 -18 -12 -21Z', coat, 2.2);
  if (coat === C.cream) out(`<path d="M0 -50V-22" stroke="${C.ink}" stroke-width="1.4"/>`);
  shape(E(0, -60, 7.5), C.skin, 2.2);
  if (o.cap) shape('M-8.5 -61Q-8.3 -71 0 -71Q8.3 -71 8.5 -61Z', o.cap, 2);
  let hand = null;
  if (o.front !== undefined) hand = arm(1, o.front[0], o.front[1] || 0);
  if (o.prop) o.prop(hand);
  out('</g>');
}

// Gear
function gear(cx, cy, r, teeth, ang, col = C.sun) {
  let d = ''; const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 + ang * Math.PI / 180;
    const rr = i % 2 ? r : r * 0.82;
    d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ' ' + f1(cy + Math.sin(a) * rr);
  }
  shape(d + 'Z', col, 2.6);
  shape(E(cx, cy, r * 0.42), C.wall, 2.4);
  shape(E(cx, cy, r * 0.12), C.ink, 0);
}

// Floor Slab
function slab(x, y, w, h) {
  shape(R(x, y, w, h), C.blush, 3);
  fillOnly(R(x + 2, y + h - 8, w - 4, 6), C.blushD);
  for (let xx = x + 20; xx < x + w; xx += 44) out(`<circle cx="${xx}" cy="${y + 9}" r="2.4" fill="${C.ink}"/>`);
}

// Factory Room
function room(x, y, w, h, frameCol, o = {}) {
  shadow(R(x, y, w, h), 14, 10, o.sh || C.groundD);
  shape(R(x, y, w, h), frameCol, 3.2);
  shape(R(x + 14, y + 14, w - 28, h - 28), C.wall, 2.4);
  if (o.floor !== false) shape(R(x + 14, y + h - 14 - 22, w - 28, 22), C.wallD, 2.2);
  return { x: x + 14, y: y + 14, w: w - 28, h: h - 28, fl: y + h - 14 - 22 };
}

// Conveyor Belt
function belt(a, b, k = 1) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  gline([a, b], 20 * k + 6 * KS, C.ink);
  gline([a, b], 16 * k, '#4A4D5C');
  for (let s = 10; s <= len - 8; s += 30 * k) {
    const t = s / len;
    out(`<circle cx="${f1(a[0] + (b[0] - a[0]) * t)}" cy="${f1(a[1] + (b[1] - a[1]) * t)}" r="${5.5 * k}" fill="${C.wallD}" stroke="${C.ink}" stroke-width="${f1(1.8 * KS)}"/>`);
  }
}

// Trestle
function trestle(x, ytop, yfl, spread = 24) {
  line([[x - spread, yfl], [x, ytop], [x + spread, yfl]], 5);
  line([[x - spread * 0.6, (ytop + yfl) / 2 + 6], [x + spread * 0.6, (ytop + yfl) / 2 + 6]], 3);
}

// Hero Request Parcel (Data Packet Capsule)
function requestParcel(x, y, k = 1, o = {}) {
  out(`<g transform="translate(${f1(x)} ${f1(y)}) scale(${k}) rotate(${o.rot || 0})">`);
  const W = 110, H = 74;
  shadow(R(-W / 2, -H, W, H, 6), 10, 8, o.sh || C.shade);
  
  shape(R(-W / 2, -H, W, H, 6), o.bg || C.cream, 2.8);
  fillOnly(R(-W / 2, -H + 24, W, 14), o.stripe || C.sun);
  out(`<path d="M${-W / 2} ${-H + 24}H${W / 2}M${-W / 2} ${-H + 38}H${W / 2}" stroke="${C.ink}" stroke-width="2"/>`);
  
  const code = o.label || '#REQ-8942';
  txt(0, -H + 17, code, 13, { fam: FONT.mono, w: 700, anchor: 'middle' });
  
  if (o.sealed) {
    shape(E(W / 2 - 18, -H + 16, 10), C.red, 2);
    txt(W / 2 - 18, -H + 20, '✓', 12, { fam: FONT.sans, w: 900, fill: C.cream, anchor: 'middle' });
  }
  
  if (o.status) {
    shape(R(-W / 2 + 10, -H + 46, W - 20, 20, 3), o.statusBg || C.wallD, 1.8);
    txt(0, -H + 60, o.status, 11, { fam: FONT.mono, w: 800, fill: o.statusCol || C.ink, anchor: 'middle' });
  } else {
    line([[-W / 2 + 12, -H + 52], [W / 2 - 12, -H + 52]], 3, C.ink, 'opacity="0.4"');
    line([[-W / 2 + 12, -H + 60], [-W / 2 + 36, -H + 60]], 3, C.ink, 'opacity="0.4"');
  }
  
  out('</g>');
}

// Math & Easing
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const ei = t => Math.pow(clamp(t), 3);
const pulse = (t, a, d) => (t >= a && t < a + d) ? Math.sin(Math.PI * (t - a) / d) : 0;
const spring = (t, k = 7, z = 0.35) => {
  t = Math.max(0, t);
  return 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t * 1.6);
};
