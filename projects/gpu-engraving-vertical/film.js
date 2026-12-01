// GPU Copperplate Engraving film — Plate LIX (Vertical Folio Edition 1080x1920)
// Driven by content.json and subjects/gpu.js.
import * as B from '/styles/engraving/demo/engine/burin.js';
import { drawSheet, paperTexture, borderInk, engraveText, writeScript, wrapLines, roundelFrame, PAL, FONTS, measure } from '/styles/engraving/demo/engine/plate.js';
import { Wash } from '/styles/engraving/demo/engine/wash.js';
import * as Cu from '/styles/engraving/demo/engine/copper.js';
import { buildGpu } from './subjects/gpu.js';
import { clamp, eio, eo, ss } from '/core/lib.js';

export const W = 1080, H = 1920, BEAT = 0.625;
const PLATE = [40, 50, 1040, 1870], BORDER = [65, 80, 1015, 1840];
const SLOTS = { UL: [195, 1080], LL: [540, 1080], LR: [885, 1080] }, SLOT_ORDER = ['UL', 'LL', 'LR'], RR = 80;
const NOTE = { size: 21, width: 250, lead: 1.15 };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;

export function makeFilm(C, voiceDur = {}) {
  // Center GPU die in upper half of portrait plate
  const gpu = buildGpu({ x: 540, y: 620, s: 0.90 });
  const details = (C.details || []).slice(0, 3);

  // ------------------------------------------------------------------ timeline (seconds)
  // Perfectly calibrated to Indonesian voice line durations:
  // line1 (Hook/Intro): ~8.76s -> 6.40s to 15.16s
  // line2 (FIG 1): ~8.11s      -> 15.55s to 23.66s
  // line3 (FIG 2): ~8.89s      -> 24.30s to 33.19s
  // line4 (FIG 3 & Outro): ~7.94s -> 33.75s to 41.69s (accompanies FIG 3 AND the watercolor wash!)
  const T = {};
  T.hook = [0, 2.5]; T.lift = 2.0; T.peel = [2.5, 3.4];
  T.build = { ol: [2.6, 4.6], h1: [3.3, 5.5], h2: [4.4, 6.2], h3: [5.0, 6.9], border: [3.0, 5.6] };
  T.title = 6.25;

  // Detail timing: zero overlap between FIG 2 and FIG 3
  const s0 = 15.25;
  const D0 = 13.5 * BEAT; // 8.4375s -> 15.25s to 23.6875s
  const s1 = 23.75;
  const D1 = 15.0 * BEAT; // 9.3750s -> 23.75s to 33.125s (FIG 2 voice finishes completely at 33.19s)
  const s2 = 33.25;
  const D2 = 8.0 * BEAT;  // 5.0000s -> 33.25s to 38.25s (FIG 3 lands smoothly)

  const dets = [];
  const starts = [s0, s1, s2];
  const durs = [D0, D1, D2];
  const roles = ['A', 'B', 'C'];
  details.forEach((d, i) => {
    dets.push({ ...d, i, s: starts[i], D: durs[i], long: i === 0, role: roles[i] });
  });

  T.d0 = s0;
  T.dEnd = s2 + D2; // 38.25s
  T.gather = [37.5, 38.25];
  T.silence = [38.25, 38.5]; // micro-breath only, NO dead silence!
  T.colour = [38.5, 46.5];  // watercolor wash blooms right with line 4 payoff!
  T.landing = [46.5, 50.5];
  T.end = [50.5, 56.25];
  const DUR = T.end[1]; // 56.25s (90 beats = 22.5 bars @ 96 BPM)

  // ------------------------------------------------------------------ ink schedules
  const ink = gpu.ink;
  ink.schedule('ol0', -2.6, 4.2, { conc: 1 });
  ink.schedule('ol', ...T.build.ol, { conc: 16 });
  ink.schedule('h1', ...T.build.h1, { conc: 70 });
  ink.schedule('h2', ...T.build.h2, { conc: 70 });
  ink.schedule('h3', ...T.build.h3, { conc: 90 });
  ink.build();

  const guide = new B.Ink();
  guide.S = ink.S.filter(x => x.g === 'ol' || x.g === 'ol0').map(x => ({ ...x, s0: -20, s1: -19 }));
  guide.build();

  const frameInk = new B.Ink();
  borderInk(frameInk, BORDER);
  frameInk.schedule('main', ...T.build.border, { conc: 1.2 });
  frameInk.build();

  // ------------------------------------------------------------------ details: slots & leaders
  for (const d of dets) {
    d.slotName = SLOT_ORDER[d.i]; d.slot = SLOTS[d.slotName];
    const f = gpu.focus[d.focus] || gpu.focus.cores;
    d.f = { x: f.x, y: f.y, r: f.r };
    d.art = { magnify: true, regions: {} };

    const a = d.i === 0 ? { push: [0, 1.2], ring: [1.1, 1.5], burn: [1.15, 1.45], cont: [1.4, 3.8], travel: [2.0, 3.6], name: 3.5, latin: 3.8, note: 4.1 }
            : d.role === 'B' ? { push: [0, 1.0], ring: [0.6, 1.0], burn: [0.65, 0.95], cont: [0.9, 2.8], travel: [1.2, 2.4], name: 2.3, latin: 2.6, note: 2.9 }
                        : { push: [0, 0.8], ring: [0.5, 0.8], burn: [0.55, 0.8], cont: [0.7, 2.2], travel: [0.9, 1.9], name: 1.8, latin: 2.1, note: 2.4 };
    for (const k in a) a[k] = Array.isArray(a[k]) ? a[k].map(v => v + d.s) : a[k] + d.s;
    d.a = a;

    d.lab = { name: `FIG. ${d.i + 1}.`, latin: d.latin || '', note: d.note || '' };

    const rim = (px, py) => { const dx = px - d.slot[0], dy = py - d.slot[1], L = Math.hypot(dx, dy); return [d.slot[0] + dx / L * RR, d.slot[1] + dy / L * RR]; };
    d.r0 = rim(d.f.x, d.f.y);
    d.wp = null;
  }

  // ------------------------------------------------------------------ hand colouring wash
  const colours = Object.fromEntries((C.colors || []).map(c => [c.region, c.color]));
  const wash = new Wash({ scale: 1.5 });
  const cOrder = (C.colors || []).map(c => c.region);
  const c0 = T.colour[0] + 0.1;
  cOrder.forEach((name, k) => {
    const r = gpu.regions[name]; if (!r) return;
    const t0 = c0 + k * 0.55;
    const origin = [r.bbox[0] + (r.bbox[2] - r.bbox[0]) * 0.5, r.bbox[1] + (r.bbox[3] - r.bbox[1]) * 0.5];
    wash.add({
      path: r.path,
      polys: r.polys,
      color: colours[name] || '#d48b28',
      alpha: 0.72,
      origin,
      t0,
      dur: 1.5,
      seed: k + 1,
      spill: 3.5,
      lift: 0.6
    });
  });

  // ------------------------------------------------------------------ voice plan & subtitles
  // Clean 1-to-1 mapping: each line called exactly once at its appropriate section
  const lines = (C.voice && C.voice.lines) || [];
  const vd = id => voiceDur[id] || Math.max(1.8, (lines.find(l => l.id === id)?.text.length || 30) / 14);
  const vo = [];
  const put = (id, t) => { const l = lines.find(x => x.id === id); if (l) vo.push({ id, t0: t, t1: t + vd(id), text: l.text }); };
  put('line1', T.title + 0.15); // 6.40s -> ~15.16s
  put('line2', s0 + 0.3);        // 15.55s -> ~23.66s (FIG 1)
  put('line3', s1 + 0.3);        // 24.05s -> ~32.94s (FIG 2)
  put('line4', s2 + 0.4);        // 33.65s -> ~41.59s (FIG 3 & watercolor wash payoff!)

  const subs = vo.map((v, i) => ({
    t0: v.t0 - 0.1,
    t1: Math.min(v.t1 + 0.5, vo[i + 1] ? vo[i + 1].t0 - 0.2 : 1e9),
    text: v.text
  }));

  // ------------------------------------------------------------------ camera
  const first = ink.S.find(x => x.g === 'ol0') || ink.S[0];
  const tipAt = t => {
    const f = (first.n - 1) * clamp((t - first.s0) / (first.s1 - first.s0)), j = Math.min(first.n - 2, Math.floor(f)), u = f - j, xy = first.xy;
    const x = xy[2 * j] + (xy[2 * j + 2] - xy[2 * j]) * u, y = xy[2 * j + 1] + (xy[2 * j + 3] - xy[2 * j + 1]) * u;
    const k0 = Math.max(0, j - 3), k1 = Math.min(first.n - 1, j + 4), dx = xy[2 * k1] - xy[2 * k0], dy = xy[2 * k1 + 1] - xy[2 * k0 + 1], L = Math.hypot(dx, dy) || 1;
    return { x, y, dx: dx / L, dy: dy / L };
  };
  const HOOKZ = 3.6;
  const followCam = t => { const tp = tipAt(Math.min(t, T.lift)); return { cx: tp.x + 10, cy: tp.y + 15, z: HOOKZ * (1 - 0.03 * Math.min(t, 3)), rot: -0.04 + 0.01 * Math.min(t, 3) }; };
  const WIDE = { cx: 540, cy: 960, z: 1, rot: 0 };
  const keys = [];
  const K = (t, c, e = eio) => keys.push([t, c, e]);
  K(T.peel[1], followCam(T.peel[1]));
  K(6.2, WIDE);
  K(T.d0, WIDE);

  const frameFor = d => {
    return { cx: d.slot[0], cy: d.slot[1] + 20, z: 1.55, rot: 0 };
  };

  for (const d of dets) {
    const a = d.a, fr = frameFor(d);
    if (d.i === 0) {
      d.st = { x: d.f.x + 8, y: d.f.y + 2 };
      K(a.push[1], { cx: d.f.x + 10, cy: d.f.y + 4, z: 3.5, rot: 0.01 });
      K(a.travel[0], { cx: d.st.x, cy: d.st.y, z: 3.6, rot: 0.008 }, x => x);
      K(a.travel[1] + 0.6, fr);
      K(d.s + d.D, fr, x => x);
    } else if (d.role === 'B') {
      K(a.push[1], fr);
      K(d.s + d.D, fr, x => x);
    } else {
      K(a.push[1], WIDE);
      K(d.s + 1.8, WIDE, x => x);
      K(d.s + 2.8, fr);
      K(d.s + d.D, fr, x => x);
    }
  }

  K(T.gather[1] - 0.1, WIDE); K(T.colour[0], WIDE);
  K(T.colour[0] + 3.0, { cx: 540, cy: 680, z: 1.08, rot: -0.001 }); K(T.colour[1], WIDE);
  K(T.end[1] + 1, WIDE);

  const camAt = t => {
    if (t <= T.peel[1]) return followCam(t);
    const d0 = dets[0];
    if (d0 && t >= d0.a.travel[0] && t <= d0.a.travel[1] + 0.6) {
      const a = d0.a, u = seg(t, a.travel[0], a.travel[1] + 0.6), r = roundelAt(d0, Math.min(t, a.travel[1])), fr = frameFor(d0);
      const z = Math.exp(lerp(Math.log(3.6), Math.log(fr.z), eio(u))), w = Math.pow(ss(u), 1.6), k0 = ss(seg(t, a.travel[0], a.travel[0] + 0.5));
      const fx = lerp(d0.st.x, r.x, k0), fy = lerp(d0.st.y, r.y, k0);
      return { cx: lerp(fx, fr.cx, w), cy: lerp(fy, fr.cy, w), z, rot: lerp(0.008, 0, u) };
    }
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const [ta, ca] = keys[i], nx = keys[i + 1]; if (!nx) return ca;
    const [tb, cb, e] = nx; const u = e(seg(t, ta, tb));
    const za = Math.log(ca.z), zb = Math.log(cb.z), z = Math.exp(lerp(za, zb, u));
    const wa = 1 / ca.z, wb = 1 / cb.z, v = Math.abs(wb - wa) > 1e-6 ? (1 / z - wa) / (wb - wa) : u;
    const k = Math.abs(za - zb) > 0.3 ? clamp(v) : u;
    return { cx: lerp(ca.cx, cb.cx, k), cy: lerp(ca.cy, cb.cy, k), z, rot: lerp(ca.rot || 0, cb.rot || 0, u) };
  };

  function roundelAt(d, t) {
    const a = d.a; if (t < a.ring[0]) return null;
    const u = eio(seg(t, ...a.travel));
    const x = lerp(d.f.x, d.slot[0], u), y = lerp(d.f.y, d.slot[1], u) - Math.sin(u * Math.PI) * 25, r = Math.exp(lerp(Math.log(d.f.r), Math.log(RR), u));
    return { x, y, r, ring: seg(t, ...a.ring), burn: seg(t, ...a.burn), travel: u };
  }

  function applyCam(ctx, c, pre = null) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (pre) ctx.transform(...pre);
    ctx.translate(W / 2, H / 2);
    ctx.rotate(c.rot || 0);
    ctx.scale(c.z, c.z);
    ctx.translate(-c.cx, -c.cy);
  }

  function drawLeader(ctx, d, r, t) {
    const f = [d.f.x, d.f.y];
    const dx = f[0] - r.x, dy = f[1] - r.y, L = Math.hypot(dx, dy) || 1;
    if (L < r.r + 6) return;
    const end = [r.x + dx / L * r.r, r.y + dy / L * r.r];
    ctx.save();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(...f); ctx.lineTo(...end); ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.beginPath(); ctx.arc(f[0], f[1], 2.2, 0, 7); ctx.fill();
    ctx.restore();
    engraveText(ctx, String(d.i + 1), f[0] + 12, f[1] - 8, { size: 15, italic: true, p: seg(t, d.a.travel[1] - 0.3, d.a.travel[1] + 0.2) });
  }

  function drawPaperScene(ctx, t, cam, { noColour = false, pre = null, inkOnly = false } = {}) {
    applyCam(ctx, cam, pre);
    if (!inkOnly) drawSheet(ctx, { W, H, plate: PLATE });
    if (!noColour) wash.draw(ctx, t);
    ink.draw(ctx, t);
    frameInk.draw(ctx, t);
    if (inkOnly) return;

    // Headings (Vertical layout)
    const tt = T.title;
    engraveText(ctx, String(C.title || '').toUpperCase() + '.', 540, 205, { size: 40, weight: 600, track: 0.14, p: seg(t, tt, tt + 0.9) });
    engraveText(ctx, C.latin || '', 540, 248, { size: 22, italic: true, weight: 400, p: seg(t, tt + 0.45, tt + 1.1) });

    const tg = T.gather[0];
    engraveText(ctx, String(C.plate_no || '').toUpperCase() + '.', BORDER[2] - 14, 140, { size: 18, weight: 600, track: 0.12, align: 'right', p: seg(t, tg + 0.1, tg + 0.6) });
    engraveText(ctx, String(C.series || '').toUpperCase(), 540, 140, { size: 13, weight: 500, track: 0.16, align: 'center', p: seg(t, tg + 0.2, tg + 1.0) });

    // Roundels and leaders
    for (const d of dets) {
      const r = roundelAt(d, t);
      if (r && r.travel > 0) drawLeader(ctx, d, r, t);
    }

    dets.forEach((d) => {
      const r = roundelAt(d, t); if (!r) return;
      ctx.save(); ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = PAL.paper; ctx.fillRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(paperTexture(W, H), 0, 0, W, H);
      ctx.globalAlpha = 0.55 * ss(r.burn); ctx.fillStyle = PAL.plateTone;
      ctx.fillRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

      ctx.translate(r.x, r.y);
      const k = r.r / 500; ctx.scale(k, k);
      const M = 500 / (d.f.r * 2.2), tb = t < d.a.cont[0] ? -99 : lerp(-2.7, 7.0, seg(t, ...d.a.cont));
      ctx.scale(M, M); ctx.translate(-d.f.x, -d.f.y);
      if (!noColour) wash.draw(ctx, t);
      ink.draw(ctx, tb, { wScale: 0.55 });
      ctx.restore();

      roundelFrame(ctx, r.x, r.y, r.r, { p: r.ring, w: 1.8 });

      const lx = d.slot[0], ly = d.slot[1] + RR;
      if (t > d.a.name) {
        engraveText(ctx, `FIG. ${d.i + 1}.`, lx, ly + 22, { size: 12, weight: 600, track: 0.16, p: seg(t, d.a.name, d.a.name + 0.5) });
        engraveText(ctx, String(d.name || '').toUpperCase(), lx, ly + 40, { size: 11, weight: 600, track: 0.10, p: seg(t, d.a.name + 0.1, d.a.name + 0.6) });
        engraveText(ctx, d.lab.latin, lx, ly + 58, { size: 14, italic: true, weight: 400, p: seg(t, d.a.latin, d.a.latin + 0.55) });
        const lines = wrapLines(ctx, d.lab.note, NOTE.width, { size: NOTE.size, font: FONTS.script });
        const np = seg(t, d.a.note, d.a.note + 1.1);
        lines.forEach((ln, q) => writeScript(ctx, ln, lx, ly + 82 + q * NOTE.size * NOTE.lead, { size: NOTE.size, p: clamp(np * lines.length - q) }));
      }
    });

    // Roundels and leaders done cleanly without overlapping colophon
  }

  function screenOf(cam, px, py) {
    const m = new DOMMatrix().translateSelf(W / 2, H / 2).rotateSelf(cam.rot * 180 / Math.PI).scaleSelf(cam.z, cam.z).translateSelf(-cam.cx, -cam.cy);
    const pt = m.transformPoint(new DOMPoint(px, py));
    return [pt.x, pt.y];
  }

  function drawCopperScene(ctx, t, cam) {
    applyCam(ctx, cam);
    Cu.drawCopper(ctx, [-300, -300, W + 300, H + 300]);
    Cu.copperLight(ctx, W, H, cam);
    applyCam(ctx, cam);
    guide.draw(ctx, Infinity, { color: 'rgba(255,226,196,0.4)', wScale: 0.3, dx: -0.25, dy: -0.25 });
    guide.draw(ctx, Infinity, { color: 'rgba(60,24,8,0.25)', wScale: 0.2, dx: 0.2, dy: 0.2 });
    Cu.drawGrooves(ctx, ink, Math.min(t, T.lift + 0.001), { zoom: cam.z });
    const tp = tipAt(Math.min(t, T.lift)), sp = screenOf(cam, tp.x, tp.y), dv = [tp.dx * Math.cos(cam.rot) - tp.dy * Math.sin(cam.rot), tp.dx * Math.sin(cam.rot) + tp.dy * Math.cos(cam.rot)];
    const lift = ss(seg(t, T.lift, T.lift + 0.35));
    const cut = (Math.min(t, T.lift) + 1.6) * 150;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    Cu.drawSwarf(ctx, sp, dv, cut, { s: 1.25 });
    Cu.drawBurin(ctx, sp, dv, { s: 1.1, lift });
    ctx.restore();
  }

  function drawSubs(ctx, t) {
    const sb = subs.find(x => t >= x.t0 && t < x.t1); if (!sb) return;
    const a = Math.min(seg(t, sb.t0, sb.t0 + 0.25), 1 - seg(t, sb.t1 - 0.2, sb.t1));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const size = 32, lines = wrapLines(ctx, sb.text, 820, { size, font: FONTS.script });
    const lh = size * 1.18, hgt = lines.length * lh + 22, wid = Math.max(...lines.map(l => measure(ctx, l, { size, font: FONTS.script, weight: 400 }).tw)) + 60;
    const y1 = 1480, y0 = y1 - hgt, x0 = 540 - wid / 2;
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(60,40,20,0.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#f4eddb'; ctx.beginPath();
    const R = B.RNG(7); ctx.moveTo(x0, y0);
    for (let x = x0; x <= x0 + wid; x += 14) ctx.lineTo(x, y0 + (R() - 0.5) * 2.2);
    for (let y = y0; y <= y1; y += 12) ctx.lineTo(x0 + wid + (R() - 0.5) * 2, y);
    for (let x = x0 + wid; x >= x0; x -= 14) ctx.lineTo(x, y1 + (R() - 0.5) * 2.2);
    for (let y = y1; y >= y0; y -= 12) ctx.lineTo(x0 + (R() - 0.5) * 2, y);
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    lines.forEach((ln, i) => writeScript(ctx, ln, 540, y0 + 12 + lh * (i + 0.8), { size, color: '#2b1e14', p: 1, alpha: a }));
    ctx.restore();
  }

  function drawFlourish(ctx, cx, cy, s = 1, p = 1) {
    if (p <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.2);
    ctx.strokeStyle = '#2b1e14';
    ctx.fillStyle = '#2b1e14';
    ctx.lineWidth = 1.3 * s;

    // Center fleur / diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8 * s);
    ctx.lineTo(cx + 7 * s, cy);
    ctx.lineTo(cx, cy + 8 * s);
    ctx.lineTo(cx - 7 * s, cy);
    ctx.closePath();
    ctx.fill();

    // Small side accent dots
    ctx.beginPath();
    ctx.arc(cx - 16 * s, cy, 2.2 * s, 0, Math.PI * 2);
    ctx.arc(cx + 16 * s, cy, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();

    // Symmetrical ornate copperplate wings
    ctx.beginPath();
    ctx.moveTo(cx - 24 * s, cy);
    ctx.bezierCurveTo(cx - 50 * s, cy - 10 * s, cx - 85 * s, cy + 10 * s, cx - 120 * s, cy);
    ctx.bezierCurveTo(cx - 145 * s, cy - 7 * s, cx - 160 * s, cy + 12 * s, cx - 142 * s, cy + 14 * s);
    ctx.bezierCurveTo(cx - 125 * s, cy + 14 * s, cx - 110 * s, cy - 2 * s, cx - 130 * s, cy - 2 * s);
    ctx.moveTo(cx + 24 * s, cy);
    ctx.bezierCurveTo(cx + 50 * s, cy - 10 * s, cx + 85 * s, cy + 10 * s, cx + 120 * s, cy);
    ctx.bezierCurveTo(cx + 145 * s, cy - 7 * s, cx + 160 * s, cy + 12 * s, cx + 142 * s, cy + 14 * s);
    ctx.bezierCurveTo(cx + 125 * s, cy + 14 * s, cx + 110 * s, cy - 2 * s, cx + 130 * s, cy - 2 * s);
    ctx.stroke();

    ctx.restore();
  }

  function drawEnd(ctx, t) {
    const p = seg(t, T.end[0], T.end[0] + 0.7); if (p <= 0) return;
    const y = lerp(-H - 40, 0, eo(p));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(0, y);
    ctx.fillStyle = 'rgba(246,241,229,0.96)'; ctx.fillRect(0, 0, W, H + 40);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.28;
    ctx.drawImage(paperTexture(W, H), 0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    const g = ctx.createLinearGradient(0, H - 40, 0, H + 40);
    g.addColorStop(0, 'rgba(120,100,70,0)'); g.addColorStop(1, 'rgba(120,100,70,0.25)');
    ctx.fillStyle = g; ctx.fillRect(0, H - 40, W, 80);

    const e0 = T.end[0] + 0.25, E = C.end || {}, q = (a, b) => seg(t, e0 + a, e0 + b);

    // Decorative copperplate vignette flourish at top
    drawFlourish(ctx, 540, 720, 1.15, q(0, 0.4));

    // Film title & series
    engraveText(ctx, String(E.film_title || C.title || 'The Graphics Processor').toUpperCase(), 540, 795, {
      size: 40, weight: 600, track: 0.16, p: q(0.05, 0.45)
    });
    engraveText(ctx, E.subtitle || 'Philosophia Mechanica · Pl. LIX', 540, 845, {
      size: 22, italic: true, p: q(0.1, 0.5)
    });

    // Elegant divider flourish
    drawFlourish(ctx, 540, 915, 0.85, q(0.15, 0.55));

    // Sweet ending closing thought in expressive cursive script
    writeScript(ctx, 'Dari jutaan kalkulasi renik,', 540, 1005, {
      size: 34, p: q(0.2, 0.6), color: '#2b1e14'
    });
    writeScript(ctx, 'tercipta semesta visual di hadapan kita.', 540, 1055, {
      size: 34, p: q(0.25, 0.65), color: '#2b1e14'
    });

    // Classical Finis
    engraveText(ctx, E.finis || '— FINIS —', 540, 1150, {
      size: 26, weight: 600, track: 0.24, p: q(0.3, 0.7)
    });

    // Sweet farewell tagline
    writeScript(ctx, E.tagline || 'Sampai jumpa di eksplorasi berikutnya.', 540, 1225, {
      size: 28, p: q(0.35, 0.75), color: '#554030'
    });

    // Bottom subtle flourish
    drawFlourish(ctx, 540, 1285, 0.65, q(0.4, 0.8));

    // Gentle fade out at the very end
    const fadeOut = seg(t, DUR - 0.7, DUR);
    if (fadeOut > 0) {
      ctx.fillStyle = `rgba(18, 12, 8, ${fadeOut})`;
      ctx.fillRect(0, 0, W, H + 40);
    }

    ctx.restore();
  }

  // Exact, smooth paper peel mechanics from Lemo-Opuscar core engine
  function drawPeel(ctx, t, cam) {
    const u = ss(seg(t, ...T.peel)) * 0.7 + seg(t, ...T.peel) * 0.3;
    const dir = [0.8, 0.6], span = 3500;
    const off = lerp(-span / 2 - 260, span / 2 + 260, u);
    const c = [W / 2 - dir[0] * off, H / 2 - dir[1] * off];
    const n = [-dir[1], dir[0]], fw = 380;
    const band = (d0, d1) => {
      const A = [c[0] + dir[0] * d0, c[1] + dir[1] * d0], Bp = [c[0] + dir[0] * d1, c[1] + dir[1] * d1];
      ctx.beginPath();
      ctx.moveTo(A[0] + n[0] * 4000, A[1] + n[1] * 4000);
      ctx.lineTo(A[0] - n[0] * 4000, A[1] - n[1] * 4000);
      ctx.lineTo(Bp[0] - n[0] * 4000, Bp[1] - n[1] * 4000);
      ctx.lineTo(Bp[0] + n[0] * 4000, Bp[1] + n[1] * 4000);
      ctx.closePath();
    };

    drawCopperScene(ctx, t, cam);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    band(0, 5000);
    ctx.clip();
    drawPaperScene(ctx, t, cam, { noColour: true });
    ctx.restore();

    // Shadow of the lifted sheet on the copper
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    band(-fw * 0.9, -fw * 2.2);
    ctx.clip();
    const sg = ctx.createLinearGradient(c[0] - dir[0] * fw * 0.9, c[1] - dir[1] * fw * 0.9, c[0] - dir[0] * fw * 2.2, c[1] - dir[1] * fw * 2.2);
    sg.addColorStop(0, 'rgba(30,10,2,0.6)'); sg.addColorStop(1, 'rgba(30,10,2,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // The flap: curling sheet showing its back
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    band(0, -fw);
    ctx.clip();
    ctx.fillStyle = '#efe6d0'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(paperTexture(W, H), 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    const dx = dir[0], dy = dir[1], cd = c[0] * dx + c[1] * dy;
    const M = [1 - 2 * dx * dx, -2 * dx * dy, -2 * dx * dy, 1 - 2 * dy * dy, 2 * cd * dx, 2 * cd * dy];
    ctx.globalAlpha = 0.28; ctx.filter = 'blur(0.8px)';
    drawPaperScene(ctx, t, cam, { noColour: true, pre: M, inkOnly: true });
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fg = ctx.createLinearGradient(c[0], c[1], c[0] - dir[0] * fw, c[1] - dir[1] * fw);
    fg.addColorStop(0, 'rgba(70,52,28,0.55)');
    fg.addColorStop(0.06, 'rgba(120,96,60,0.2)');
    fg.addColorStop(0.22, 'rgba(255,252,242,0.55)');
    fg.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    fg.addColorStop(0.85, 'rgba(120,96,60,0.25)');
    fg.addColorStop(1, 'rgba(80,60,34,0.45)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = 'rgba(80,60,34,0.5)';
    ctx.lineWidth = 1.4;
    band(-fw, -fw - 0.01);
    ctx.stroke();
    ctx.restore();
  }

  function render(ctx, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const cam = camAt(t);
    if (t < T.peel[0]) drawCopperScene(ctx, t, cam);
    else if (t < T.peel[1]) drawPeel(ctx, t, cam);
    else drawPaperScene(ctx, t, cam);
    drawSubs(ctx, t);
    drawEnd(ctx, t);
  }

  // ------------------------------------------------------------------ events for mix.py
  const EV = [];
  EV.push({ t: 0, type: 'burin', until: T.lift });
  EV.push({ t: T.lift, type: 'lift' });
  EV.push({ t: T.peel[0] - 0.25, type: 'press' });
  EV.push({ t: T.peel[0], type: 'peel' });
  EV.push({ t: T.build.ol[0], type: 'hatch', until: T.build.h3[1] });
  EV.push({ t: T.build.ol[0], type: 'pass', g: 'ol' });
  EV.push({ t: T.build.h1[0], type: 'pass', g: 'h1' });
  EV.push({ t: T.build.h2[0], type: 'pass', g: 'h2' });
  EV.push({ t: T.build.h3[0], type: 'pass', g: 'h3' });
  EV.push({ t: T.title, type: 'title', n: 23, dur: 0.9 });
  vo.forEach(v => EV.push({ t: v.t0, type: 'vo', id: v.id, dur: v.t1 - v.t0 }));

  dets.forEach(d => {
    const a = d.a;
    EV.push({ t: d.s, type: 'push', i: d.i, role: d.role, dur: d.D });
    EV.push({ t: a.ring[0], type: 'ring', i: d.i });
    EV.push({ t: a.burn[0], type: 'burnish', i: d.i });
    EV.push({ t: a.cont[0], type: 'cut', until: a.cont[1], i: d.i });
    EV.push({ t: a.travel[0], type: 'travel', until: a.travel[1], i: d.i });
    EV.push({ t: a.travel[1] - 0.1, type: 'letters', dur: 0.6 });
    EV.push({ t: a.travel[1], type: 'land', i: d.i });
    EV.push({ t: a.note, type: 'quill', dur: 1.1, i: d.i });
  });

  EV.push({ t: T.gather[0], type: 'natsize' });
  EV.push({ t: T.silence[0], type: 'silence', until: T.silence[1] });
  cOrder.forEach((region, k) => EV.push({ t: c0 + k * 0.42, type: 'drop', region }));
  EV.push({ t: T.landing[0], type: 'landing' });
  EV.push({ t: T.landing[0] + 0.05, type: 'letters', dur: 0.75 });
  EV.push({ t: T.landing[0] + 1.0, type: 'dot' });
  EV.push({ t: T.landing[0] + 1.2, type: 'dot' });
  EV.push({ t: T.landing[0] + 3.2, type: 'tissue' });

  function texts(t) {
    const out = [];
    if (t > T.title) {
      out.push({ id: 'title', text: C.title || '', x0: 100, y0: 160, x1: 980, y1: 220 });
      out.push({ id: 'latin', text: C.latin || '', x0: 100, y0: 225, x1: 980, y1: 270 });
    }
    dets.forEach(d => {
      if (t > d.a.name) {
        const lx = d.slot[0], ly = d.slot[1] + RR;
        out.push({ id: `fig_${d.i + 1}`, text: String(d.name || ''), x0: lx - 120, y0: ly + 10, x1: lx + 120, y1: ly + 50 });
        out.push({ id: `note_${d.i + 1}`, text: d.lab.note, x0: lx - 120, y0: ly + 70, x1: lx + 120, y1: ly + 140 });
      }
    });
    const sb = subs.find(x => t >= x.t0 && t < x.t1);
    if (sb) out.push({ id: 'sub', text: sb.text, x0: 120, y0: 1750, x1: 960, y1: 1820 });
    return out;
  }

  return { DUR, EV, T, render, texts };
}
