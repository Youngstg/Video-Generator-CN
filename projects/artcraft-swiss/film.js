// film.js — Swiss Motion Graphics Director for storytold/artcraft (Vertical 1080×1920)
// Complete with engaging Hook & Opening, followed by four programmatic rules.
import { clamp, lerp, seg, E, snap, lin, steps, track, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 60.0;
export const W = 1080, H = 1920;

export const PAL = {
  page: '#F2F0EA',     // warm Swiss paper
  ink: '#111111',      // pure jet black
  paper: '#FFFFFF',    // crisp white blocks
  signal: '#FF5500',   // Signal Rust Orange (protagonist)
  line: '#D8D6CE',     // subtle grid hairlines
  muted: '#76746E',    // 50% neutral text
  cardDark: '#181818', // deep black comparison block
  border: '#C4C2BA'
};

let CUES = [];

export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : [];
  } catch (e) {
    console.warn('Could not load cues.json:', e);
  }
}

// ─────────────────────────────────────────────────────────────
// BASELINE & GRID INFRASTRUCTURE
// ─────────────────────────────────────────────────────────────
function drawPageGrid(g, alpha = 1.0) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = PAL.line;
  g.lineWidth = 1;

  // 8 Vertical Columns (M=64, W=1080 - 128 = 952, colW=100, gut=21.71)
  const M = 64;
  const colW = 100;
  const gut = 21.714;
  for (let c = 0; c <= 8; c++) {
    const x = Math.round(M + c * (colW + gut));
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }

  // 24px Baseline Horizontals in Content Zone
  for (let y = 192; y <= 1750; y += 48) {
    g.beginPath();
    g.moveTo(M, y);
    g.lineTo(W - M, y);
    g.stroke();
  }
  g.restore();
}

// ─────────────────────────────────────────────────────────────
// HEADER, FOOTER & TYPOGRAPHIC SUBTITLES
// ─────────────────────────────────────────────────────────────
function drawHeader(g, ruleTag, manifestoText, t) {
  const M = 64;
  const yTop = 110;

  g.save();
  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText(ruleTag, M, yTop);

  g.font = '600 18px "Inter"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'right';
  g.fillText(manifestoText, W - M, yTop);

  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(M, yTop + 24);
  g.lineTo(W - M, yTop + 24);
  g.stroke();

  g.restore();
}

function drawSubtitleBlock(g, t) {
  const cue = CUES.find(c => t >= c.start && t < c.end + 0.6);
  if (!cue) return;

  const M = 64;
  const yBlock = 210;

  g.save();
  g.font = '600 20px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.textAlign = 'left';
  g.fillText(cue.lead, M, yBlock);

  const pTime = clamp((t - cue.start) / Math.max(0.1, cue.end - cue.start));
  const words = cue.text.split(' ');
  const wordsToShow = Math.min(words.length, Math.ceil(pTime * words.length * 1.3));

  g.font = '800 36px "Archivo", "Inter"';
  g.fillStyle = PAL.ink;

  const maxW = W - 2 * M;
  let line = '';
  let yText = yBlock + 46;

  for (let i = 0; i < wordsToShow; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (g.measureText(testLine).width > maxW) {
      g.fillText(line, M, yText);
      line = words[i];
      yText += 46;
    } else {
      line = testLine;
    }
  }
  if (line) {
    g.fillText(line, M, yText);
  }

  g.restore();
}

function drawFooter(g, t) {
  const M = 64;
  const yFoot = 1840;

  g.save();
  g.strokeStyle = PAL.line;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(M, yFoot - 24);
  g.lineTo(W - M, yFoot - 24);
  g.stroke();

  g.font = '500 16px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.textAlign = 'left';
  g.fillText('ARTCRAFT // PURE RUST SUITE · LOCAL FIRST', M, yFoot);

  g.textAlign = 'right';
  const barNum = (t / 2.0).toFixed(1);
  g.fillText(`120 BPM · BAR ${barNum.padStart(4, '0')}`, W - M, yFoot);
  g.restore();
}

