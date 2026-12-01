// Refined Overlay layer for NVIDIA RTX GPU Teardown (Vertical 1080×1920)
// Anchored 3D projected labels, perspective dimension lines, safe-zone subtitles, title card.
import * as THREE from 'three';
import { clamp, seg, ss, eo } from '/core/lib.js';
import * as TL from './timeline.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
const SANS = '"Inter", sans-serif', MONO = '"JBMono", monospace';
const INK = '#f1efe9', DIM = 'rgba(241,239,233,.68)', ACC = '#ff6b3d', LINE = 'rgba(241,239,233,.8)';
const SUB_FONT = `500 35px ${SANS}`;

let CUES = null, texts = [];

export async function initOverlay() {
  try {
    CUES = await (await fetch('cues.json')).json();
  } catch (e) {
    console.warn("Could not load cues.json, using fallback", e);
  }
}

export const overlayTexts = () => texts;

const v3 = new THREE.Vector3();
let CAM, Wd = 1080, Hd = 1920;

const proj = (v) => {
  v3.copy(v).project(CAM);
  return [(v3.x + 1) / 2 * Wd, (1 - v3.y) / 2 * Hd, v3.z];
};

const fade = (t, a, d = 0.28) => ss(seg(t, a, a + d));

// Draw Leader Line & Anchored Text with non-overlapping vertical stack
function drawLabel(t, o) {
  const { t0, t1, a, lx, ly, idx, name, spec, id, align = 'left' } = o;
  const dl = eo(seg(t, t0, t0 + 0.35));
  const tx = fade(t, t0 + 0.15, 0.28);
  const out = 1 - fade(t, t1 - 0.28, 0.28);
  if (dl <= 0 || out <= 0) return;

  const [ax, ay, az] = a;
  if (az > 1.0) return; // Behind camera

  const dir = align === 'left' ? 1 : (align === 'right' ? -1 : 0);
  const elbowX = ax + (lx - ax) * 0.55;
  const elbowY = ly;

  g.globalAlpha = out;

  // Circular anchor on part
  g.fillStyle = ACC;
  g.beginPath();
  g.arc(ax, ay, 4, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = 'rgba(255, 107, 61, 0.45)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(ax, ay, 4 + 7 * dl, 0, Math.PI * 2);
  g.stroke();

  // Leader line
  g.strokeStyle = LINE;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(elbowX, elbowY);
  g.lineTo(lx, ly);
  g.stroke();

  if (tx <= 0) return;

  g.globalAlpha = out * tx;
  const dx = (1 - tx) * 10 * (dir || 1);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';

  g.save();
  // 1. Index line above
  if (idx) {
    g.fillStyle = ACC;
    g.font = `600 15px ${MONO}`;
    g.fillText(idx, lx + dx, ly - 18);
  }

  // 2. Component Name
  g.fillStyle = INK;
  g.font = `600 27px ${SANS}`;
  g.fillText(name, lx + dx, ly + 8);

  // 3. Spec line below
  if (spec) {
    g.fillStyle = DIM;
    g.font = `400 16px ${MONO}`;
    g.fillText(spec, lx + dx, ly + 32);
  }
  g.restore();

  g.textAlign = 'left';
  if (tx > 0.98 && out > 0.98) {
    texts.push({ id, text: `${idx ? idx + ' ' : ''}${name} ${spec || ''}`, x0: lx - 40, y0: ly - 35, x1: lx + 280, y1: ly + 40 });
  }
}

// Draw 3D Perspective Dimension Line
function drawDimension(t, o) {
  const { t0, t1, A, B, ext = [], text, id, sub } = o;
  const k = eo(seg(t, t0, t0 + 0.45));
  const out = 1 - fade(t, t1 - 0.28, 0.28);
  if (k <= 0 || out <= 0) return;

  const a = proj(A), b = proj(B);
  if (a[2] > 1.0 || b[2] > 1.0) return;

  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;

  g.globalAlpha = out;
  g.strokeStyle = ACC;
  g.lineWidth = 1.6;

  // Extension ticks
  for (const [p, q] of ext) {
    const p1 = proj(p), q1 = proj(q);
    g.beginPath();
    g.moveTo(p1[0], p1[1]);
    g.lineTo(p1[0] + (q1[0] - p1[0]) * k, p1[1] + (q1[1] - p1[1]) * k);
    g.stroke();
  }

  // Main dimension line
  g.beginPath();
  g.moveTo(mx + (a[0] - mx) * k, my + (a[1] - my) * k);
  g.lineTo(mx + (b[0] - mx) * k, my + (b[1] - my) * k);
  g.stroke();

  // 45-degree arrow ticks at ends
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (const p of [a, b]) {
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(ang - Math.PI / 4);
    g.beginPath();
    g.moveTo(-7 * k, 0);
    g.lineTo(7 * k, 0);
    g.stroke();
    g.restore();
  }

  const tA = fade(t, t0 + 0.25, 0.25);
  if (tA <= 0) return;

  let ra = ang;
  if (ra > Math.PI / 2) ra -= Math.PI;
  if (ra < -Math.PI / 2) ra += Math.PI;

  g.save();
  g.translate(mx, my);
  g.rotate(ra);
  g.globalAlpha = out * tA;
  g.textAlign = 'center';

  g.font = `600 24px ${MONO}`;
  const w = g.measureText(text).width;
  g.fillStyle = 'rgba(15, 17, 20, 0.9)';
  g.fillRect(-w / 2 - 12, -34, w + 24, 34);

  g.fillStyle = INK;
  g.fillText(text, 0, -9);

  if (sub) {
    g.font = `500 16px ${SANS}`;
    g.fillStyle = DIM;
    g.fillText(sub, 0, -42);
  }
  g.restore();
  g.textAlign = 'left';
}

export function drawOverlay(t, cam, ctx) {
  CAM = cam;
  Wd = ctx.W || 1080;
  Hd = ctx.H || 1920;
  texts = [];

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, Wd, Hd);

  const { world, layers } = ctx;

  // 1. Five Layer Labels (t ~ 5.5 to 14.5)
  if (t >= TL.T_EXPLODE + 0.4 && t <= TL.T_MACRO_VC) {
    // 5 clean slots strictly bounded between y=260 and y=1000
    const layerDefs = [
      { id: 'shroud', k: 'shroud', pos: [72, 18, 0], idx: '01', name: 'Penutup Kipas', spec: '110mm FDB · Al-Mg Alloy', lx: Wd - 100, ly: 260, align: 'right' },
      { id: 'heatsink', k: 'heatsink', pos: [-70, 12, 0], idx: '02', name: 'Pendingin Uap Tembaga', spec: 'Nickel Base · 6 Heatpipes', lx: 100, ly: 440, align: 'left' },
      { id: 'midplate', k: 'midplate', pos: [80, 2, 0], idx: '03', name: 'Pelat Penguat Bodi', spec: 'Die-cast Armor · 2.0 mm', lx: Wd - 100, ly: 620, align: 'right' },
      { id: 'pcb', k: 'pcb', pos: [-70, 0, 0], idx: '04', name: 'Papan Sirkuit PCB', spec: '14-Layer · AD102 Core', lx: 100, ly: 800, align: 'left' },
      { id: 'backplate', k: 'backplate', pos: [60, -2, 0], idx: '05', name: 'Pelat Belakang Logam', spec: 'Anodized Flow-Through', lx: Wd - 100, ly: 990, align: 'right' }
    ];

    layerDefs.forEach((ld, i) => {
      const worldPos = world(ld.k, ...ld.pos);
      const pt = proj(worldPos);
      drawLabel(t, {
        id: ld.id,
        t0: TL.T_EXPLODE + 0.5 + i * 0.35,
        t1: TL.T_MACRO_VC - 0.2,
        a: pt,
        lx: ld.lx,
        ly: ld.ly,
        idx: ld.idx,
        name: ld.name,
        spec: ld.spec,
        align: ld.align
      });
    });
  }

  // 2. Macro Dive 1: Copper Vapor Chamber & Heatpipe (t ~ 15.0 to 22.8)
  if (t >= TL.T_MACRO_VC && t <= TL.T_MACRO_DIE) {
    const vcPos = proj(world('heatsink', 0, -4, 0));
    drawLabel(t, {
      id: 'vc_label',
      t0: TL.T_MACRO_VC + 0.4,
      t1: TL.T_MACRO_DIE - 0.2,
      a: vcPos,
      lx: Wd - 120,
      ly: 720,
      idx: 'VAPOR CHAMBER',
      name: 'Ruang Uap Hampa',
      spec: 'Nickel-Plated Copper Base',
      align: 'right'
    });

    const hpPos = proj(world('heatsink', -40, 8, 20));
    drawLabel(t, {
      id: 'hp_label',
      t0: TL.T_MACRO_VC + 1.2,
      t1: TL.T_MACRO_DIE - 0.2,
      a: hpPos,
      lx: 120,
      ly: 460,
      idx: 'HEATPIPES',
      name: 'Pipa Kalor Sinter',
      spec: '6× Komposit Tembaga Murni',
      align: 'left'
    });
  }

  // 3. Macro Dive 2: AD102 Die & GDDR6X Memory (t ~ 23.0 to 32.8)
  if (t >= TL.T_MACRO_DIE && t <= TL.T_MACRO_VRM) {
    const diePos = proj(world('pcb', -10, 2.5, -10));
    drawLabel(t, {
      id: 'die_label',
      t0: TL.T_MACRO_DIE + 0.3,
      t1: TL.T_MACRO_VRM - 0.2,
      a: diePos,
      lx: 120,
      ly: 320,
      idx: 'AD102 SILICON',
      name: 'Inti GPU 4-Nanometer',
      spec: '608 mm² · 76.3 Miliar Transistor',
      align: 'left'
    });

    const vramPos = proj(world('pcb', 24, 2.0, 30));
    drawLabel(t, {
      id: 'vram_label',
      t0: TL.T_MACRO_DIE + 1.6,
      t1: TL.T_MACRO_VRM - 0.2,
      a: vramPos,
      lx: Wd - 120,
      ly: 720,
      idx: 'VRAM ARRAY',
      name: '24 GB GDDR6X',
      spec: '12x Micron · 384-bit Bus',
      align: 'right'
    });
  }

  // 4. Macro Dive 3: 24-Phase VRM & Power (t ~ 33.0 to 42.0)
  if (t >= TL.T_MACRO_VRM && t <= TL.T_SNAP) {
    const vrmPos = proj(world('pcb', 62, 3.0, 0));
    drawLabel(t, {
      id: 'vrm_label',
      t0: TL.T_MACRO_VRM + 0.3,
      t1: TL.T_SNAP - 0.2,
      a: vrmPos,
      lx: Wd - 120,
      ly: 620,
      idx: 'VRM POWER',
      name: '24 Fase DrMOS',
      spec: 'Monolithic Power · Induktor Paduan',
      align: 'right'
    });

    const pwrPos = proj(world('pcb', 30, 4.5, 55));
    drawLabel(t, {
      id: 'pwr_label',
      t0: TL.T_MACRO_VRM + 1.2,
      t1: TL.T_SNAP - 0.2,
      a: pwrPos,
      lx: 120,
      ly: 380,
      idx: '12VHPWR',
      name: 'Soket Daya 16-Pin',
      spec: 'PCIe 5.0 · Daya Hingga 600W',
      align: 'left'
    });
  }

  // 5. Dimension Lines (t ~ 44.5 to 52.8)
  if (t >= TL.T_DIMS && t <= TL.T_CARD) {
    const W2 = 152, D2 = 68.5, H_TOT = 61;
    // Length Dimension (304 mm along X)
    drawDimension(t, {
      id: 'dim_len',
      t0: TL.T_DIMS + 0.2,
      t1: TL.T_CARD - 0.2,
      A: world(null, -W2, -D2 - 20, 0),
      B: world(null, W2, -D2 - 20, 0),
      ext: [
        [world(null, -W2, -D2, 0), world(null, -W2, -D2 - 26, 0)],
        [world(null, W2, -D2, 0), world(null, W2, -D2 - 26, 0)]
      ],
      text: '304 mm',
      sub: 'Panjang Total'
    });

    // Width Dimension (137 mm along Z)
    drawDimension(t, {
      id: 'dim_wid',
      t0: TL.T_DIMS + 0.8,
      t1: TL.T_CARD - 0.2,
      A: world(null, W2 + 20, -D2, 0),
      B: world(null, W2 + 20, D2, 0),
      ext: [
        [world(null, W2, -D2, 0), world(null, W2 + 26, -D2, 0)],
        [world(null, W2, D2, 0), world(null, W2 + 26, D2, 0)]
      ],
      text: '137 mm',
      sub: 'Lebar Bodi'
    });

    // Thickness Dimension (61 mm along Y)
    drawDimension(t, {
      id: 'dim_thk',
      t0: TL.T_DIMS + 1.4,
      t1: TL.T_CARD - 0.2,
      A: world(null, -W2 - 18, 0, -10),
      B: world(null, -W2 - 18, 0, 51),
      ext: [
        [world(null, -W2, 0, -10), world(null, -W2 - 24, 0, -10)],
        [world(null, -W2, 0, 51), world(null, -W2 - 24, 0, 51)]
      ],
      text: '61 mm (3-Slot)',
      sub: 'Ketebalan'
    });
  }

  // 6. Subtitles in Safe Zone (y = 1420 px, safe above y = 1480 px)
  if (CUES) {
    for (const c of CUES) {
      if (t >= c.t0 && t <= c.t1) {
        const k = Math.min(fade(t, c.t0, 0.14), 1 - fade(t, c.t1 - 0.14, 0.14));
        g.globalAlpha = k;
        g.textAlign = 'center';
        g.shadowColor = 'rgba(0, 0, 0, 0.88)';
        g.shadowBlur = 18;
        g.fillStyle = INK;
        g.font = SUB_FONT;

        const maxW = 900;
        const words = c.text.split(' ');
        let line = '', lines = [];
        for (const w of words) {
          const testLine = line + (line ? ' ' : '') + w;
          if (g.measureText(testLine).width > maxW) {
            lines.push(line);
            line = w;
          } else {
            line = testLine;
          }
        }
        if (line) lines.push(line);

        const subBaseY = 1410 - (lines.length - 1) * 22;
        lines.forEach((l, idx) => {
          g.fillText(l, Wd / 2, subBaseY + idx * 46);
        });

        g.shadowBlur = 0;
        g.textAlign = 'left';
        break;
      }
    }
  }

  // 7. Title / End Card (t >= TL.T_CARD)
  if (t >= TL.T_CARD) {
    const k = fade(t, TL.T_CARD, 0.4);
    g.globalAlpha = k;
    g.textAlign = 'center';
    
    // Gradient dark badge
    g.fillStyle = 'rgba(12, 14, 16, 0.82)';
    g.fillRect(Wd / 2 - 340, 500, 680, 200);
    g.strokeStyle = 'rgba(255, 107, 61, 0.65)';
    g.lineWidth = 1.5;
    g.strokeRect(Wd / 2 - 340, 500, 680, 200);

    g.fillStyle = ACC;
    g.font = `600 20px ${MONO}`;
    g.fillText('TEARDOWN ANATOMI', Wd / 2, 550);

    g.fillStyle = INK;
    g.font = `700 52px ${SANS}`;
    g.fillText('NVIDIA RTX GPU', Wd / 2, 610);

    g.fillStyle = DIM;
    g.font = `500 24px ${SANS}`;
    g.fillText('Sebentar, Paham.', Wd / 2, 660);

    g.textAlign = 'left';
  }
}
