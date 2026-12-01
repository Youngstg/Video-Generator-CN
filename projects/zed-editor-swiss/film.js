// film.js — Swiss Motion Graphics Director for Zed Editor (Vertical 1080×1920)
// Theme: "Menaklukkan Dominasi VS Code" — Pure Rust, GPUI, 4ms latency, Zero Bloat.
import { clamp, lerp, seg, E, snap, lin, steps, track, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 60.0;
export const W = 1080, H = 1920;

export const PAL = {
  page: '#F4F3EF',     // warm architectural paper
  ink: '#111111',      // pure jet black
  paper: '#FFFFFF',    // crisp white artifact blocks
  signal: '#FF5500',   // Zed Electric Orange (protagonist & exception)
  line: '#DDDCD4',     // subtle grid hairlines
  muted: '#787670',    // medium grey typography
  cardDark: '#161616', // deep obsidian comparison box for legacy stack
  border: '#CAC8BF',
  green: '#00875A'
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
// BASELINE & GRID INFRASTRUCTURE (12-Column Swiss Modular Grid)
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
  g.fillText('ZED.DEV // PURE RUST CODE EDITOR', M, yBot);

  const frame = Math.floor(t * 24);
  g.textAlign = 'right';
  g.fillText(`FRAME ${String(frame).padStart(4, '0')} · ${(t).toFixed(1)}s / 60.0s`, W - M, yBot);
  g.restore();
}

function drawSwissSubtitles(g, t) {
  if (!CUES || CUES.length === 0) return;
  const current = CUES.find(c => t >= c.t0 - 0.1 && t <= c.t1 + 0.4);
  if (!current) return;

  const M = 64;
  const yBox = 1610;
  const pEnter = snap(t, current.t0, 0.18);
  const pExit = snap(t, current.t1 + 0.4, 0.18);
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

  // Left signal orange border accent
  g.fillStyle = PAL.signal;
  g.fillRect(M, yBox, 8, 200);

  // Lead tag
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText(current.lead || 'TELEMETRI ARSITEKTUR', M + 24, yBox + 32);

  // Main bold sentence with safe width measurement
  g.font = '700 26px "Archivo"';
  g.fillStyle = PAL.ink;

  const words = current.sub.split(' ');
  const totalWords = words.length;
  const elapsed = clamp((t - current.t0) / (current.dur || 6.0));
  const visibleWordsCount = Math.min(totalWords, Math.floor(elapsed * totalWords * 1.25) + 3);

  const maxW = W - M * 2 - 50; // 902px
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
// SCENE 0: HOOK & HEGEMONI VS CODE (t = 0.0s – 12.0s)
// ─────────────────────────────────────────────────────────────
function drawScene0_Hook(g, t) {
  const M = 64;
  drawHeader(g, '00 // HEGEMONI VS CODE', 'MICROSOFT 10-YEAR MONOPOLY', t);

  // Opening strike line
  const pLine = lin(t, 0.0, 0.6);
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
  g.fillText('THE DECADE', M, 235);
  g.fillText('OF MONOPOLY', M, 312);

  g.font = '700 20px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('74% GLOBAL DEVELOPER MARKET SHARE', M, 360);
  g.restore();

  // VS Code Monolith Card
  const pCard = snap(t, 1.8, 0.35);
  if (pCard > 0) {
    const cardY = lerp(580, 410, pCard);
    g.save();
    g.globalAlpha = pCard;

    // Card shadow block
    g.fillStyle = PAL.cardDark;
    g.fillRect(M, cardY, W - M * 2, 540);

    // Inner header
    g.fillStyle = PAL.paper;
    g.font = '800 36px "Archivo"';
    g.fillText('VISUAL STUDIO CODE', M + 32, cardY + 58);

    g.font = '500 17px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText('MICROSOFT CORP · ELECTRON ARCHITECTURE', M + 32, cardY + 92);

    // Divider
    g.strokeStyle = '#333333';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(M + 32, cardY + 115);
    g.lineTo(W - M - 32, cardY + 115);
    g.stroke();

    // 4 Heavy Architecture Telemetry Rows (Tightened so all are readable)
    const rows = [
      { label: 'UNDERLYING RUNTIME', val: 'CHROMIUM / BLINK + NODE.JS', tag: 'WEB BROWSER WRAPPER' },
      { label: 'BASELINE MEMORY', val: '1,850 MB RAM (IDLE)', tag: 'V8 HEAP ALLOCATION' },
      { label: 'KEYSTROKE LATENCY', val: '110ms TO PIXEL', tag: 'EVENT-LOOP LAG' },
      { label: 'DOM COMPLEXITY', val: '42,000 DOM NODES', tag: 'CSS CASCADE STUTTER' }
    ];

    rows.forEach((r, idx) => {
      const pRow = snap(t, 2.2 + idx * 0.7, 0.22);
      if (pRow <= 0) return;
      const ry = cardY + 160 + idx * 84;
      g.save();
      g.globalAlpha = pRow;

      g.font = '700 13px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText(r.label, M + 32, ry);

      g.font = '800 26px "Archivo"';
      g.fillStyle = '#FFFFFF';
      g.fillText(r.val, M + 32, ry + 32);

      // Alert pill
      g.fillStyle = '#3A1005';
      g.fillRect(W - M - 235, ry + 6, 205, 30);
      g.font = '700 12px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.textAlign = 'center';
      g.fillText(r.tag, W - M - 132, ry + 26);
      g.textAlign = 'left';
      g.restore();
    });

    // Slam Stamp
    const pStamp = snap(t, 6.8, 0.2);
    if (pStamp > 0) {
      g.save();
      g.translate(W / 2, cardY + 270);
      g.rotate(-0.06);
      g.globalAlpha = pStamp;
      g.strokeStyle = PAL.signal;
      g.lineWidth = 6;
      g.strokeRect(-280, -45, 560, 90);
      g.fillStyle = PAL.signal;
      g.font = '900 36px "Archivo"';
      g.textAlign = 'center';
      g.fillText('SLUGGISH WEB STACK', 0, 12);
      g.restore();
    }

    g.restore();
  }

  // Arrival of Zed banner
  const pZed = snap(t, 8.8, 0.3);
  if (pZed > 0) {
    g.save();
    g.globalAlpha = pZed;
    const bannerY = lerp(1180, 1000, pZed);
    g.fillStyle = PAL.paper;
    g.fillRect(M, bannerY, W - M * 2, 230);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 3;
    g.strokeRect(M, bannerY, W - M * 2, 230);

    g.fillStyle = PAL.signal;
    g.fillRect(M, bannerY, 14, 230);

    g.font = '900 64px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('ENTER: ZED', M + 40, bannerY + 75);

    g.font = '800 30px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText('THE NATIVE RUST REBELLION', M + 40, bannerY + 122);

    g.font = '500 17px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText('BY THE CREATORS OF ATOM & TREE-SITTER', M + 40, bannerY + 165);
    g.fillText('SUB-FRAME LATENCY · 0% ELECTRON', M + 40, bannerY + 195);
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 1: ATURAN 01 — HANCURKAN LAPISAN WEB (t = 12.0s – 21.5s)
// ─────────────────────────────────────────────────────────────
function drawScene1_CutWeb(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 01 // THE MANIFESTO', 'CUT THE WEB LAYER', t);

  // Stepped Numeral 01 (Scaled cleanly to 210px with zero overlap)
  const numSteps = steps(t, 12.0, 13.0, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('01', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('HANCURKAN', M + 310, 260);
  g.fillText('LAPISAN WEB', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('ZERO ELECTRON OVERHEAD', M + 310, 355);
  g.restore();

  // The Electron Bloat Box
  const pBox = snap(t, 13.2, 0.3);
  const tCut = 15.4;
  const pCutLine = lin(t, tCut, tCut + 0.15);
  const pCollapse = snap(t, tCut + 0.15, 0.25);

  const boxY = 460;
  const initH = 340;
  const currentH = lerp(initH, 0, pCollapse);

  if (pBox > 0 && currentH > 2) {
    g.save();
    g.globalAlpha = pBox * (1 - pCollapse * 0.9);
    g.fillStyle = PAL.cardDark;
    g.fillRect(M, boxY + (initH - currentH) / 2, W - M * 2, currentH);
    g.strokeStyle = '#444444';
    g.lineWidth = 2;
    g.strokeRect(M, boxY + (initH - currentH) / 2, W - M * 2, currentH);

    if (currentH > 80) {
      g.fillStyle = '#FFFFFF';
      g.font = '800 34px "Archivo"';
      g.fillText('ELECTRON / CHROMIUM RUNTIME', M + 36, boxY + 68);

      g.font = '600 18px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText('NODE.JS + V8 ENGINE + CSS LAYOUT TREE', M + 36, boxY + 110);

      g.font = '800 48px "Archivo"';
      g.fillStyle = PAL.signal;
      g.fillText('1,850 MB WASTED HEAP', M + 36, boxY + 195);

      g.font = '500 17px "Inter"';
      g.fillStyle = '#AAAAAA';
      g.fillText('MEMBUNUH DAYA BATERAI & MEMBEBANI PROSESOR', M + 36, boxY + 245);
    }
    g.restore();
  }

  // Guillotine Knife Strike
  if (t >= tCut && t <= tCut + 0.8) {
    g.save();
    const cutY = boxY + initH / 2;
    g.strokeStyle = PAL.signal;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(M, cutY);
    g.lineTo(M + (W - M * 2) * pCutLine, cutY);
    g.stroke();

    // Knife blade flash
    g.fillStyle = '#FFFFFF';
    g.fillRect(M + (W - M * 2) * pCutLine - 10, cutY - 6, 20, 12);
    g.restore();
  }

  // Replacement: Pristine Zero-Overhead Card
  const pPure = snap(t, 16.0, 0.3);
  if (pPure > 0) {
    g.save();
    g.globalAlpha = pPure;
    const cardY = lerp(960, 840, pPure);

    g.fillStyle = PAL.paper;
    g.fillRect(M, cardY, W - M * 2, 440);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 3;
    g.strokeRect(M, cardY, W - M * 2, 440);

    g.fillStyle = PAL.signal;
    g.fillRect(M, cardY, W - M * 2, 14);

    g.font = '800 38px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('HASIL PEMANGKASAN:', M + 36, cardY + 70);

    const metrics = [
      { label: 'BROWSER OVERHEAD', val: '0 MB (MURNI NATIF)' },
      { label: 'CHROMIUM DEPENDENCY', val: 'DIBUANG TOTAL (0%)' },
      { label: 'V8 GARBAGE COLLECTOR', val: 'TIDAK ADA JEDA FRAME' },
      { label: 'COLD STARTUP TIME', val: '0.2 DETIK (INSTAN)' }
    ];

    metrics.forEach((m, idx) => {
      const my = cardY + 135 + idx * 72;
      g.font = '700 14px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText(m.label, M + 36, my);

      g.font = '800 26px "Archivo"';
      g.fillStyle = PAL.ink;
      g.fillText(m.val, M + 36, my + 30);

      g.fillStyle = PAL.signal;
      g.fillRect(W - M - 60, my + 10, 16, 16);
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 2: ATURAN 02 — REKAYASA MURNI RUST (t = 21.5s – 31.5s)
// ─────────────────────────────────────────────────────────────
function drawScene2_PureRust(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 02 // MULTI-THREAD CORE', 'PURE RUST PARALLEL ENGINE', t);

  // Stepped Numeral 02 (Scaled cleanly to 210px with zero overlap)
  const numSteps = steps(t, 21.5, 22.5, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('02', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('REKAYASA', M + 310, 260);
  g.fillText('MURNI RUST', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('ALL CPU THREADS UNLOCKED', M + 310, 355);
  g.restore();

  // 8 Parallel Hardware Threads Layout
  const pThreads = snap(t, 22.8, 0.3);
  if (pThreads > 0) {
    g.save();
    g.globalAlpha = pThreads;

    const boardY = 440;
    const boardH = 430;
    g.fillStyle = PAL.paper;
    g.fillRect(M, boardY, W - M * 2, boardH);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, boardY, W - M * 2, boardH);

    g.font = '700 18px "JetBrains Mono"';
    g.fillStyle = PAL.ink;
    g.fillText('PARALLEL WORK-STEALING THREAD POOL', M + 28, boardY + 42);

    // 8 CPU Thread Columns
    const tColW = 98;
    const tGut = 18;
    for (let i = 0; i < 8; i++) {
      const cx = M + 24 + i * (tColW + tGut);
      const cy = boardY + 65;
      const ch = 330;

      // Thread bar lane
      g.fillStyle = '#EAE8E0';
      g.fillRect(cx, cy, tColW, ch);

      // Core label
      g.font = '700 13px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText(`C0${i + 1}`, cx + 8, cy + 24);

      // Activity load pulse
      const wave = Math.sin(t * 6 + i * 1.2) * 0.5 + 0.5;
      const loadH = lerp(50, 240, wave);
      g.fillStyle = (i === 2 || i === 5) ? PAL.signal : PAL.ink;
      g.fillRect(cx + 6, cy + ch - loadH - 10, tColW - 12, loadH);

      // Thread load text
      g.font = '700 12px "JetBrains Mono"';
      g.fillStyle = '#FFFFFF';
      g.fillText(`${Math.round(wave * 90 + 10)}%`, cx + 12, cy + ch - 18);
    }
    g.restore();
  }

  // Engineering Architecture Callouts
  const pCall = snap(t, 25.0, 0.3);
  if (pCall > 0) {
    g.save();
    g.globalAlpha = pCall;
    const callY = 920;

    const features = [
      { title: 'TREE-SITTER INCREMENTAL AST', desc: 'Parsing sintaks mikrodetik di background thread.' },
      { title: 'ZERO GARBAGE COLLECTION', desc: 'Alokasi deterministik memori tanpa stutter atau frame drop.' },
      { title: 'ASYNCHRONOUS LSP PIPELINE', desc: 'IntelliSense dan autokomplet non-blocking berkecepatan native.' }
    ];

    features.forEach((f, idx) => {
      const fy = callY + idx * 135;
      g.fillStyle = PAL.paper;
      g.fillRect(M, fy, W - M * 2, 110);
      g.strokeStyle = PAL.border;
      g.lineWidth = 1;
      g.strokeRect(M, fy, W - M * 2, 110);

      g.fillStyle = PAL.signal;
      g.fillRect(M, fy, 8, 110);

      g.font = '800 23px "Archivo"';
      g.fillStyle = PAL.ink;
      g.fillText(f.title, M + 32, fy + 42);

      g.font = '500 17px "Inter"';
      g.fillStyle = PAL.muted;
      g.fillText(f.desc, M + 32, fy + 78);
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 3: ATURAN 03 — GPUI: THE EXCEPTION (t = 31.5s – 42.5s)
// ─────────────────────────────────────────────────────────────
function drawScene3_GPUI(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 03 // THE EXCEPTION', 'GPUI DIRECT GPU PIPELINE', t);

  // Stepped Numeral 03 (Scaled cleanly to 210px with zero overlap)
  const numSteps = steps(t, 31.5, 32.5, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('03', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('GPUI DIRECT', M + 310, 260);
  g.fillText('RENDERING', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('SUB-FRAME LATENCY: 4.2ms', M + 310, 355);
  g.restore();

  // THE EXCEPTION: Signal Orange Element gliding OFF-GRID
  const tStartGlide = 33.0;
  const tEndGlide = 37.5;
  const pGlide = lin(t, tStartGlide, tEndGlide);

  // Background slow grid (muted)
  g.save();
  g.strokeStyle = '#D0CEC6';
  g.lineWidth = 1;
  for (let gx = M; gx <= W - M; gx += 70) {
    g.beginPath();
    g.moveTo(gx, 440);
    g.lineTo(gx, 840);
    g.stroke();
  }
  g.restore();

  // The Gliding GPUI Card (breaks grid rules!)
  const cardX = lerp(M, W - M - 420, pGlide);
  const cardY = lerp(460, 620, pGlide) + Math.sin(pGlide * Math.PI) * -35;

  g.save();
  g.fillStyle = PAL.signal;
  g.fillRect(cardX, cardY, 420, 190);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 3;
  g.strokeRect(cardX, cardY, 420, 190);

  g.font = '900 34px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText('GPUI CORE', cardX + 28, cardY + 54);

  g.font = '700 15px "JetBrains Mono"';
  g.fillText('METAL / VULKAN / DIRECTX', cardX + 28, cardY + 90);
  g.fillText('STATUS: OFF-GRID (UNLOCKED)', cardX + 28, cardY + 122);
  g.fillText(`POS X: ${cardX.toFixed(1)} · NO DOM LOCK`, cardX + 28, cardY + 152);
  g.restore();

  // Massive Typographic Contrast Comparison: 4ms vs 110ms
  const pCompare = snap(t, 37.8, 0.3);
  if (pCompare > 0) {
    g.save();
    g.globalAlpha = pCompare;
    const compY = 880;

    // Left Box: VS Code (Slow)
    g.fillStyle = PAL.cardDark;
    g.fillRect(M, compY, (W - M * 2) / 2 - 12, 520);
    g.strokeStyle = '#333333';
    g.lineWidth = 1;
    g.strokeRect(M, compY, (W - M * 2) / 2 - 12, 520);

    g.font = '700 17px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText('VS CODE (ELECTRON)', M + 24, compY + 45);

    g.font = '900 96px "Archivo"';
    g.fillStyle = '#E53935';
    g.fillText('110ms', M + 24, compY + 155);

    g.font = '600 16px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText('DOM Layout Tree Recalc', M + 24, compY + 215);
    g.fillText('V8 Garbage Collection Stutter', M + 24, compY + 250);
    g.fillText('Single-Thread Event Loop', M + 24, compY + 285);
    g.fillText('Frame drops at 60 Hz', M + 24, compY + 320);
    g.fillText('High battery consumption', M + 24, compY + 355);

    // Right Box: Zed (Blazing)
    const rightX = M + (W - M * 2) / 2 + 12;
    g.fillStyle = PAL.paper;
    g.fillRect(rightX, compY, (W - M * 2) / 2 - 12, 520);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(rightX, compY, (W - M * 2) / 2 - 12, 520);

    g.font = '700 17px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('ZED (RUST + GPUI)', rightX + 24, compY + 45);

    g.font = '900 115px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('4ms', rightX + 24, compY + 165);

    g.font = '800 34px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText('120 FPS', rightX + 24, compY + 225);

    g.font = '600 16px "Inter"';
    g.fillStyle = PAL.ink;
    g.fillText('Sub-frame response time', rightX + 24, compY + 280);
    g.fillText('Direct GPU Command Buffer', rightX + 24, compY + 315);
    g.fillText('Batas persepsi biologis mata', rightX + 24, compY + 350);
    g.fillText('Locked 120 Hz ProMotion', rightX + 24, compY + 385);

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 4: ATURAN 04 — KOLABORASI REAL-TIME CRDT (t = 42.5s – 52.0s)
// ─────────────────────────────────────────────────────────────
function drawScene4_CRDT(g, t) {
  const M = 64;
  drawHeader(g, 'RULE 04 // MULTIPLAYER FIRST', 'REAL-TIME CRDT BUFFER', t);

  // Stepped Numeral 04 (Scaled cleanly to 210px with zero overlap)
  const numSteps = steps(t, 42.5, 43.5, 4);
  g.save();
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  const numY = lerp(480, 360, numSteps);
  g.fillText('04', M, numY);

  g.font = '800 42px "Archivo"';
  g.fillText('KOLABORASI', M + 310, 260);
  g.fillText('CRDT NATIF', M + 310, 312);
  g.font = '700 17px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('IN-MEMORY REPLICATION', M + 310, 355);
  g.restore();

  // Split Screen Multiplayer Buffer Panes
  const pSplit = snap(t, 43.8, 0.3);
  if (pSplit > 0) {
    g.save();
    g.globalAlpha = pSplit;
    const paneY = 440;
    const paneH = 430;
    const paneW = (W - M * 2) / 2 - 12;

    // Pane 1 (Developer A)
    g.fillStyle = PAL.paper;
    g.fillRect(M, paneY, paneW, paneH);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, paneY, paneW, paneH);

    g.fillStyle = PAL.ink;
    g.fillRect(M, paneY, paneW, 36);
    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = '#FFFFFF';
    g.fillText('BUFFER_A.RS // DEV_1 (JAKARTA)', M + 16, paneY + 24);

    // Code Simulation Pane 1
    g.font = '500 15px "JetBrains Mono"';
    g.fillStyle = PAL.ink;
    const lines1 = [
      'pub struct Editor {',
      '    buffer: Model<Buffer>,',
      '    crdt: CrdtTree,',
      '}',
      '',
      'impl Editor {',
      '    pub fn sync(&mut self) {',
      '        self.crdt.merge();',
      '    }'
    ];
    lines1.forEach((l, idx) => {
      g.fillText(l, M + 18, paneY + 70 + idx * 26);
    });

    // Cursor 1 (Black, blinking)
    if (Math.floor(t * 4) % 2 === 0) {
      g.fillStyle = PAL.ink;
      g.fillRect(M + 250, paneY + 70 + 7 * 26 - 15, 3, 18);
    }

    // Pane 2 (Developer B)
    const rightX = M + paneW + 24;
    g.fillStyle = PAL.paper;
    g.fillRect(rightX, paneY, paneW, paneH);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.strokeRect(rightX, paneY, paneW, paneH);

    g.fillStyle = PAL.signal;
    g.fillRect(rightX, paneY, paneW, 36);
    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = '#FFFFFF';
    g.fillText('BUFFER_B.RS // DEV_2 (TOKYO)', rightX + 16, paneY + 24);

    // Code Simulation Pane 2
    g.font = '500 15px "JetBrains Mono"';
    g.fillStyle = PAL.ink;
    lines1.forEach((l, idx) => {
      g.fillText(l, rightX + 18, paneY + 70 + idx * 26);
    });

    // Cursor 2 (Signal Orange, typing)
    const curX = rightX + 250 + (Math.sin(t * 8) * 30);
    g.fillStyle = PAL.signal;
    g.fillRect(curX, paneY + 70 + 7 * 26 - 15, 4, 18);

    // Peer badge on cursor
    g.fillRect(curX - 10, paneY + 70 + 7 * 26 - 32, 46, 16);
    g.font = '700 10px "JetBrains Mono"';
    g.fillStyle = '#FFFFFF';
    g.fillText('DEV_2', curX - 6, paneY + 70 + 7 * 26 - 20);

    // Sync bridge lines between panes
    g.strokeStyle = PAL.signal;
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(M + paneW, paneY + 260);
    g.lineTo(rightX, paneY + 260);
    g.stroke();
    g.setLineDash([]);

    g.restore();
  }

  // Value Badges Below
  const pBadges = snap(t, 46.0, 0.3);
  if (pBadges > 0) {
    g.save();
    g.globalAlpha = pBadges;
    const badgeY = 920;

    const cards = [
      { tag: 'MATEMATIKA CRDT', desc: 'Sinkronisasi tanpa konflik secara matematis langsung di RAM.' },
      { tag: 'ZERO PLUGIN BLOAT', desc: 'Tidak memerlukan Live Share atau server perantara yang lambat.' },
      { tag: 'MULTI-CURSOR AUDIO', desc: 'Berbagi kursor, seleksi kode, dan obrolan suara langsung dari biner.' }
    ];

    cards.forEach((c, idx) => {
      const by = badgeY + idx * 135;
      g.fillStyle = PAL.paper;
      g.fillRect(M, by, W - M * 2, 110);
      g.strokeStyle = PAL.border;
      g.lineWidth = 1;
      g.strokeRect(M, by, W - M * 2, 110);

      g.fillStyle = PAL.signal;
      g.fillRect(M, by, 8, 110);

      g.font = '800 23px "Archivo"';
      g.fillStyle = PAL.ink;
      g.fillText(c.tag, M + 32, by + 42);

      g.font = '500 17px "Inter"';
      g.fillStyle = PAL.muted;
      g.fillText(c.desc, M + 32, by + 78);
    });

    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 5: OUTRO & DINDING BENCHMARK (t = 52.0s – 60.0s)
// ─────────────────────────────────────────────────────────────
function drawScene5_Outro(g, t) {
  const M = 64;
  drawHeader(g, '05 // THE VERDICT', 'THE ARCHITECTURAL SHIFT', t);

  // Grand Title
  const pTitle = snap(t, 52.2, 0.3);
  g.save();
  g.globalAlpha = pTitle;
  g.font = '900 76px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('DOMINASI LAMA', M, 230);
  g.fillText('TELAH BERAKHIR.', M, 305);
  g.restore();

  // Confrontation Matrix Wall
  const pMatrix = snap(t, 53.0, 0.3);
  if (pMatrix > 0) {
    g.save();
    g.globalAlpha = pMatrix;
    const wallY = 360;
    const wallH = 680;
    const colW = (W - M * 2) / 2 - 12;

    // LEFT: VS CODE (DEFEATED)
    g.fillStyle = PAL.cardDark;
    g.fillRect(M, wallY, colW, wallH);
    g.strokeStyle = '#333333';
    g.lineWidth = 1;
    g.strokeRect(M, wallY, colW, wallH);

    g.font = '800 32px "Archivo"';
    g.fillStyle = '#888888';
    g.fillText('VS CODE', M + 24, wallY + 55);
    g.font = '600 14px "JetBrains Mono"';
    g.fillText('LEGACY MONOPOLY', M + 24, wallY + 85);

    const oldSpecs = [
      { k: 'ARSITEKTUR', v: 'ELECTRON / WEB' },
      { k: 'MEMORI IDLE', v: '1,850 MB RAM' },
      { k: 'LATENSI', v: '110ms' },
      { k: 'FRAME RATE', v: '60 FPS (DROPS)' },
      { k: 'THREADING', v: 'SINGLE THREAD' },
      { k: 'CRDT SYNC', v: 'PLUG-IN CLOUD' }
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

    // RIGHT: ZED (THE FUTURE)
    const rightX = M + colW + 24;
    g.fillStyle = PAL.paper;
    g.fillRect(rightX, wallY, colW, wallH);
    g.strokeStyle = PAL.signal;
    g.lineWidth = 3;
    g.strokeRect(rightX, wallY, colW, wallH);

    g.font = '900 36px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('ZED EDITOR', rightX + 24, wallY + 55);
    g.font = '700 14px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText('THE NEW STANDARD', rightX + 24, wallY + 85);

    const newSpecs = [
      { k: 'ARSITEKTUR', v: '100% PURE RUST' },
      { k: 'MEMORI IDLE', v: '85 MB RAM' },
      { k: 'LATENSI', v: '4ms (DIRECT)' },
      { k: 'FRAME RATE', v: '120 FPS PROMOTION' },
      { k: 'THREADING', v: 'MULTI-CORE PARALLEL' },
      { k: 'CRDT SYNC', v: 'NATIF IN-MEMORY' }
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
  const pAction = snap(t, 55.0, 0.3);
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
    g.fillStyle = '#FFFFFF';
    g.fillText('ZED.DEV', M + 40, actionY + 85);

    g.font = '800 28px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText('UNDUH EDITOR KODE MASA DEPAN', M + 40, actionY + 140);

    g.font = '600 18px "JetBrains Mono"';
    g.fillStyle = '#FFFFFF';
    g.fillText('OPEN SOURCE · APACHE 2.0 / GPLv3 · MACOS & LINUX & WINDOWS', M + 40, actionY + 195);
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

  // Scene Switching by Time Boundaries
  if (t < 12.0) {
    drawScene0_Hook(g, t);
  } else if (t < 21.5) {
    drawScene1_CutWeb(g, t);
  } else if (t < 31.5) {
    drawScene2_PureRust(g, t);
  } else if (t < 42.5) {
    drawScene3_GPUI(g, t);
  } else if (t < 52.0) {
    drawScene4_CRDT(g, t);
  } else {
    drawScene5_Outro(g, t);
  }

  // Universal Layout Components
  drawSwissSubtitles(g, t);
  drawFooter(g, t);

  g.restore();
}