// ─────────────────────────────────────────────────────────────
// ACT 0: HOOK & OPENING — MEMPERKENALKAN ARTCRAFT (0.0s – 13.0s)
// ─────────────────────────────────────────────────────────────
function drawHookOpening(g, t) {
  const M = 64;

  // Opening Orange Signal Line sweep
  const lineP = snap(t, 0.4, 0.4);
  if (lineP > 0) {
    g.save();
    g.strokeStyle = PAL.signal;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(M, 440);
    g.lineTo(M + (W - 2 * M) * lineP, 440);
    g.stroke();
    g.restore();
  }

  // Giant Title: ARTCRAFT
  const titleP = snap(t, 0.8, 0.4);
  g.save();
  g.globalAlpha = titleP;
  g.font = '900 120px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('ARTCRAFT', M, 580);

  g.font = '800 36px "Inter"';
  g.fillStyle = PAL.signal;
  g.fillText('CLEAN-ROOM RUST CREATIVE SUITE', M, 636);

  g.font = '500 20px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.fillText('Tandingan Open-Source untuk Adobe Creative Cloud & Figma', M, 680);
  g.restore();

  // Hero Comparison Card (Snaps at t = 3.5s)
  if (t >= 3.2) {
    const cardP = snap(t, 3.6, 0.35);
    g.save();
    g.globalAlpha = cardP;
    const cy = 730;
    const cw = W - 2 * M;
    const ch = 480;

    g.fillStyle = PAL.paper;
    g.fillRect(M, cy, cw, ch);
    g.strokeStyle = PAL.border;
    g.lineWidth = 2;
    g.strokeRect(M, cy, cw, ch);

    // Left border indicator
    g.fillStyle = PAL.signal;
    g.fillRect(M, cy, 8, ch);

    g.font = '800 32px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('THE ADOBE & FIGMA EQUIVALENCE', M + 36, cy + 64);

    const pairs = [
      { alt: 'PhotoCraft', target: 'Adobe Photoshop', desc: 'Raster Layer Engine' },
      { alt: 'FigCraft', target: 'Figma Prototyping', desc: 'UI/UX Auto-Layout' },
      { alt: 'FilmCraft', target: 'Adobe Premiere Pro', desc: 'Multi-track NLE' },
      { alt: 'VectorCraft', target: 'Adobe Illustrator', desc: 'Bézier Vector Paths' }
    ];

    pairs.forEach((p, idx) => {
      const py = cy + 130 + idx * 82;
      g.font = '800 22px "Archivo"';
      g.fillStyle = PAL.signal;
      g.fillText(p.alt, M + 36, py);

      g.font = '600 20px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText(`➔  ${p.target}`, M + 240, py);

      g.font = '500 15px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText(p.desc, M + 580, py);
    });
    g.restore();
  }

  // Bottom 4 Metric Badges (Snaps on t = 8.0s)
  if (t >= 7.5) {
    const bP = snap(t, 8.0, 0.35);
    g.save();
    g.globalAlpha = bP;
    const by = 1270;
    const bw = (W - 2 * M - 24) / 2;
    const bh = 140;

    const badges = [
      { num: '< 100 MB', lbl: 'STANDALONE BINARY' },
      { num: 'PURE RUST', lbl: 'ZERO MEMORY LEAKS' },
      { num: '$0 FOREVER', lbl: 'NO SUBSCRIPTION LOCK' },
      { num: 'LOCAL FIRST', lbl: 'DIRECT FILESYSTEM' }
    ];

    badges.forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = M + col * (bw + 24);
      const rowY = by + row * (bh + 20);

      g.fillStyle = (idx === 1) ? PAL.signal : PAL.paper;
      g.fillRect(bx, rowY, bw, bh);
      g.strokeStyle = PAL.border;
      g.lineWidth = 1.5;
      g.strokeRect(bx, rowY, bw, bh);

      g.font = '900 32px "Archivo"';
      g.fillStyle = (idx === 1) ? '#FFFFFF' : PAL.ink;
      g.fillText(b.num, bx + 24, rowY + 54);

      g.font = '600 15px "JetBrains Mono"';
      g.fillStyle = (idx === 1) ? '#FFFFFF' : PAL.muted;
      g.fillText(b.lbl, bx + 24, rowY + 96);
    });
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// ACT 1: ATURAN 01 — BUANG WEB WRAPPER (13.0s – 21.0s)
// ─────────────────────────────────────────────────────────────
function drawAct1(g, t) {
  const M = 64;

  // Giant Numeral "01"
  const numP = steps(t, 13.2, 14.2, 4);
  const numY = lerp(1200, 840, numP);

  g.save();
  g.font = '900 420px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('01', M - 16, numY);

  g.font = '700 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('ATURAN PERTAMA', M, numY + 54);
  g.restore();

  // Chromium Box vs 0 MB Replacement (Knife cut at t = 16.5s)
  const boxX = M;
  const boxY = 1000;
  const boxW = W - 2 * M;
  const boxH = 260;

  if (t < 16.8) {
    const collapseP = snap(t, 16.8, 0.25);
    const currH = boxH * (1 - collapseP);
    const currY = boxY + (boxH - currH) / 2;

    if (currH > 2) {
      g.save();
      g.fillStyle = PAL.cardDark;
      g.fillRect(boxX, currY, boxW, currH);

      if (collapseP < 0.8) {
        g.font = '800 32px "Archivo"';
        g.fillStyle = '#FFFFFF';
        g.textAlign = 'left';
        g.fillText('CHROMIUM / ELECTRON RUNTIME', boxX + 40, boxY + 70);

        g.font = '500 20px "JetBrains Mono"';
        g.fillStyle = '#FF4B4B';
        g.fillText('✖ 45 BACKGROUND DAEMONS · 2.4 GB IDLE RAM', boxX + 40, boxY + 130);
        g.fillText('✖ HIGH LATENCY IPC LAYER · 20 GB ON DISK', boxX + 40, boxY + 180);
      }
      g.restore();
    }

    if (t >= 16.3 && t <= 16.8) {
      const knifeP = snap(t, 16.5, 0.15);
      g.save();
      g.strokeStyle = PAL.signal;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(boxX, boxY + boxH / 2);
      g.lineTo(boxX + boxW * knifeP, boxY + boxH / 2);
      g.stroke();
      g.restore();
    }
  } else {
    const enterP = snap(t, 17.2, 0.3);
    const h = boxH * enterP;

    g.save();
    g.fillStyle = PAL.paper;
    g.fillRect(boxX, boxY, boxW, h);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(boxX, boxY, boxW, h);

    if (enterP >= 0.9) {
      g.font = '900 48px "Archivo"';
      g.fillStyle = PAL.signal;
      g.textAlign = 'left';
      g.fillText('0 MB BROWSER OVERHEAD', boxX + 40, boxY + 80);

      g.font = '700 24px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText('STANDALONE NATIVE EXECUTABLE', boxX + 40, boxY + 140);

      g.font = '500 20px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText('Eksekusi langsung di atas kernel tanpa browser shim.', boxX + 40, boxY + 195);
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// ACT 2: ATURAN 02 — REKONSTRUKSI RUST (21.0s – 32.5s)
// ─────────────────────────────────────────────────────────────
function drawAct2(g, t) {
  const M = 64;

  const numP = steps(t, 21.2, 22.2, 4);
  const numY = lerp(1200, 840, numP);

  g.save();
  g.font = '900 360px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('02', M - 12, numY);

  g.font = '700 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('ATURAN KEDUA: REKONSTRUKSI RUST', M, numY + 48);
  g.restore();

  const apps = [
    { name: 'FigCraft', role: 'UI/UX Prototyping (Figma Alternative)', tag: 'FOSS' },
    { name: 'PhotoCraft', role: 'Raster Image Editor (Photoshop Alt)', tag: 'FOSS' },
    { name: 'FilmCraft', role: 'Nonlinear Video Editor (Premiere Alt)', tag: 'FOSS' },
    { name: 'VectorCraft', role: 'Vector Illustration (Illustrator Alt)', tag: 'FOSS' },
    { name: 'GridCraft', role: 'Spreadsheet Engine (Excel Alt)', tag: 'FOSS' },
    { name: 'PdfCraft', role: 'PDF Workbench (Acrobat Alt)', tag: 'FOSS' }
  ];

  const gridY = 960;
  const colW = (W - 2 * M - 24) / 2;
  const cardH = 150;

  apps.forEach((app, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = M + col * (colW + 24);
    const y = gridY + row * (cardH + 20);

    const cardT = 23.0 + idx * 0.45;
    const cardP = snap(t, cardT, 0.25);
    if (cardP <= 0) return;

    g.save();
    g.globalAlpha = cardP;
    g.fillStyle = PAL.paper;
    g.fillRect(x, y, colW, cardH);
    g.strokeStyle = PAL.border;
    g.lineWidth = 2;
    g.strokeRect(x, y, colW, cardH);

    g.fillStyle = PAL.signal;
    g.fillRect(x, y, 6, cardH);

    g.font = '800 28px "Archivo"';
    g.fillStyle = PAL.ink;
    g.textAlign = 'left';
    g.fillText(app.name, x + 24, y + 48);

    g.font = '500 16px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText(app.role, x + 24, y + 90);

    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText(`● ${app.tag}`, x + 24, y + 124);
    g.restore();
  });

  if (t >= 28.0) {
    const bannerP = snap(t, 28.4, 0.3);
    g.save();
    g.globalAlpha = bannerP;
    const by = 1520;
    g.fillStyle = PAL.signal;
    g.fillRect(M, by, W - 2 * M, 90);

    g.font = '800 24px "Archivo"';
    g.fillStyle = '#FFFFFF';
    g.textAlign = 'left';
    g.fillText('UNIFIED SHARED CORE: github.com/storytold/craft-libs', M + 32, by + 42);

    g.font = '500 16px "JetBrains Mono"';
    g.fillText('Zero memory leaks · Native WGPU Acceleration · Safe Concurrency', M + 32, by + 72);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// ACT 3: ATURAN 03 — OTONOMI AI VIA MCP (32.5s – 44.0s)
// ─────────────────────────────────────────────────────────────
function drawAct3(g, t) {
  const M = 64;

  const numP = steps(t, 32.8, 33.8, 4);
  const numY = lerp(1200, 740, numP);

  g.save();
  g.font = '900 320px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('03', M - 12, numY);

  g.font = '700 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('ATURAN KETIGA: OTONOMI AI VIA MCP', M, numY + 46);
  g.restore();

  drawPageGrid(g, 0.4);

  // The Signal Orange Exception Block moves LINEARLY across screen
  const boxW = 800;
  const boxH = 240;

  const moveP = lin(t, 35.0, 39.0);
  const isOffGrid = (moveP > 0.05 && moveP < 0.95);

  const startX = M;
  const targetX = M + 80;
  const currX = lerp(startX, targetX, moveP);

  const startY = 860;
  const targetY = 1040;
  const currY = lerp(startY, targetY, moveP);

  g.save();
  g.fillStyle = PAL.signal;
  g.fillRect(currX, currY, boxW, boxH);

  g.font = '900 36px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.textAlign = 'left';
  g.fillText('MACHINE CONTROL PROTOCOL (MCP)', currX + 40, currY + 70);

  g.font = '600 22px "Inter"';
  g.fillText('Headless Native Engine for AI Agents', currX + 40, currY + 120);

  g.font = '500 18px "JetBrains Mono"';
  g.fillText('AI Agents operate layers, curves & exports autonomously.', currX + 40, currY + 175);

  g.font = '700 16px "JetBrains Mono"';
  if (isOffGrid) {
    g.fillStyle = '#FF2200';
    g.fillText(`● STATUS: OFF GRID · DRIFT X:${currX.toFixed(1)} Y:${currY.toFixed(1)}`, currX, currY - 16);
  } else {
    g.fillStyle = PAL.ink;
    g.fillText('● STATUS: LOCKED ON GRID SYSTEM', currX, currY - 16);
  }
  g.restore();

  if (t >= 39.5) {
    const pipeP = snap(t, 40.0, 0.3);
    g.save();
    g.globalAlpha = pipeP;
    const py = 1360;

    g.fillStyle = PAL.paper;
    g.fillRect(M, py, W - 2 * M, 240);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, py, W - 2 * M, 240);

    g.font = '800 24px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('AGENTIC CREATIVE PIPELINE', M + 36, py + 52);

    g.font = '600 18px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('AI ASSISTANT  -->  STDIN / MCP SOCKET  -->  ARTCRAFT RUNTIME', M + 36, py + 110);

    g.font = '500 18px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText('Bukan sekadar copilot tombol, melainkan automasi penuh tanpa UI.', M + 36, py + 170);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// ACT 4: POIN 04 — NILAI UTAMA & MATRIKS DINDING (44.0s – 52.5s)
// ─────────────────────────────────────────────────────────────
function drawAct4(g, t) {
  const M = 64;

  g.save();
  const suite = [
    { name: 'FigCraft', role: 'UI/UX Prototyping' },
    { name: 'PhotoCraft', role: 'Raster Image Editor' },
    { name: 'FilmCraft', role: 'Video Timeline NLE' },
    { name: 'VectorCraft', role: 'Bézier Vector Engine' },
    { name: 'GridCraft', role: 'Fast Spreadsheet' },
    { name: 'PdfCraft', role: 'PDF Workbench' },
    { name: 'LightCraft', role: 'RAW Asset Manager' },
    { name: 'EffectCraft', role: 'Motion VFX & FX' },
    { name: 'ArtCraft Studio', role: '3D Staging & Canvas' }
  ];

  const startY = 460;
  const colW = (W - 2 * M - 32) / 3;
  const rowH = 260;

  suite.forEach((item, i) => {
    const c = i % 3;
    const r = Math.floor(i / 3);
    const x = M + c * (colW + 16);
    const y = startY + r * (rowH + 16);

    const pCard = snap(t, 44.5 + i * 0.15, 0.2);
    if (pCard <= 0) return;

    g.save();
    g.globalAlpha = pCard;
    g.fillStyle = (i === 8) ? PAL.signal : PAL.paper;
    g.fillRect(x, y, colW, rowH);
    g.strokeStyle = PAL.border;
    g.lineWidth = 1.5;
    g.strokeRect(x, y, colW, rowH);

    g.font = '800 22px "Archivo"';
    g.fillStyle = (i === 8) ? '#FFFFFF' : PAL.ink;
    g.textAlign = 'left';
    g.fillText(item.name, x + 16, y + 42);

    g.font = '600 13px "JetBrains Mono"';
    g.fillStyle = (i === 8) ? '#FFFFFF' : PAL.signal;
    g.fillText(`v0.8.4 // RUST`, x + 16, y + 74);

    g.fillStyle = (i === 8) ? '#FFFFFF' : PAL.border;
    g.fillRect(x + 16, y + 92, colW - 32, 1);

    g.font = '500 15px "Inter"';
    g.fillStyle = (i === 8) ? '#FFFFFF' : PAL.muted;
    g.fillText(item.role, x + 16, y + 130);

    g.font = '700 12px "JetBrains Mono"';
    g.fillStyle = (i === 8) ? '#FFFFFF' : PAL.ink;
    g.fillText('● 100% LOCAL', x + 16, y + 180);
    g.restore();
  });

  if (t >= 47.0) {
    const statP = snap(t, 47.4, 0.35);
    g.save();
    g.globalAlpha = statP;
    const sy = 1380;

    g.fillStyle = PAL.ink;
    g.fillRect(M, sy, W - 2 * M, 280);

    g.font = '900 72px "Archivo"';
    g.fillStyle = PAL.signal;
    g.textAlign = 'left';
    g.fillText('100% RUST', M + 44, sy + 100);

    g.font = '900 48px "Archivo"';
    g.fillStyle = '#FFFFFF';
    g.fillText('LOCAL FIRST · ZERO BLOAT', M + 44, sy + 175);

    g.font = '500 20px "JetBrains Mono"';
    g.fillStyle = '#CCCCCC';
    g.fillText('Nol rupiah, nol pelacakan cloud, performa instan.', M + 44, sy + 230);
    g.restore();
  }

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// ACT 5: OUTRO & CTA — SEBENTAR, PAHAM. (52.5s – 60.0s)
// ─────────────────────────────────────────────────────────────
function drawOutroCTA(g, t) {
  const M = 64;

  const cutP = snap(t, 53.0, 0.3);
  g.save();
  g.strokeStyle = PAL.signal;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(M, 860);
  g.lineTo(M + (W - 2 * M) * cutP, 860);
  g.stroke();
  g.restore();

  const topP = snap(t, 53.3, 0.3);
  g.save();
  g.globalAlpha = topP;
  g.font = '900 110px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('ARTCRAFT', M, 680);

  g.font = '800 36px "Inter"';
  g.fillStyle = PAL.signal;
  g.fillText('OPEN SOURCE CREATIVE SUITE', M, 750);

  g.font = '500 22px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.fillText('Pure Rust · Clean-Room Architecture · Local-First', M, 810);
  g.restore();

  const botP = snap(t, 53.8, 0.3);
  g.save();
  g.globalAlpha = botP;
  const by = 940;

  g.fillStyle = PAL.paper;
  g.fillRect(M, by, W - 2 * M, 520);
  g.strokeStyle = PAL.border;
  g.lineWidth = 2;
  g.strokeRect(M, by, W - 2 * M, 520);

  g.font = '800 28px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('DISTRIBUSI & TAUTAN RESMI', M + 40, by + 60);

  const links = [
    { label: 'WEBSITE RESMI', url: 'https://getartcraft.com' },
    { label: 'ORGANISASI GITHUB', url: 'https://github.com/storytold' },
    { label: 'CORE FRAMEWORK', url: 'https://github.com/storytold/craft-libs' },
    { label: 'DESAIN & VEKTOR', url: 'FigCraft & VectorCraft' }
  ];

  links.forEach((l, i) => {
    const ly = by + 130 + i * 86;
    g.font = '700 16px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText(l.label, M + 40, ly);

    g.font = '600 22px "Inter"';
    g.fillStyle = PAL.ink;
    g.fillText(l.url, M + 40, ly + 32);
  });
  g.restore();

  if (t >= 55.0) {
    const sigP = snap(t, 55.5, 0.3);
    g.save();
    g.globalAlpha = sigP;
    g.font = '800 32px "Archivo"';
    g.fillStyle = PAL.ink;
    g.textAlign = 'center';
    g.fillText('Sebentar, Paham.', W / 2, 1600);

    g.font = '500 18px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText('Satu Fakta Teknologi, Jelas & Berbobot.', W / 2, 1640);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN RENDER LOOP
// ─────────────────────────────────────────────────────────────
export function renderFilm(g, t) {
  g.save();

  // 1. Solid Swiss Warm Paper Background
  g.fillStyle = PAL.page;
  g.fillRect(0, 0, W, H);

  // 2. Subtle Modular Grid Lines
  drawPageGrid(g, 0.25);

  // 3. Dynamic Header based on Act
  let ruleTag = 'OPEN SOURCE RADAR';
  let manifesto = 'ARTCRAFT SUITE';

  if (t >= 13.0 && t < 21.0) {
    ruleTag = 'MANIFESTO // 01';
    manifesto = 'BUANG WEB WRAPPER';
  } else if (t >= 21.0 && t < 32.5) {
    ruleTag = 'MANIFESTO // 02';
    manifesto = 'REKONSTRUKSI RUST';
  } else if (t >= 32.5 && t < 44.0) {
    ruleTag = 'MANIFESTO // 03';
    manifesto = 'OTONOMI AI VIA MCP';
  } else if (t >= 44.0 && t < 52.5) {
    ruleTag = 'STATUS // 04';
    manifesto = 'HASIL EKOSISTEM';
  } else if (t >= 52.5) {
    ruleTag = 'SELESAI // END';
    manifesto = 'SPESIFIKASI RESMI';
  }

  drawHeader(g, ruleTag, manifesto, t);

  // 4. Typographic Subtitles
  drawSubtitleBlock(g, t);

  // 5. Active Scene Director
  if (t < 13.0) {
    drawHookOpening(g, t);
  } else if (t < 21.0) {
    drawAct1(g, t);
  } else if (t < 32.5) {
    drawAct2(g, t);
  } else if (t < 44.0) {
    drawAct3(g, t);
  } else if (t < 52.5) {
    drawAct4(g, t);
  } else {
    drawOutroCTA(g, t);
  }

  // 6. Technical Telemetry Footer
  drawFooter(g, t);

  g.restore();
}
