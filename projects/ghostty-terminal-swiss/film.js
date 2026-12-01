// film.js — Swiss Motion Graphics Director for Ghostty Terminal (Vertical 1080×1920)
// Focus: "Bahasa Zig dan Tipografi Terminal" — Relaxed natural pacing (82.0s total).
import { clamp, lerp, seg, E, snap, lin, steps, track, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 82.0;
export const W = 1080, H = 1920;

export const PAL = {
  page: '#F4F3EF',      // warm architectural paper
  ink: '#111111',       // pure jet black
  paper: '#FFFFFF',     // crisp white artifact blocks
  signal: '#00D084',    // Ghostty Electric Terminal Mint / Emerald Green
  darkPlate: '#121513', // deep terminal obsidian
  line: '#DDDCD4',      // subtle grid hairlines
  muted: '#787670',     // medium grey typography
  border: '#CAC8BF'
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
// BASELINE & GRID INFRASTRUCTURE (8-Column Swiss Modular Grid)
// ─────────────────────────────────────────────────────────────
function drawPageGrid(g, alpha = 1.0) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = PAL.line;
  g.lineWidth = 1;

  // 8 Main Columns (M=64, W=1080 - 128 = 952, colW=98, gut=24)
  const M = 64;
  const colW = 98;
  const gut = 24;
  for (let c = 0; c <= 8; c++) {
    const x = Math.round(M + c * (colW + gut));
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }

  // 24px Baseline Horizontals
  for (let y = 140; y <= 1820; y += 48) {
    g.beginPath();
    g.moveTo(M, y);
    g.lineTo(W - M, y);
    g.stroke();
  }
  g.restore();
}

// ─────────────────────────────────────────────────────────────
// HEADER, FOOTER & INTEGRATED SWISS SUBTITLES
// ─────────────────────────────────────────────────────────────
function drawHeader(g, ruleTag, manifestoText, t) {
  const M = 64;
  const yTop = 90;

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
  g.moveTo(M, yTop + 14);
  g.lineTo(W - M, yTop + 14);
  g.stroke();
  g.restore();
}

function drawFooter(g, t) {
  const M = 64;
  const yBot = 1860;

  g.save();
  g.strokeStyle = PAL.border;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(M, yBot - 20);
  g.lineTo(W - M, yBot - 20);
  g.stroke();

  g.font = '600 15px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.textAlign = 'left';
  g.fillText('GHOSTTY.ORG // PURE ZIG TERMINAL EMULATOR', M, yBot);

  const frame = Math.floor(t * 24);
  g.textAlign = 'right';
  g.fillText(`FRAME ${String(frame).padStart(4, '0')} · ${(t).toFixed(1)}s / 82.0s`, W - M, yBot);
  g.restore();
}

function drawSwissSubtitles(g, t) {
  if (!CUES || CUES.length === 0) return;
  const current = CUES.find(c => t >= c.t0 - 0.1 && t <= c.t1 + 0.5);
  if (!current) return;

  const M = 64;
  const yBox = 1610;
  const pEnter = snap(t, current.t0, 0.2);
  const pExit = snap(t, current.t1 + 0.5, 0.2);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  // Subtitle backdrop plate
  g.fillStyle = PAL.paper;
  g.fillRect(M, yBox, W - M * 2, 200);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yBox, W - M * 2, 200);

  // Left signal mint-green border accent
  g.fillStyle = PAL.signal;
  g.fillRect(M, yBox, 8, 200);

  // Lead tag
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText(current.lead || 'ARSITEKTUR TERMINAL', M + 24, yBox + 32);

  // Main bold sentence with safe width measurement
  g.font = '700 26px "Archivo"';
  g.fillStyle = PAL.ink;

  const words = current.sub.split(' ');
  const totalWords = words.length;
  const elapsed = clamp((t - current.t0) / (current.dur || 7.0));
  const visibleWordsCount = Math.min(totalWords, Math.floor(elapsed * totalWords * 1.25) + 3);

  const maxW = W - M * 2 - 50;
  const lines = [];
  let curLine = '';

  for (let i = 0; i < visibleWordsCount; i++) {
    const testLine = curLine ? (curLine + ' ' + words[i]) : words[i];
    if (g.measureText(testLine).width > maxW && curLine) {
      lines.push(curLine);
      curLine = words[i];
    } else {
      curLine = testLine;
    }
  }
  if (curLine) lines.push(curLine);

  lines.slice(0, 3).forEach((line, idx) => {
    g.fillText(line, M + 24, yBox + 74 + idx * 40);
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 0: HOOK & FENOMENA MITCHELL HASHIMOTO (t = 0.0s – 14.0s)
// ─────────────────────────────────────────────────────────────
function drawScene0_Hook(g, t) {
  const M = 64;
  drawHeader(g, '00 // THE PHENOMENON', 'MITCHELL HASHIMOTO CRAFT', t);

  // Opening strike line
  const pLine = lin(t, 0.0, 0.7);
  g.save();
  g.strokeStyle = PAL.signal;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(M, 145);
  g.lineTo(M + (W - M * 2) * pLine, 145);
  g.stroke();
  g.restore();

  // Massive title
  const pTitle = snap(t, 0.8, 0.3);
  g.save();
  g.globalAlpha = pTitle;
  g.font = '900 80px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('GHOSTTY', M, 235);
  g.fillText('TERMINAL', M, 312);

  g.font = '700 20px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('THE NEW STANDARD IN DEVELOPER TOOLING', M, 360);
  g.restore();

  // Mitchell Hashimoto Monolith Card
  const pCard = snap(t, 1.8, 0.35);
  if (pCard > 0) {
    const cardY = lerp(580, 410, pCard);
    g.save();
    g.globalAlpha = pCard;

    // Card shadow block
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, cardY, W - M * 2, 540);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.strokeRect(M, cardY, W - M * 2, 540);

    // Inner header
    g.fillStyle = PAL.paper;
    g.font = '800 36px "Archivo"';
    g.fillText('MITCHELL HASHIMOTO', M + 32, cardY + 58);

    g.font = '500 17px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('HASHICORP FOUNDER · RETURN TO CODE', M + 32, cardY + 92);

    // Divider
    g.strokeStyle = '#222824';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(M + 32, cardY + 115);
    g.lineTo(W - M - 32, cardY + 115);
    g.stroke();

    // 4 Architecture Telemetry Rows (Relaxed arrival pacing)
    const rows = [
      { label: 'DEVELOPMENT TIMELINE', val: '3+ YEARS IN PRIVATE BETA', tag: 'PERFECTED CRAFT' },
      { label: 'CORE IMPLEMENTATION', val: '100% PURE ZIG LANGUAGE', tag: 'NO HIDDEN OVERHEAD' },
      { label: 'GRAPHICS ARCHITECTURE', val: 'METAL (MACOS) / GTK (LINUX)', tag: 'NATIVE PLATFORM' },
      { label: 'TYPOGRAPHIC FOCUS', val: 'HARFBUZZ + VECTOR BOX GEOMETRY', tag: 'ZERO PIXEL DEFECT' }
    ];

    rows.forEach((r, idx) => {
      const pRow = snap(t, 2.2 + idx * 1.0, 0.25);
      if (pRow <= 0) return;
      const ry = cardY + 160 + idx * 84;
      g.save();
      g.globalAlpha = pRow;

      g.font = '700 13px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText(r.label, M + 32, ry);

      g.font = '800 25px "Archivo"';
      g.fillStyle = '#FFFFFF';
      g.fillText(r.val, M + 32, ry + 32);

      // Alert pill
      g.fillStyle = '#062E1D';
      g.fillRect(W - M - 245, ry + 6, 215, 30);
      g.font = '700 12px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.textAlign = 'center';
      g.fillText(r.tag, W - M - 138, ry + 26);
      g.textAlign = 'left';
      g.restore();
    });

    // Stamp
    const pStamp = snap(t, 8.0, 0.25);
    if (pStamp > 0) {
      g.save();
      g.translate(W / 2, cardY + 270);
      g.rotate(-0.05);
      g.globalAlpha = pStamp;
      g.strokeStyle = PAL.signal;
      g.lineWidth = 5;
      g.strokeRect(-280, -45, 560, 90);
      g.fillStyle = PAL.signal;
      g.font = '900 34px "Archivo"';
      g.textAlign = 'center';
      g.fillText('THE GOLD STANDARD', 0, 12);
      g.restore();
    }

    g.restore();
  }

  // Arrival of Feature Banner
  const pBanner = snap(t, 10.0, 0.35);
  if (pBanner > 0) {
    g.save();
    g.globalAlpha = pBanner;
    const bannerY = lerp(1180, 1000, pBanner);
    g.fillStyle = PAL.paper;
    g.fillRect(M, bannerY, W - M * 2, 230);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 3;
    g.strokeRect(M, bannerY, W - M * 2, 230);

    g.fillStyle = PAL.signal;
    g.fillRect(M, bannerY, 14, 230);

    g.font = '900 64px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('BARE-METAL ZIG', M + 40, bannerY + 75);

    g.font = '800 30px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText('& PRECISE TERMINAL TYPOGRAPHY', M + 40, bannerY + 122);

    g.font = '500 17px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText('MENGAKHIRI KOMPROMI TERMINAL LAMBAT & CACAT', M + 40, bannerY + 165);
    g.fillText('SUB-PIXEL RENDERING · SUB-FRAME LATENCY', M + 40, bannerY + 195);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 1: ATURAN 01 — ARSITEKTUR MURNI ZIG (t = 14.0s – 28.0s)
// ─────────────────────────────────────────────────────────────
function drawScene1_PureZig(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 01 // BARE-METAL ZIG', 'NO HIDDEN CONTROL FLOW', t);

  // Stepped Numeral 01
  const numSteps = steps(t, 14.0, 15.0, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('01', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('ARSITEKTUR', M + 310, 260);
  g.fillText('MURNI ZIG', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('NO HIDDEN ALLOCATIONS', M + 310, 355);
  g.restore();

  // 3 Pillar Zig Cards (Relaxed appearance pacing)
  const pPillars = snap(t, 15.2, 0.3);
  if (pPillars > 0) {
    g.save();
    g.globalAlpha = pPillars;
    const startY = 440;

    const zigFeatures = [
      {
        tag: '01 // NO HIDDEN CONTROL FLOW',
        title: 'TANPA ALUR TERSUBERSIF',
        desc: 'Tidak ada operator overloading atau exceptions tersembunyi. Setiap baris kode Zig transparan dan deterministik.',
        code: 'const result = try allocator.alloc(Cell, count);'
      },
      {
        tag: '02 // EXPLICIT ARENA ALLOCATOR',
        title: 'ARENA ALLOCATOR PER-FRAME',
        desc: 'Alokasi memori render frame di-reset seketika per-siklus. Nol fragmentasi heap, tanpa jeda garbage collector.',
        code: 'var arena = std.heap.ArenaAllocator.init(gpa);'
      },
      {
        tag: '03 // COMPTIME VT100 DISPATCH',
        title: 'PARSER ANSI BERKECEPATAN O(1)',
        desc: 'Tabel dispatch escape sequence dihitung penuh saat kompilasi (comptime) langsung menjadi state-machine mesin biner.',
        code: 'comptime var table = buildParserTable();'
      }
    ];

    zigFeatures.forEach((f, idx) => {
      const pItem = snap(t, 15.5 + idx * 3.2, 0.28);
      if (pItem <= 0) return;
      const cy = startY + idx * 210;

      g.save();
      g.globalAlpha = pItem;
      g.fillStyle = PAL.darkPlate;
      g.fillRect(M, cy, W - M * 2, 190);
      g.strokeStyle = '#222824';
      g.lineWidth = 1;
      g.strokeRect(M, cy, W - M * 2, 190);

      g.fillStyle = PAL.signal;
      g.fillRect(M, cy, 8, 190);

      g.font = '700 14px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText(f.tag, M + 28, cy + 34);

      g.font = '800 24px "Archivo"';
      g.fillStyle = '#FFFFFF';
      g.fillText(f.title, M + 28, cy + 68);

      g.font = '500 16px "Inter"';
      g.fillStyle = '#B0B4B1';
      g.fillText(f.desc, M + 28, cy + 104);

      // Terminal code block
      g.fillStyle = '#090B0A';
      g.fillRect(M + 28, cy + 128, W - M * 2 - 56, 42);
      g.font = '600 14px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText(f.code, M + 44, cy + 154);

      g.restore();
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 2: ATURAN 02 — C-IMPORT TANPA OVERHEAD FFI (t = 28.0s – 42.0s)
// ─────────────────────────────────────────────────────────────
function drawScene2_NativeC(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 02 // ZERO-OVERHEAD C', 'DIRECT BILINGUAL COMPILATION', t);

  // Stepped Numeral 02
  const numSteps = steps(t, 28.0, 29.0, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('02', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('C-IMPORT', M + 310, 260);
  g.fillText('TANPA FFI', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('ZERO NANOSECOND BINDINGS', M + 310, 355);
  g.restore();

  // The @cImport Visual Architecture
  const pArch = snap(t, 29.2, 0.3);
  if (pArch > 0) {
    g.save();
    g.globalAlpha = pArch;
    const archY = 440;

    // Code Window for @cImport
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, archY, W - M * 2, 280);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.strokeRect(M, archY, W - M * 2, 280);

    g.fillStyle = '#062E1D';
    g.fillRect(M, archY, W - M * 2, 36);
    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('SRC/FONT/HARFBUZZ.ZIG // DIRECT C COMPILATION', M + 18, archY + 24);

    const cImportLines = [
      'const c = @cImport({',
      '    @cInclude("hb.h");        // HarfBuzz Complex Shaper',
      '    @cInclude("ft2build.h");  // FreeType Glyph Rasterizer',
      '    @cInclude("fontconfig.h");// System Font Resolver',
      '});'
    ];

    g.font = '600 18px "JetBrains Mono"';
    g.fillStyle = '#EAE8E0';
    cImportLines.forEach((l, idx) => {
      g.fillText(l, M + 28, archY + 80 + idx * 36);
    });

    g.restore();
  }

  // Confrontation Comparison Box: Traditional FFI vs Zig Native
  const pComp = snap(t, 32.5, 0.3);
  if (pComp > 0) {
    g.save();
    g.globalAlpha = pComp;
    const compY = 770;
    const colW = (W - M * 2) / 2 - 12;

    // Left: Traditional FFI
    g.fillStyle = PAL.paper;
    g.fillRect(M, compY, colW, 440);
    g.strokeStyle = '#D0CEC6';
    g.lineWidth = 1;
    g.strokeRect(M, compY, colW, 440);

    g.font = '700 16px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText('TRADITIONAL FFI', M + 20, compY + 40);

    g.font = '900 48px "Archivo"';
    g.fillStyle = '#E53935';
    g.fillText('+40ns', M + 20, compY + 110);

    g.font = '600 15px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText('Overhead marshalling data', M + 20, compY + 160);
    g.fillText('Binding generator runtime', M + 20, compY + 195);
    g.fillText('Dynamic link latency', M + 20, compY + 230);
    g.fillText('Memory layout translation', M + 20, compY + 265);

    // Strikethrough
    g.strokeStyle = '#E53935';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(M + 20, compY + 175);
    g.lineTo(M + colW - 20, compY + 175);
    g.stroke();

    // Right: Zig Native Clang Integration
    const rightX = M + colW + 24;
    g.fillStyle = PAL.darkPlate;
    g.fillRect(rightX, compY, colW, 440);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(rightX, compY, colW, 440);

    g.font = '700 16px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('ZIG @cImport', rightX + 20, compY + 40);

    g.font = '900 48px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText('0.0ns', rightX + 20, compY + 110);

    g.font = '600 15px "Inter"';
    g.fillStyle = '#FFFFFF';
    g.fillText('Zero nanosecond overhead', rightX + 20, compY + 160);
    g.fillText('Clang bawaan mengompilasi C', rightX + 20, compY + 195);
    g.fillText('Layout memori identik 1:1', rightX + 20, compY + 230);
    g.fillText('Direct function call CPU', rightX + 20, compY + 265);

    g.restore();
  }

  // Summary Badge
  const pSum = snap(t, 37.0, 0.3);
  if (pSum > 0) {
    g.save();
    g.globalAlpha = pSum;
    const badgeY = 1250;
    g.fillStyle = PAL.paper;
    g.fillRect(M, badgeY, W - M * 2, 100);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, badgeY, W - M * 2, 100);

    g.fillStyle = PAL.signal;
    g.fillRect(M, badgeY, 8, 100);

    g.font = '800 24px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('HASIL ARSITEKTUR: BINER TUNGGAL TANPA KETERGANTUNGAN LUAR', M + 32, badgeY + 42);

    g.font = '500 16px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText('HarfBuzz & FreeType terintegrasi rapat di dalam biner Ghostty berukuran kecil.', M + 32, badgeY + 74);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 3: ATURAN 03 — TIPOGRAFI TANPA CACAT & GEOMETRI (t = 42.0s – 58.0s)
// ─────────────────────────────────────────────────────────────
function drawScene3_Typography(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 03 // FLAWLESS TYPOGRAPHY', 'HARFBUZZ & VECTOR GEOMETRY', t);

  // Stepped Numeral 03
  const numSteps = steps(t, 42.0, 43.0, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('03', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('TIPOGRAFI', M + 310, 260);
  g.fillText('TANPA CACAT', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('VECTOR BOX-DRAWING & LIGATURES', M + 310, 355);
  g.restore();

  // Part 1: Box-Drawing Guillotine Knife Cut
  const boxY = 440;
  const tCut = 45.2;
  const pCutLine = lin(t, tCut, tCut + 0.15);
  const pCollapse = snap(t, tCut + 0.15, 0.25);
  const initH = 280;
  const currentH = lerp(initH, 0, pCollapse);

  if (currentH > 2 && t < 49.0) {
    g.save();
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, boxY + (initH - currentH) / 2, W - M * 2, currentH);
    g.strokeStyle = '#333333';
    g.lineWidth = 1;
    g.strokeRect(M, boxY + (initH - currentH) / 2, W - M * 2, currentH);

    if (currentH > 80) {
      g.font = '700 15px "JetBrains Mono"';
      g.fillStyle = '#E53935';
      g.fillText('TRADITIONAL TERMINAL: FONT GLYPH BOX-DRAWING', M + 24, boxY + 45);

      g.font = '500 28px "JetBrains Mono"';
      g.fillStyle = '#888888';
      g.fillText('┌──────────┬──────────┐  <-- 1px GAP CACAT', M + 24, boxY + 110);
      g.fillText('│ DATA     │ STATUS   │  <-- GARIS TIDAK RAPAT', M + 24, boxY + 155);
      g.fillText('└──────────┴──────────┘  <-- CELAH LINE-HEIGHT', M + 24, boxY + 200);
    }
    g.restore();

    // Knife Slice
    if (t >= tCut && t <= tCut + 0.6) {
      g.save();
      const cutY = boxY + initH / 2;
      g.strokeStyle = PAL.signal;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(M, cutY);
      g.lineTo(M + (W - M * 2) * pCutLine, cutY);
      g.stroke();
      g.restore();
    }
  }

  // Part 2: Ghostty Vector Geometry Replacement
  const pVector = snap(t, 46.5, 0.3);
  if (pVector > 0) {
    g.save();
    g.globalAlpha = pVector;
    const vY = 440;

    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, vY, W - M * 2, 280);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.strokeRect(M, vY, W - M * 2, 280);

    g.font = '700 15px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('GHOSTTY: DIRECT GPU VECTOR GEOMETRY (100% RAPAT)', M + 24, vY + 45);

    // Vector drawing simulation
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.strokeRect(M + 30, vY + 80, 420, 150);
    g.beginPath();
    g.moveTo(M + 240, vY + 80);
    g.lineTo(M + 240, vY + 230);
    g.moveTo(M + 30, vY + 130);
    g.lineTo(M + 450, vY + 130);
    g.stroke();

    g.font = '600 16px "JetBrains Mono"';
    g.fillStyle = '#FFFFFF';
    g.fillText('METRIC', M + 60, vY + 112);
    g.fillText('VALUE', M + 270, vY + 112);
    g.fillText('BOX-LINES', M + 60, vY + 175);
    g.fillText('ZERO GAP', M + 270, vY + 175);

    g.font = '700 14px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('DIRENDER SEBAGAI VEKTOR GPU', M + 500, vY + 120);
    g.fillText('BUKAN DARI FONT GLYPH', M + 500, vY + 150);
    g.fillText('TIDAK AKAN PERNAH RENGGANG', M + 500, vY + 180);

    g.restore();
  }

  // Part 3: THE EXCEPTION — HarfBuzz Multi-Character Ligatures (49.5s – 57.5s)
  const pLig = snap(t, 49.5, 0.3);
  if (pLig > 0) {
    g.save();
    g.globalAlpha = pLig;
    const ligY = 760;

    g.fillStyle = PAL.paper;
    g.fillRect(M, ligY, W - M * 2, 380);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, ligY, W - M * 2, 380);

    g.font = '800 32px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('HARFBUZZ TEXT SHAPING & LIGATURES', M + 32, ligY + 55);

    // Comparison Ligatures Table
    const ligs = [
      { raw: '!=', shaped: '≠', name: 'NOT EQUAL LIGATURE' },
      { raw: '===', shaped: '≡', name: 'STRICT EQUALITY' },
      { raw: '=>', shaped: '⇒', name: 'FAT ARROW DISPATCH' },
      { raw: '<!--', shaped: '⟵', name: 'HTML COMMENT SHAPE' }
    ];

    ligs.forEach((l, idx) => {
      const ly = ligY + 110 + idx * 62;
      g.fillStyle = '#EAE8E0';
      g.fillRect(M + 32, ly, 140, 48);
      g.font = '700 24px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.textAlign = 'center';
      g.fillText(l.raw, M + 102, ly + 34);

      g.font = '700 22px "Archivo"';
      g.fillStyle = PAL.signal;
      g.fillText('➔', M + 205, ly + 34);

      g.fillStyle = PAL.signal;
      g.fillRect(M + 240, ly, 160, 48);
      g.font = '900 28px "JetBrains Mono"';
      g.fillStyle = PAL.darkPlate;
      g.fillText(l.shaped, M + 320, ly + 35);
      g.textAlign = 'left';

      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.ink;
      g.fillText(l.name, M + 430, ly + 32);
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 4: ATURAN 04 — AKSELERASI GPU METAL & OPENGL (t = 58.0s – 72.0s)
// ─────────────────────────────────────────────────────────────
function drawScene4_GPU120(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 04 // 120 FPS SUB-FRAME', 'METAL & OPENGL GPU PIPELINE', t);

  // Stepped Numeral 04
  const numSteps = steps(t, 58.0, 59.0, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('04', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('AKSELERASI', M + 310, 260);
  g.fillText('GPU NATIF', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('120 FPS PROMOTION RENDER', M + 310, 355);
  g.restore();

  // Massive Typographic Scale: 120 FPS & 2ms
  const pGpu = snap(t, 59.5, 0.3);
  if (pGpu > 0) {
    g.save();
    g.globalAlpha = pGpu;
    const gpuY = 440;

    // Obsidian GPU Terminal Plate
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, gpuY, W - M * 2, 480);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(M, gpuY, W - M * 2, 480);

    g.font = '700 18px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('GPU DIRECT COMMAND BUFFER // NO FRAME DROPS', M + 32, gpuY + 50);

    // Giant 120 FPS
    g.font = '900 130px "Archivo"';
    g.fillStyle = '#FFFFFF';
    g.fillText('120 FPS', M + 32, gpuY + 180);

    // Giant 2ms Latency
    g.font = '900 80px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText('2ms LATENSI', M + 32, gpuY + 270);

    g.font = '600 18px "Inter"';
    g.fillStyle = '#B0B4B1';
    g.fillText('• Metal compute pipeline di macOS dengan ProMotion display.', M + 32, gpuY + 330);
    g.fillText('• Zero-copy scrollback ring buffer di VRAM GPU.', M + 32, gpuY + 365);
    g.fillText('• Respons ketukan keyboard sampai ke monitor tanpa input lag.', M + 32, gpuY + 400);

    // Smooth scanline wave
    const scanY = gpuY + 70 + (t * 180) % 390;
    g.strokeStyle = PAL.signal;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(M, scanY);
    g.lineTo(W - M, scanY);
    g.stroke();

    g.restore();
  }

  // 3 Benchmarks Cards (Pacing relaxed)
  const pCards = snap(t, 63.5, 0.3);
  if (pCards > 0) {
    g.save();
    g.globalAlpha = pCards;
    const bcY = 960;

    const bcs = [
      { tag: 'COLD STARTUP TIME', val: 'INSTAN (< 15ms)', desc: 'Biner Zig langsung siap tanpa inisialisasi runtime.' },
      { tag: 'MEMORY IDLE FOOTPRINT', val: '45 MB RAM', desc: 'Bebas dari tumpukan Electron atau framework web.' },
      { tag: 'KITTY GRAPHICS PROTOCOL', val: 'DUKUNGAN PENUH', desc: 'Render gambar resolusi tinggi langsung di dalam shell.' }
    ];

    bcs.forEach((b, idx) => {
      const by = bcY + idx * 135;
      g.fillStyle = PAL.paper;
      g.fillRect(M, by, W - M * 2, 110);
      g.strokeStyle = PAL.border;
      g.lineWidth = 1;
      g.strokeRect(M, by, W - M * 2, 110);

      g.fillStyle = PAL.signal;
      g.fillRect(M, by, 8, 110);

      g.font = '800 23px "Archivo"';
      g.fillStyle = PAL.ink;
      g.fillText(b.tag, M + 32, by + 42);

      g.font = '700 18px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText(b.val, W - M - 260, by + 42);

      g.font = '500 16px "Inter"';
      g.fillStyle = PAL.muted;
      g.fillText(b.desc, M + 32, by + 78);
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 5: OUTRO & DINDING BENCHMARK (t = 72.0s – 82.0s)
// ─────────────────────────────────────────────────────────────
function drawScene5_Outro(g, t) {
  const M = 64;
  drawHeader(g, '05 // THE VERDICT', 'THE DEFINITIVE TERMINAL', t);

  // Grand Title
  const pTitle = snap(t, 72.2, 0.3);
  g.save();
  g.globalAlpha = pTitle;
  g.font = '900 76px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('STANDAR BARU', M, 230);
  g.fillText('KOMPUTASI MODERN.', M, 305);
  g.restore();

  // Confrontation Matrix Wall
  const pMatrix = snap(t, 73.0, 0.3);
  if (pMatrix > 0) {
    g.save();
    g.globalAlpha = pMatrix;
    const wallY = 360;
    const wallH = 680;
    const colW = (W - M * 2) / 2 - 12;

    // LEFT: LEGACY TERMINALS
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, wallY, colW, wallH);
    g.strokeStyle = '#333333';
    g.lineWidth = 1;
    g.strokeRect(M, wallY, colW, wallH);

    g.font = '800 32px "Archivo"';
    g.fillStyle = '#888888';
    g.fillText('TERMINAL LAMA', M + 24, wallY + 55);
    g.font = '600 14px "JetBrains Mono"';
    g.fillText('LEGACY MONOSPACE', M + 24, wallY + 85);

    const oldSpecs = [
      { k: 'BAHASA', v: 'C++ / ELECTRON / GO' },
      { k: 'MEMORI', v: 'GARBAGE COLLECTOR' },
      { k: 'BOX-DRAWING', v: 'FONT GLYPH (RENGGANG)' },
      { k: 'LIGATUR', v: 'SERING RUSAK / CACAT' },
      { k: 'INTEROP C', v: 'FFI WRAPPER LAMBAT' },
      { k: 'FRAME RATE', v: '60 FPS DENGAN JITTER' }
    ];

    oldSpecs.forEach((s, idx) => {
      const sy = wallY + 145 + idx * 82;
      g.font = '700 13px "JetBrains Mono"';
      g.fillStyle = '#666666';
      g.fillText(s.k, M + 24, sy);

      g.font = '800 24px "Archivo"';
      g.fillStyle = '#AAAAAA';
      g.fillText(s.v, M + 24, sy + 30);

      // Strikethrough line
      g.strokeStyle = '#E53935';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(M + 24, sy + 22);
      g.lineTo(M + colW - 24, sy + 22);
      g.stroke();
    });

    // RIGHT: GHOSTTY
    const rightX = M + colW + 24;
    g.fillStyle = PAL.paper;
    g.fillRect(rightX, wallY, colW, wallH);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(rightX, wallY, colW, wallH);

    g.font = '900 36px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('GHOSTTY', rightX + 24, wallY + 55);
    g.font = '700 14px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('MITCHELL HASHIMOTO', rightX + 24, wallY + 85);

    const newSpecs = [
      { k: 'BAHASA', v: '100% PURE ZIG' },
      { k: 'MEMORI', v: 'EXPLICIT ARENA' },
      { k: 'BOX-DRAWING', v: 'DIRECT GPU VEKTOR' },
      { k: 'LIGATUR', v: 'HARFBUZZ NATIVE' },
      { k: 'INTEROP C', v: '0.0ns @cImport' },
      { k: 'FRAME RATE', v: '120 FPS PROMOTION' }
    ];

    newSpecs.forEach((s, idx) => {
      const sy = wallY + 145 + idx * 82;
      g.font = '700 13px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText(s.k, rightX + 24, sy);

      g.font = '900 26px "Archivo"';
      g.fillStyle = PAL.ink;
      g.fillText(s.v, rightX + 24, sy + 30);
    });

    g.restore();
  }

  // Final Action Banner
  const pAction = snap(t, 75.5, 0.3);
  if (pAction > 0) {
    g.save();
    g.globalAlpha = pAction;
    const actionY = 1080;

    g.fillStyle = PAL.signal;
    g.fillRect(M, actionY, W - M * 2, 260);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 3;
    g.strokeRect(M, actionY, W - M * 2, 260);

    g.font = '900 64px "Archivo"';
    g.fillStyle = PAL.darkPlate;
    g.fillText('GHOSTTY.ORG', M + 40, actionY + 85);

    g.font = '800 28px "Archivo"';
    g.fillStyle = '#FFFFFF';
    g.fillText('FAST, FEATURE-RICH, NATIVE TERMINAL', M + 40, actionY + 140);

    g.font = '600 18px "JetBrains Mono"';
    g.fillStyle = PAL.darkPlate;
    g.fillText('OPEN SOURCE · MIT LICENSE · MACOS & LINUX & WINDOWS', M + 40, actionY + 195);
    g.fillText('SEBENTAR, PAHAM KAN SEKARANG?', M + 40, actionY + 230);

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// MASTER RENDER FUNCTION (Called 24 fps per frame)
// ─────────────────────────────────────────────────────────────
export function renderFilm(g, t) {
  g.save();

  // Clear Paper Background
  g.fillStyle = PAL.page;
  g.fillRect(0, 0, W, H);

  // Background Grid Infrastructure
  drawPageGrid(g, 0.6);

  // Scene Switching by Time Boundaries (82.0s duration)
  if (t < 14.0) {
    drawScene0_Hook(g, t);
  } else if (t < 28.0) {
    drawScene1_PureZig(g, t);
  } else if (t < 42.0) {
    drawScene2_NativeC(g, t);
  } else if (t < 58.0) {
    drawScene3_Typography(g, t);
  } else if (t < 72.0) {
    drawScene4_GPU120(g, t);
  } else {
    drawScene5_Outro(g, t);
  }

  // Universal Layout Components
  drawSwissSubtitles(g, t);
  drawFooter(g, t);

  g.restore();
}
