// film.js — Swiss Motion Graphics Director for Discord Rust Migration (Vertical 1080×1920)
// Design: International Typographic Style (Zurich 1950s–70s), 8-Column Grid, 120 BPM Motorik snap.
// Pacing: Relaxed natural pacing (86.0s total duration, 43 bars @ 120 BPM).
// Kinetic Guarantee: Zero static freezes; every scene has continuous live telemetry & micro-motion.

import { clamp, lerp, seg, E, snap, lin, steps, track, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 86.0;
export const W = 1080, H = 1920;

export const PAL = {
  page: '#F4F3EF',      // warm architectural paper
  ink: '#111111',       // pure jet black
  paper: '#FFFFFF',     // crisp white artifact cards
  signal: '#5865F2',    // Discord Blurple (iconic vibrant accent)
  signalRed: '#ED4245', // Discord Crimson / Alert for GC spike
  darkPlate: '#12131A', // deep obsidian Discord slate
  line: '#DDDCD4',      // subtle grid hairlines
  muted: '#747780',     // medium slate typography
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
// BASELINE & MODULAR 8-COLUMN SWISS GRID
// ─────────────────────────────────────────────────────────────
function drawPageGrid(g, alpha = 1.0, t = 0) {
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

  // 48px Baseline Horizontals
  for (let y = 140; y <= 1820; y += 48) {
    g.beginPath();
    g.moveTo(M, y);
    g.lineTo(W - M, y);
    g.stroke();
  }

  // Subtle continuous Swiss scan-hairline across the grid (alive indicator)
  const scanY = 140 + ((t * 70) % 1680);
  g.strokeStyle = 'rgba(88, 101, 242, 0.22)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(M, scanY);
  g.lineTo(W - M, scanY);
  g.stroke();

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// HEADER, FOOTER & DYNAMIC MEASURED SUBTITLES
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

  // Baseline rule
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(M, yTop + 24);
  g.lineTo(W - M, yTop + 24);
  g.stroke();

  // Kinetic 120 BPM Beat Bar (Subtle ticking ruler beneath header)
  const beatProgress = (t % BEAT) / BEAT; // 0.0 to 1.0 every 0.5s
  const barProgress = (t % BAR) / BAR;   // 0.0 to 1.0 every 2.0s
  const barW = W - M * 2;
  const tickX = M + barProgress * barW;

  g.fillStyle = 'rgba(88, 101, 242, 0.35)';
  g.fillRect(M, yTop + 27, barW, 2);

  g.fillStyle = PAL.signal;
  g.fillRect(tickX - 6, yTop + 25, 12, 6);

  g.restore();
}

function drawFooter(g, t) {
  const M = 64;
  const yBot = 1860;

  g.save();
  g.strokeStyle = PAL.line;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(M, yBot - 24);
  g.lineTo(W - M, yBot - 24);
  g.stroke();

  // Animated live status pulse dot
  const pulse = 0.5 + 0.5 * Math.sin(t * 8.0);
  g.fillStyle = `rgba(88, 101, 242, ${0.4 + 0.6 * pulse})`;
  g.beginPath();
  g.arc(M + 8, yBot - 6, 4, 0, Math.PI * 2);
  g.fill();

  g.font = '600 14px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.textAlign = 'left';
  g.fillText('DISCORD // RUST ARCHITECTURE // 48.0 KHZ', M + 22, yBot);

  const secs = Math.floor(t);
  const frames = Math.floor((t % 1) * 24);
  const timecode = `00:00:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  g.textAlign = 'right';
  g.fillText(timecode, W - M, yBot);
  g.restore();
}

function drawSwissSubtitles(g, t) {
  if (!CUES || CUES.length === 0) return;
  const current = CUES.find(c => t >= c.t0 - 0.1 && t <= c.t1 + 0.5);
  if (!current) return;

  const M = 64;
  const yBox = 1600;
  const boxH = 210;
  const pEnter = snap(t, current.t0, 0.2);
  const pExit = snap(t, current.t1 + 0.5, 0.2);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  // Subtitle backdrop card
  g.fillStyle = PAL.paper;
  g.fillRect(M, yBox, W - M * 2, boxH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yBox, W - M * 2, boxH);

  // Left Blurple signal accent
  g.fillStyle = PAL.signal;
  g.fillRect(M, yBox, 8, boxH);

  // Lead tag with live typing indicator
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  const blink = (t * 4) % 1 > 0.5 ? '▮' : '';
  g.fillText(`${current.lead || 'ARSITEKTUR DISCORD'} ${blink}`, M + 24, yBox + 32);

  // Main bold sentence with strict dynamic width measurement
  g.font = '700 25px "Archivo"';
  g.fillStyle = PAL.ink;

  const words = current.sub.split(' ');
  const totalWords = words.length;
  const elapsed = clamp((t - current.t0) / (current.dur || 7.0));
  const activeWordIdx = Math.min(totalWords - 1, Math.floor(elapsed * totalWords * 1.15));
  const visibleWordsCount = Math.min(totalWords, activeWordIdx + 3);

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
    g.fillText(line, M + 24, yBox + 76 + idx * 38);
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 0: HOOK & DILEMA ELECTRON (t = 0.0s – 15.0s)
// ─────────────────────────────────────────────────────────────
function drawScene0_Hook(g, t) {
  const pEnter = snap(t, 0.4, 0.4);
  const pExit = snap(t, 15.0, 0.4);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'PROLOG // 2015-2025', 'DILEMA SATU DEKADE BROWSER DESKTOP', t);

  const M = 64;

  // Giant Numeral "10" (Sized at 210px with safe top placement)
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('10', M, 350);

  // Category Tag & Title placed safely at M + 310
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('TAHUN PERJALANAN DESKTOP', M + 310, 200);

  g.font = '900 50px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('DILEMA ELECTRON', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Chromium bundle & V8 GC stutter.', M + 310, 315);

  // Monolith Electron Artifact Card
  const yCard = 420;
  const cardW = W - M * 2;
  const cardH = 500;

  g.fillStyle = PAL.paper;
  g.fillRect(M, yCard, cardW, cardH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yCard, cardW, cardH);

  // Card Header Tag
  g.fillStyle = PAL.ink;
  g.fillRect(M, yCard, cardW, 44);
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.page;
  g.textAlign = 'left';
  g.fillText('DISCORD_CLIENT_v1.0.9 // ELECTRON RUNTIME STACK', M + 20, yCard + 28);

  // Stack Layers
  const layers = [
    { name: 'CHROMIUM BROWSER ENGINE', detail: 'Renderer Process (Blink + Skia + WebGL)', size: '220 MB RAM', color: '#FFF1F0', tag: 'HEAVY' },
    { name: 'NODE.JS RUNTIME + V8 VM', detail: 'Garbage Collected Heap Allocator', size: '480 MB RAM', color: '#FFF7E6', tag: 'GC STUTTER' },
    { name: 'ELECTRON IPC BRIDGE', detail: 'JSON/BSON Serialization Across Contexts', size: '150 MB RAM', color: '#F0F5FF', tag: 'HIGH LATENCY' },
    { name: 'DISCORD REACT APPLICATION', detail: 'Virtual DOM, Redux State, Webpack Bundles', size: '990 MB RAM', color: '#FFF0F6', tag: 'BLOAT' }
  ];

  layers.forEach((layer, idx) => {
    const yRow = yCard + 70 + idx * 100;
    const pRow = snap(t, 1.2 + idx * 0.4, 0.3);

    // Active pulse on current row
    const isPulsing = (Math.floor(t * 2) % 4) === idx;

    g.save();
    g.globalAlpha = clamp(pRow);
    g.fillStyle = isPulsing ? '#FFEAE8' : layer.color;
    g.fillRect(M + 20, yRow, cardW - 40, 84);
    g.strokeStyle = isPulsing ? PAL.signalRed : PAL.border;
    g.lineWidth = isPulsing ? 2 : 1;
    g.strokeRect(M + 20, yRow, cardW - 40, 84);

    g.font = '800 20px "Archivo"';
    g.fillStyle = PAL.ink;
    g.textAlign = 'left';
    g.fillText(layer.name, M + 36, yRow + 32);

    g.font = '500 15px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText(layer.detail, M + 36, yRow + 62);

    g.font = '700 18px "JetBrains Mono"';
    g.fillStyle = PAL.signalRed;
    g.textAlign = 'right';
    g.fillText(layer.size, M + cardW - 36, yRow + 36);

    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = PAL.muted;
    g.fillText(`[${layer.tag}]`, M + cardW - 36, yRow + 62);
    g.restore();
  });

  // Lower Section: Total Memory & Live Rolling GC Spike Monitor
  const yMon = 960;
  const monH = 590;

  g.fillStyle = PAL.darkPlate;
  g.fillRect(M, yMon, cardW, monH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yMon, cardW, monH);

  // Monitor Title with blinking recording light
  const recBlink = (t * 3) % 1 > 0.4;
  g.fillStyle = recBlink ? PAL.signalRed : '#555';
  g.beginPath();
  g.arc(M + 30, yMon + 36, 5, 0, Math.PI * 2);
  g.fill();

  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText('TELEMETRY: MEMORY CONSUMPTION & GC PAUSE SPIKES [LIVE]', M + 44, yMon + 40);

  // Big RAM Metric with continuous subtle telemetry jitter
  const pCount = snap(t, 2.5, 1.5);
  const jitter = t > 3.0 ? Math.round(Math.sin(t * 6.0) * 4) : 0;
  const curRam = Math.round(lerp(250, 1840, pCount)) + jitter;

  g.font = '900 84px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText(`${curRam}`, M + 24, yMon + 140);

  g.font = '700 28px "JetBrains Mono"';
  g.fillStyle = PAL.signalRed;
  g.fillText('MB RAM', M + 380, yMon + 140);

  g.font = '500 18px "Inter"';
  g.fillStyle = '#A0A4B8';
  g.fillText('Beban konstan memori fisik saat Discord standby di latar belakang game.', M + 24, yMon + 185);

  // CONTINUOUS LIVE SCROLLING GC PAUSE OSCILLOSCOPE
  const yGraph = yMon + 220;
  const gW = cardW - 48;
  const gH = 310;

  g.fillStyle = '#161822';
  g.fillRect(M + 24, yGraph, gW, gH);
  g.strokeStyle = '#2B2E3E';
  g.lineWidth = 1;
  g.strokeRect(M + 24, yGraph, gW, gH);

  // Horizontal threshold grid lines inside graph
  for (let l = 1; l <= 4; l++) {
    const gy = yGraph + (gH / 5) * l;
    g.strokeStyle = '#232634';
    g.beginPath();
    g.moveTo(M + 24, gy);
    g.lineTo(M + 24 + gW, gy);
    g.stroke();
  }

  // Draw continuous moving GC telemetry trace
  const scrollOffset = (t * 75); // moves left continuously
  g.save();
  g.beginPath();
  g.rect(M + 24, yGraph, gW, gH);
  g.clip();

  g.strokeStyle = PAL.signalRed;
  g.lineWidth = 3;
  g.beginPath();

  const numSamples = 120;
  for (let s = 0; s <= numSamples; s++) {
    const gx = M + 24 + (s / numSamples) * gW;
    const sampleT = (s * 0.08) - (t * 0.9); // animated sample position
    
    // Base low jitter + periodic spike every ~2.5s
    const period = (sampleT % 2.5 + 2.5) % 2.5;
    let spikeH = 20 + Math.sin(sampleT * 12.0) * 8;
    if (period < 0.25) {
      spikeH += Math.sin((period / 0.25) * Math.PI) * 195;
    }

    const gy = yGraph + gH - (clamp(spikeH, 10, 220) / 220) * gH;
    if (s === 0) g.moveTo(gx, gy); else g.lineTo(gx, gy);
  }
  g.stroke();

  // Active traveling laser scanning needle
  const needleX = M + 24 + ((t * 140) % gW);
  g.strokeStyle = 'rgba(237, 66, 69, 0.4)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(needleX, yGraph);
  g.lineTo(needleX, yGraph + gH);
  g.stroke();
  g.restore();

  // Active spike alert tag
  const isSpike = ((t * 0.9) % 2.5) < 0.35;
  g.font = '700 14px "JetBrains Mono"';
  g.fillStyle = isSpike ? PAL.signalRed : '#666';
  g.textAlign = 'right';
  g.fillText(isSpike ? '▲ V8 GC PAUSE SPIKE: 195ms [STUTTER]' : '• HEAP ALLOCATOR RUNNING', M + 24 + gW - 16, yGraph + 40);

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 1: ATURAN 01 / 04: PRESEDEN BACKEND (t = 15.0s – 31.0s)
// ─────────────────────────────────────────────────────────────
function drawScene1_PureZig(g, t) {
  const pEnter = snap(t, 15.2, 0.4);
  const pExit = snap(t, 31.0, 0.4);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'ATURAN 01 / 04', 'BELAJAR DARI SEJARAH: GO KE RUST 2020', t);

  const M = 64;

  // Giant Numeral "01"
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('01', M, 350);

  // Category Tag & Title
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('PRESEDEN ARSITEKTUR 2020', M + 310, 200);

  g.font = '900 48px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('GO KE RUST', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Read States: Latensi 2 detik jadi 0.5ms.', M + 310, 315);

  // Comparison Artifact Container
  const yCard = 410;
  const cardW = W - M * 2;
  const colW = (cardW - 24) / 2;
  const cardH = 680;

  // LEFT CARD: GO BACKEND
  g.fillStyle = PAL.paper;
  g.fillRect(M, yCard, colW, cardH);
  g.strokeStyle = PAL.border;
  g.lineWidth = 2;
  g.strokeRect(M, yCard, colW, cardH);

  // Go Header with red indicator
  g.fillStyle = '#E8E8E8';
  g.fillRect(M, yCard, colW, 44);
  g.font = '700 14px "JetBrains Mono"';
  g.fillStyle = PAL.ink;
  g.fillText('BACKEND: GO (SEBELUM 2020)', M + 16, yCard + 28);

  // Go details
  g.font = '800 28px "Archivo"';
  g.fillStyle = PAL.signalRed;
  g.fillText('2,000 ms', M + 20, yCard + 110);
  g.font = '600 14px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('P99 Latency Spikes (Tiap 2 Menit)', M + 20, yCard + 140);

  // Go Dynamic Spike Graph
  const gyGo = yCard + 170;
  const ghGo = 240;
  g.fillStyle = '#FAFAFA';
  g.fillRect(M + 16, gyGo, colW - 32, ghGo);
  g.strokeStyle = '#E0E0E0';
  g.strokeRect(M + 16, gyGo, colW - 32, ghGo);

  g.save();
  g.beginPath();
  g.rect(M + 16, gyGo, colW - 32, ghGo);
  g.clip();
  g.beginPath();
  g.strokeStyle = PAL.signalRed;
  g.lineWidth = 3;

  const nPoints = 50;
  for (let i = 0; i <= nPoints; i++) {
    const x = M + 16 + (i / nPoints) * (colW - 32);
    const waveT = (i * 0.15) - (t * 0.8);
    const p = (waveT % 2.0 + 2.0) % 2.0;
    let py = 15;
    if (p < 0.2) py += Math.sin((p / 0.2) * Math.PI) * 190;
    const y = gyGo + ghGo - (py / 220) * ghGo;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();

  // Root cause tags
  g.font = '700 13px "JetBrains Mono"';
  g.fillStyle = PAL.ink;
  g.fillText('PENYEBAB:', M + 20, yCard + 460);
  g.font = '500 14px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('• Go GC Stop-The-World pause', M + 20, yCard + 490);
  g.fillText('• Cache invalidation LRU cache', M + 20, yCard + 520);
  g.fillText('• Alokasi jutaan objek di heap', M + 20, yCard + 550);
  g.fillText('• Mutex lock contention', M + 20, yCard + 580);

  // RIGHT CARD: RUST BACKEND
  const xRust = M + colW + 24;
  g.fillStyle = PAL.paper;
  g.fillRect(xRust, yCard, colW, cardH);
  g.strokeStyle = PAL.signal;
  g.lineWidth = 2;
  g.strokeRect(xRust, yCard, colW, cardH);

  // Rust Header
  g.fillStyle = PAL.signal;
  g.fillRect(xRust, yCard, colW, 44);
  g.font = '700 14px "JetBrains Mono"';
  g.fillStyle = '#FFFFFF';
  g.fillText('BACKEND: RUST (SESUDAH 2020)', xRust + 16, yCard + 28);

  // Rust details
  g.font = '800 28px "Archivo"';
  g.fillStyle = PAL.signal;
  g.fillText('0.5 ms', xRust + 20, yCard + 110);
  g.font = '600 14px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('P99 Latency Rata Sempurna', xRust + 20, yCard + 140);

  // Rust Flat Graph with living scanner particle
  g.fillStyle = '#F4F5FF';
  g.fillRect(xRust + 16, gyGo, colW - 32, ghGo);
  g.strokeStyle = '#D0D5FF';
  g.strokeRect(xRust + 16, gyGo, colW - 32, ghGo);

  // Solid flatline
  g.beginPath();
  g.strokeStyle = PAL.signal;
  g.lineWidth = 3;
  g.moveTo(xRust + 16, gyGo + ghGo - 20);
  g.lineTo(xRust + colW - 16, gyGo + ghGo - 20);
  g.stroke();

  // Moving bright laser particle across the flatline
  const rustScanX = xRust + 16 + ((t * 180) % (colW - 32));
  g.fillStyle = PAL.signal;
  g.beginPath();
  g.arc(rustScanX, gyGo + ghGo - 20, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.arc(rustScanX, gyGo + ghGo - 20, 3, 0, Math.PI * 2);
  g.fill();

  // Rust key highlights
  g.font = '700 13px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('KEUNGGULAN:', xRust + 20, yCard + 460);
  g.font = '500 14px "Inter"';
  g.fillStyle = PAL.ink;
  g.fillText('• Nol Garbage Collector', xRust + 20, yCard + 490);
  g.fillText('• BTreeMap cache in-memory', xRust + 20, yCard + 520);
  g.fillText('• Alokasi deterministik statis', xRust + 20, yCard + 550);
  g.fillText('• Thread-safe memory ownership', xRust + 20, yCard + 580);

  // LOWER BANNER: THE PARALLEL TO CLIENT
  const yBanner = 1120;
  const bH = 430;

  g.fillStyle = PAL.darkPlate;
  g.fillRect(M, yBanner, cardW, bH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yBanner, cardW, bH);

  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// PELAJARAN 2020 DIAPLIKASIKAN KE DESKTOP CLIENT 2025', M + 24, yBanner + 40);

  g.font = '800 36px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText('"Jika Rust menyelamatkan backend kami,', M + 24, yBanner + 110);
  g.fillText('maka Rust akan merevolusi client kami."', M + 24, yBanner + 160);

  // Matrix bar with active live pulse
  const pBar = snap(t, 20.0, 1.2);
  g.fillStyle = '#222530';
  g.fillRect(M + 24, yBanner + 210, cardW - 48, 160);
  g.strokeStyle = PAL.signal;
  g.lineWidth = 1;
  g.strokeRect(M + 24, yBanner + 210, cardW - 48, 160);

  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('DISCORD READ STATES RESULT:', M + 44, yBanner + 260);

  g.font = '900 48px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText('-99.97% LATENCY SPIKES', M + 44, yBanner + 330);

  // Ticker indicator in banner
  const bannerTick = ((t * 90) % (cardW - 48));
  g.fillStyle = 'rgba(88, 101, 242, 0.4)';
  g.fillRect(M + 24 + bannerTick, yBanner + 365, 40, 3);

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 2: ATURAN 02 / 04: HANCURKAN LAPISAN WEB (t = 31.0s – 45.0s)
// FIXED: Guillotine cleanly drops, severed bloat COMPLETELY drops off-screen
// and fades away by t=33.5s! Zero hanging boxes! Live memory purge meter.
// ─────────────────────────────────────────────────────────────
function drawScene2_NativeC(g, t) {
  const pEnter = snap(t, 31.2, 0.4);
  const pExit = snap(t, 45.0, 0.4);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'ATURAN 02 / 04', 'EKSEKUSI RUNTIME: PISAU GUILLOTINE MEMOTONG WEB', t);

  const M = 64;

  // Giant Numeral "02"
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('02', M, 350);

  // Category Tag & Title
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('DEKONSENTRASI DESKTOP', M + 310, 200);

  g.font = '900 48px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('HANCURKAN WEB', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Tanpa Chromium bundle 200 MB.', M + 310, 315);

  const cardW = W - M * 2;
  const yCut = 410;
  const cutH = 620;

  // Guillotine cut timing
  const tCut = 32.2;
  const isCut = t >= tCut;

  // LOWER HALF (NATIVE FOUNDATION - RETAINED & EXPANDS)
  // After bloat is severed, native foundation smoothly expands upward to claim card space!
  const expandProgress = snap(t, 33.0, 0.6); // 0.0 to 1.0
  const nativeY = lerp(yCut + 250, yCut, expandProgress);
  const nativeH = lerp(cutH - 250, cutH, expandProgress);

  g.fillStyle = PAL.paper;
  g.fillRect(M, nativeY, cardW, nativeH);
  g.strokeStyle = PAL.signal;
  g.lineWidth = 2;
  g.strokeRect(M, nativeY, cardW, nativeH);

  // Native Header
  g.fillStyle = PAL.signal;
  g.fillRect(M, nativeY, cardW, 44);
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = '#FFFFFF';
  g.textAlign = 'left';
  g.fillText('// PONDASI NATIF BARU: RUST RUNTIME CORE [AKTIF]', M + 20, nativeY + 28);

  g.font = '900 38px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('BARE-METAL BINARY (28 MB)', M + 24, nativeY + 95);

  const nativeItems = [
    { title: 'Direct OS Windowing API', desc: 'Akses Win32 / Cocoa / Wayland tanpa overhead browser' },
    { title: 'GPU-Accelerated Direct Composition', desc: 'Hardware pipeline 120 FPS tanpa software blit' },
    { title: 'Native WebRTC Audio & Video Media Engine', desc: 'Latency 3.2ms di ring-buffer kernel socket' },
    { title: 'Zero-Heap Continuous Memory Arena', desc: 'Nol alokasi sampah heap dan bebas jitter GC' }
  ];

  nativeItems.forEach((item, idx) => {
    const yItem = nativeY + 140 + idx * 75;
    g.font = '800 18px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText(`✔ ${item.title}`, M + 24, yItem);

    g.font = '500 15px "Inter"';
    g.fillStyle = PAL.muted;
    g.fillText(item.desc, M + 44, yItem + 26);
  });

  // Dynamic perimeter scan border around native container
  const borderScan = (t * 400) % ((cardW + nativeH) * 2);
  g.strokeStyle = 'rgba(88, 101, 242, 0.4)';
  g.lineWidth = 3;
  g.strokeRect(M, nativeY, cardW, nativeH);

  // TOP HALF (CHROMIUM BLOAT - SLICES OFF, DROPS DOWN AND FULLY DISAPPEARS!)
  if (t < 34.0) {
    const cutSlide = seg(t, tCut, tCut + 1.2); // 0 to 1 over 1.2s
    if (cutSlide > 0) {
      g.save();
      // Slide completely off-screen (from 0 to 1200px) and drop downward
      const dx = cutSlide * 1300;
      const dy = cutSlide * cutSlide * 350; // gravity drop
      const rot = cutSlide * 0.08; // slight 4.5 degree tilt
      const alphaBloat = clamp(1.0 - cutSlide * 1.3); // completely fades out by cutSlide ~ 0.77 (t=33.1s)

      g.translate(dx, dy);
      g.rotate(rot);
      g.globalAlpha = alphaBloat;

      g.fillStyle = '#FFEBEB';
      g.fillRect(M, yCut, cardW, 240);
      g.strokeStyle = PAL.signalRed;
      g.lineWidth = 2;
      g.strokeRect(M, yCut, cardW, 240);

      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signalRed;
      g.fillText('// DIPOTONG GUILLOTINE: CHROMIUM & NODE.JS', M + 24, yCut + 40);

      g.font = '900 34px "Archivo"';
      g.fillStyle = PAL.signalRed;
      g.fillText('200 MB CHROMIUM RUNTIME [SEVERED]', M + 24, yCut + 95);

      g.font = '500 18px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText('• Chromium Web Engine (-180 MB)', M + 24, yCut + 145);
      g.fillText('• Node.js Backend Host (-120 MB)', M + 24, yCut + 180);
      g.fillText('• Redundant IPC Serialization (-40 MB)', M + 24, yCut + 215);

      g.restore();
    } else {
      // Before cut: pristine upper block
      g.fillStyle = '#FFF1F0';
      g.fillRect(M, yCut, cardW, 240);
      g.strokeStyle = PAL.signalRed;
      g.lineWidth = 2;
      g.strokeRect(M, yCut, cardW, 240);

      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signalRed;
      g.fillText('// TERANCAM DIPOTONG: CHROMIUM RUNTIME', M + 24, yCut + 40);

      g.font = '900 34px "Archivo"';
      g.fillStyle = PAL.signalRed;
      g.fillText('200 MB CHROMIUM BUNDLE', M + 24, yCut + 95);

      g.font = '500 18px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText('Menjalankan engine web lengkap hanya untuk chat.', M + 24, yCut + 155);
    }
  }

  // GUILLOTINE BLADE ANIMATION (Slices down vertically on beat at t = 32.2)
  if (t >= 31.9 && t <= 32.8) {
    const bladeProgress = seg(t, 31.9, 32.2);
    const bladeY = lerp(yCut - 60, yCut + 250, bladeProgress);

    g.save();
    // Bright glowing blade edge
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(M - 40, bladeY);
    g.lineTo(W - M + 40, bladeY);
    g.stroke();

    g.strokeStyle = PAL.signalRed;
    g.lineWidth = 3;
    g.stroke();

    // Laser flash on strike
    if (t >= 32.18 && t <= 32.35) {
      g.fillStyle = 'rgba(255, 255, 255, 0.45)';
      g.fillRect(0, 0, W, H);
    }
    g.restore();
  }

  // LOWER CONTAINER: LIVE MEMORY DEALLOCATION MONITOR (33.0s – 45.0s)
  const yZero = 1060;
  const zeroH = 490;

  g.fillStyle = PAL.darkPlate;
  g.fillRect(M, yZero, cardW, zeroH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yZero, cardW, zeroH);

  // Monitor Header with animated progress
  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// MONITOR PURGE MEMORI CHROMIUM [AKTIF]', M + 24, yZero + 40);

  // DYNAMIC RECLAIMING RAM COUNTER (Ticks down from 1240 MB to 85 MB until end of scene!)
  const pPurge = clamp(seg(t, 32.5, 44.5)); // drains continuously over 12 seconds
  const purgeRam = Math.round(lerp(1240, 85, E(pPurge)));

  g.font = '900 90px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText(`${purgeRam}`, M + 24, yZero + 150);

  g.font = '700 24px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('MB RAM TERSISA', M + 340, yZero + 145);

  // Live Deallocation Progress Bar
  const pBarW = cardW - 48;
  g.fillStyle = '#1D1F2D';
  g.fillRect(M + 24, yZero + 180, pBarW, 16);
  g.fillStyle = '#00D084';
  g.fillRect(M + 24, yZero + 180, pBarW * pPurge, 16);

  g.font = '600 14px "JetBrains Mono"';
  g.fillStyle = '#00D084';
  g.textAlign = 'right';
  g.fillText(`${Math.round(pPurge * 100)}% MEMORI DIBEBASKAN`, M + 24 + pBarW, yZero + 218);
  g.textAlign = 'left';

  // Live memory address purge ticker
  const hexAddr = (Math.floor(t * 120) % 65535).toString(16).toUpperCase().padStart(4, '0');
  g.font = '600 13px "JetBrains Mono"';
  g.fillStyle = '#666';
  g.fillText(`PURGING CHUNK: 0x7FFF_${hexAddr}`, M + 24, yZero + 218);

  // Benchmark specs with sequential highlighting and continuous scanner
  const specs = [
    { k: 'INSTALLER SIZE', v1: '185 MB', v2: '28 MB', gain: '-85%', tActive: 34.5 },
    { k: 'STARTUP TIME', v1: '3,800 ms', v2: '240 ms', gain: '-93%', tActive: 37.0 },
    { k: 'MEMORY IDLE', v1: '1,240 MB', v2: '85 MB', gain: '-93%', tActive: 39.5 }
  ];

  specs.forEach((s, idx) => {
    const yRow = yZero + 265 + idx * 68;
    const isRowActive = t >= s.tActive;

    g.save();
    if (isRowActive) {
      g.fillStyle = 'rgba(88, 101, 242, 0.12)';
      g.fillRect(M + 20, yRow - 24, cardW - 40, 48);
      g.strokeStyle = PAL.signal;
      g.lineWidth = 1;
      g.strokeRect(M + 20, yRow - 24, cardW - 40, 48);
    }

    g.font = '700 15px "JetBrains Mono"';
    g.fillStyle = isRowActive ? '#FFFFFF' : '#808080';
    g.fillText(s.k, M + 36, yRow + 6);

    g.font = '600 16px "JetBrains Mono"';
    g.fillStyle = PAL.signalRed;
    g.fillText(s.v1, M + 380, yRow + 6);

    g.font = '700 18px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.fillText(s.v2, M + 540, yRow + 6);

    g.font = '800 16px "JetBrains Mono"';
    g.fillStyle = '#00D084';
    g.textAlign = 'right';
    g.fillText(s.gain, W - M - 36, yRow + 6);
    g.textAlign = 'left';
    g.restore();
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 3: ATURAN 03 / 04: BARE-METAL ENGINE (t = 45.0s – 61.0s)
// ─────────────────────────────────────────────────────────────
function drawScene3_Typography(g, t) {
  const pEnter = snap(t, 45.2, 0.4);
  const pExit = snap(t, 61.0, 0.4);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'ATURAN 03 / 04', 'MESIN AUDIO WEBRTC & GATEWAY BARE-METAL', t);

  const M = 64;

  // Giant Numeral "03"
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('03', M, 350);

  // Category Tag & Title
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('PIPELINE SUARA & DATA', M + 310, 200);

  g.font = '900 48px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('MESIN BARE-METAL', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('WebRTC Krisp & Chat Gateway murni Rust.', M + 310, 315);

  const cardW = W - M * 2;
  const yEngine = 410;
  const engH = 600;

  // Dark Obsidian Plate (Swiss off-grid exception for high-tech core)
  g.fillStyle = PAL.darkPlate;
  g.fillRect(M, yEngine, cardW, engH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yEngine, cardW, engH);

  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// ARSITEKTUR MEMORI: WEBRTC MEDIA & ZERO-COPY GATEWAY', M + 24, yEngine + 40);

  // Audio Pipeline Diagram Blocks with active travelling energy packets
  const blocks = [
    { name: '1. MICROPHONE INPUT', desc: '48kHz 24-bit PCM capture', tag: 'COREAUDIO / WASAPI' },
    { name: '2. KRISP NOISE DSP', desc: 'Rust deep neural noise cancellation', tag: 'ZERO HEAP JITTER' },
    { name: '3. OPUS ENCODER', desc: 'Variable bitrate real-time compression', tag: 'DIRECT MEMORY SLICE' },
    { name: '4. UDP WEBRTC EMITTER', desc: 'Direct ring-buffer kernel socket pass', tag: 'LATENCY < 3.2 MS' }
  ];

  const packetStep = (t * 2.5) % 4; // active block index (0 to 3)

  blocks.forEach((b, idx) => {
    const yB = yEngine + 75 + idx * 85;
    const isBlockActive = Math.floor(packetStep) === idx;

    g.save();
    g.fillStyle = isBlockActive ? '#26293A' : '#1D1F2A';
    g.fillRect(M + 24, yB, cardW - 48, 70);
    g.strokeStyle = isBlockActive ? PAL.signal : '#2B2E3E';
    g.lineWidth = isBlockActive ? 2 : 1;
    g.strokeRect(M + 24, yB, cardW - 48, 70);

    // Indicator pill
    g.fillStyle = isBlockActive ? '#FFFFFF' : PAL.signal;
    g.fillRect(M + 24, yB, 6, 70);

    g.font = '800 18px "Archivo"';
    g.fillStyle = isBlockActive ? '#FFFFFF' : '#E0E0E0';
    g.fillText(b.name, M + 44, yB + 28);

    g.font = '500 14px "Inter"';
    g.fillStyle = '#9FA3B2';
    g.fillText(b.desc, M + 44, yB + 54);

    g.font = '700 13px "JetBrains Mono"';
    g.fillStyle = isBlockActive ? '#00D084' : PAL.signal;
    g.textAlign = 'right';
    g.fillText(b.tag, M + cardW - 44, yB + 40);
    g.textAlign = 'left';
    g.restore();
  });

  // Dual-Channel Animated Audio Waveform Box
  const yWave = yEngine + 430;
  const waveW = cardW - 48;
  const waveH = 140;

  g.fillStyle = '#161822';
  g.fillRect(M + 24, yWave, waveW, waveH);
  g.strokeStyle = '#2B2E3E';
  g.lineWidth = 1;
  g.strokeRect(M + 24, yWave, waveW, waveH);

  g.font = '700 13px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('REALTIME AUDIO BUFFER WAVEFORM (48 KHZ DUAL-CHANNEL)', M + 36, yWave + 26);

  // Channel 1: Blurple Sine
  g.beginPath();
  g.strokeStyle = PAL.signal;
  g.lineWidth = 2;
  const waveRes = 100;
  for (let w = 0; w <= waveRes; w++) {
    const wx = M + 36 + (w / waveRes) * (waveW - 24);
    const wy = yWave + 85 + Math.sin(w * 0.28 + t * 9.0) * 28 * Math.sin(w * 0.05);
    if (w === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
  }
  g.stroke();

  // Channel 2: Subtle white harmonic
  g.beginPath();
  g.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  g.lineWidth = 1;
  for (let w = 0; w <= waveRes; w++) {
    const wx = M + 36 + (w / waveRes) * (waveW - 24);
    const wy = yWave + 85 + Math.cos(w * 0.35 + t * 11.0) * 16 * Math.sin(w * 0.08);
    if (w === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
  }
  g.stroke();

  // LOWER CARD: CHAT GATEWAY RING-BUFFER
  const yRing = 1040;
  const ringH = 510;

  g.fillStyle = PAL.paper;
  g.fillRect(M, yRing, cardW, ringH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yRing, cardW, ringH);

  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// GATEWAY CHAT: ZERO-COPY BYTESMUT PARSER [STREAMING]', M + 24, yRing + 40);

  // Live streaming message counter
  const msgCount = 100000 + Math.floor((t * 350) % 4500);
  g.font = '900 40px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText(`${msgCount.toLocaleString()} PESAN / DETIK`, M + 24, yRing + 105);

  g.font = '500 18px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Dalam server jutaan member, gateway Discord memproses', M + 24, yRing + 145);
  g.fillText('pesan chat langsung di contiguous memory tanpa alokasi heap baru.', M + 24, yRing + 175);

  // Memory ring comparison
  const rows = [
    { label: 'JSON Parsing', electron: 'V8 String Heap (GC thrashing)', rust: 'Serde-json zero-copy slices' },
    { label: 'Voice Packet Drop', electron: 'Stutter saat GC berjalan', rust: '0.00% packet drop loss' },
    { label: 'Input Ke Mic Latency', electron: '28 ms rata-rata', rust: '3.2 ms bare-metal buffer' }
  ];

  rows.forEach((r, idx) => {
    const yR = yRing + 230 + idx * 85;
    g.fillStyle = idx % 2 === 0 ? '#F9F9F8' : '#FFFFFF';
    g.fillRect(M + 24, yR, cardW - 48, 70);
    g.strokeStyle = PAL.border;
    g.strokeRect(M + 24, yR, cardW - 48, 70);

    g.font = '700 16px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText(r.label, M + 36, yR + 28);

    g.font = '600 14px "JetBrains Mono"';
    g.fillStyle = PAL.signalRed;
    g.fillText(`Electron: ${r.electron}`, M + 36, yR + 52);

    g.fillStyle = PAL.signal;
    g.textAlign = 'right';
    g.fillText(`Rust: ${r.rust}`, M + cardW - 36, yR + 52);
    g.textAlign = 'left';
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 4: ATURAN 04 / 04: EFISIENSI EKSTREM (t = 61.0s – 75.0s)
// ─────────────────────────────────────────────────────────────
function drawScene4_GPU120(g, t) {
  const pEnter = snap(t, 61.2, 0.4);
  const pExit = snap(t, 75.0, 0.4);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'ATURAN 04 / 04', 'TOLOK UKUR PERANGKAT: MEMORI 1GB TURUN JADI 85MB', t);

  const M = 64;

  // Giant Numeral "04"
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('04', M, 350);

  // Category Tag & Title
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('EFISIENSI HARDWARE', M + 310, 200);

  g.font = '900 48px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('85 MB RAM', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Nol lonjakan garbage collector.', M + 310, 315);

  const cardW = W - M * 2;
  const yHero = 410;
  const heroH = 460;

  // Hero Typographic Memory Comparison
  g.fillStyle = PAL.paper;
  g.fillRect(M, yHero, cardW, heroH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yHero, cardW, heroH);

  // Before Strike-through
  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.fillText('SEBELUM (ELECTRON CLIENT):', M + 36, yHero + 50);

  g.font = '900 70px "Archivo"';
  g.fillStyle = PAL.signalRed;
  g.fillText('1,240 MB', M + 36, yHero + 130);

  // Red Strike-Through Bar on beat
  if (t > 62.0) {
    g.strokeStyle = PAL.signalRed;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(M + 36, yHero + 105);
    g.lineTo(M + 390, yHero + 105);
    g.stroke();
  }

  // After Giant Highlight with subtle aura pulse
  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('SESUDAH (RUST NATIVE CLIENT):', M + 36, yHero + 220);

  g.font = '900 120px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('85 MB', M + 36, yHero + 340);

  // Huge Badge
  g.fillStyle = PAL.signal;
  g.fillRect(M + 490, yHero + 250, 220, 80);
  g.font = '900 36px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText('-93.1%', M + 525, yHero + 305);

  g.font = '600 20px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Pengurangan 1.15 GB memori per sesi aktif.', M + 36, yHero + 410);

  // LOWER DETAILED BENCHMARK MATRIX WITH CONTINUOUS LASER SCANNER
  const yBench = 900;
  const bH = 650;

  g.fillStyle = PAL.darkPlate;
  g.fillRect(M, yBench, cardW, bH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yBench, cardW, bH);

  g.font = '700 15px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// HASIL TOLOK UKUR RESMI (BENCHMARK TELEMETRY)', M + 24, yBench + 40);

  const metrics = [
    { name: 'MEMORI IDLE', before: '1,240 MB', after: '85 MB', delta: '-93%' },
    { name: 'GC STUTTER IN-GAME', before: '195 MS', after: '0.00 MS', delta: 'ELIMINATED' },
    { name: 'KONSUMSI BATERAI LAPTOP', before: '14.2 W', after: '3.1 W', delta: '-78%' },
    { name: 'IN-GAME OVERLAY FPS', before: '60 FPS (DROPS)', after: '120 FPS FLUID', delta: '+100%' },
    { name: 'WAKTU BUKA PERTAMA (COLD BOOT)', before: '4.2 DETIK', after: '0.24 DETIK', delta: '17x FASTER' }
  ];

  // Moving scanner beam across benchmark items
  const scanIndex = Math.floor((t * 1.5) % metrics.length);

  metrics.forEach((mItem, idx) => {
    const yRow = yBench + 80 + idx * 105;
    const isScan = scanIndex === idx;

    g.save();
    g.fillStyle = isScan ? '#232636' : '#1A1C26';
    g.fillRect(M + 24, yRow, cardW - 48, 88);
    g.strokeStyle = isScan ? PAL.signal : '#2D3040';
    g.lineWidth = isScan ? 2 : 1;
    g.strokeRect(M + 24, yRow, cardW - 48, 88);

    g.font = '700 16px "JetBrains Mono"';
    g.fillStyle = isScan ? '#FFFFFF' : '#A0A4B8';
    g.fillText(mItem.name, M + 40, yRow + 32);

    g.font = '800 24px "Archivo"';
    g.fillStyle = PAL.signalRed;
    g.fillText(mItem.before, M + 40, yRow + 68);

    g.font = '800 24px "Archivo"';
    g.fillStyle = PAL.signal;
    g.fillText(`→  ${mItem.after}`, M + 260, yRow + 68);

    g.font = '900 20px "JetBrains Mono"';
    g.fillStyle = '#00D084';
    g.textAlign = 'right';
    g.fillText(mItem.delta, M + cardW - 40, yRow + 52);
    g.textAlign = 'left';
    g.restore();
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 5: KESIMPULAN & REVOLUSI PERFORMA (t = 75.0s – 86.0s)
// ─────────────────────────────────────────────────────────────
function drawScene5_Outro(g, t) {
  const pEnter = snap(t, 75.2, 0.4);
  const pExit = snap(t, 85.5, 0.5);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  drawHeader(g, 'KESIMPULAN', 'REVOLUSI PERFORMA: DISCORD × RUST', t);

  const M = 64;

  // Giant "//" Mark
  g.font = '900 210px "Archivo"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText('//', M, 350);

  // Category Tag & Title
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('STANDAR BARU DESKTOP', M + 310, 200);

  g.font = '900 48px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('ERA BARU DIMULAI', M + 310, 265);

  g.font = '600 24px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Revolusi komputasi desktop modern.', M + 310, 315);

  const cardW = W - M * 2;
  const yHero = 420;
  const heroH = 1120;

  // Giant Heroic Manifestation Slate
  g.fillStyle = PAL.paper;
  g.fillRect(M, yHero, cardW, heroH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 3;
  g.strokeRect(M, yHero, cardW, heroH);

  // Top Signal Blurple Bar with live pulsing light
  g.fillStyle = PAL.signal;
  g.fillRect(M, yHero, cardW, 28);

  const bannerScan = (t * 220) % cardW;
  g.fillStyle = '#FFFFFF';
  g.fillRect(M + bannerScan, yHero, 60, 28);

  // Big Manifesto Typography
  g.font = '900 52px "Archivo"';
  g.fillStyle = PAL.ink;
  g.fillText('ERA APLIKASI WEB', M + 40, yHero + 120);
  g.fillText('LAMBAT TELAH USAI.', M + 40, yHero + 185);

  g.font = '500 22px "Inter"';
  g.fillStyle = PAL.muted;
  g.fillText('Pengguna tidak lagi dipaksa mengorbankan memori RAM dan', M + 40, yHero + 245);
  g.fillText('performa game demi sebuah antarmuka obrolan suara.', M + 40, yHero + 280);

  // Central Hero Badge: DISCORD × RUST with active animated glow
  const yBadge = yHero + 340;
  const bW = cardW - 80;
  const bH = 340;

  g.fillStyle = PAL.darkPlate;
  g.fillRect(M + 40, yBadge, bW, bH);
  g.strokeStyle = PAL.signal;
  g.lineWidth = 3;
  g.strokeRect(M + 40, yBadge, bW, bH);

  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('OFFICIAL ARCHITECTURE STATEMENT // 2025-2026', M + 64, yBadge + 55);

  g.font = '900 68px "Archivo"';
  g.fillStyle = '#FFFFFF';
  g.fillText('DISCORD', M + 64, yBadge + 145);

  g.fillStyle = PAL.signal;
  g.fillText('× RUST', M + 430, yBadge + 145);

  g.font = '600 22px "Inter"';
  g.fillStyle = '#A0A4B8';
  g.fillText('Zero-Cost Abstractions • Fearless Concurrency • 85 MB RAM', M + 64, yBadge + 215);

  // 3 Pillar badges below with live breathing status dots
  const pillars = [
    { title: '85 MB RAM', desc: 'Turun 93% dari 1.2 GB' },
    { title: '0 MS GC PAUSE', desc: 'Tanpa frame drop di game' },
    { title: 'WEBRTC NATIF', desc: 'Audio 3ms bare-metal' }
  ];

  const dotPulse = 0.5 + 0.5 * Math.sin(t * 10.0);

  pillars.forEach((p, idx) => {
    const px = M + 64 + idx * ((bW - 48) / 3);
    const pw = (bW - 80) / 3;
    g.fillStyle = '#1D1F2D';
    g.fillRect(px, yBadge + 250, pw, 65);
    g.strokeStyle = '#32364A';
    g.strokeRect(px, yBadge + 250, pw, 65);

    // Live green status dot
    g.fillStyle = `rgba(0, 208, 132, ${0.4 + 0.6 * dotPulse})`;
    g.beginPath();
    g.arc(px + 18, yBadge + 274, 4, 0, Math.PI * 2);
    g.fill();

    g.font = '800 16px "Archivo"';
    g.fillStyle = '#FFFFFF';
    g.fillText(p.title, px + 30, yBadge + 278);

    g.font = '500 12px "Inter"';
    g.fillStyle = PAL.signal;
    g.fillText(p.desc, px + 30, yBadge + 300);
  });

  // Call to Action / Concluding Matrix with active live scanner
  const yBottom = yHero + 730;
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.fillText('// MATRIKS PERFORMA AKHIR [VERIFIKASI RUST]', M + 40, yBottom);

  const finalMatrix = [
    { feat: 'Client Core', el: 'Chromium + Node.js (180 MB)', rs: 'Rust Native Binary (28 MB)' },
    { feat: 'Memory Heap', el: 'V8 Garbage Collected Heap', rs: 'Contiguous Memory Arena (Zero GC)' },
    { feat: 'Gaming Overlay', el: 'High CPU Overhead / Stutter', rs: '120 FPS Direct Composition' }
  ];

  const activeMatIdx = Math.floor((t * 2.0) % finalMatrix.length);

  finalMatrix.forEach((item, idx) => {
    const yM = yBottom + 30 + idx * 75;
    const isMatScan = activeMatIdx === idx;

    g.fillStyle = isMatScan ? '#F0F2FF' : (idx % 2 === 0 ? '#F9F9F8' : '#FFFFFF');
    g.fillRect(M + 40, yM, cardW - 80, 62);
    g.strokeStyle = isMatScan ? PAL.signal : PAL.border;
    g.lineWidth = isMatScan ? 2 : 1;
    g.strokeRect(M + 40, yM, cardW - 80, 62);

    g.font = '700 16px "Archivo"';
    g.fillStyle = PAL.ink;
    g.fillText(item.feat, M + 55, yM + 26);

    g.font = '500 14px "Inter"';
    g.fillStyle = PAL.signalRed;
    g.fillText(item.el, M + 55, yM + 48);

    g.font = '700 14px "JetBrains Mono"';
    g.fillStyle = PAL.signal;
    g.textAlign = 'right';
    g.fillText(item.rs, M + cardW - 55, yM + 38);
    g.textAlign = 'left';
  });

  // Animated rotating Swiss cross stamp at bottom
  const rotAngle = t * 1.5;
  g.save();
  g.translate(M + 55, yHero + 1065);
  g.rotate(rotAngle);
  g.fillStyle = PAL.signal;
  g.fillRect(-10, -3, 20, 6);
  g.fillRect(-3, -10, 6, 20);
  g.restore();

  g.font = '700 14px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.fillText('PRODUKSI RESMI: SWISS MOTION GRAPHICS STUDIO // 2026', M + 80, yHero + 1070);

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// MASTER RENDER DISPATCHER
// ─────────────────────────────────────────────────────────────
export function renderFilm(g, t) {
  // Clear architectural paper background
  g.fillStyle = PAL.page;
  g.fillRect(0, 0, W, H);

  // Background 8-Column Grid with kinetic scan hairline
  drawPageGrid(g, 0.45, t);

  // Active scene selection
  if (t < 15.0) {
    drawScene0_Hook(g, t);
  } else if (t < 31.0) {
    drawScene1_PureZig(g, t);
  } else if (t < 45.0) {
    drawScene2_NativeC(g, t);
  } else if (t < 61.0) {
    drawScene3_Typography(g, t);
  } else if (t < 75.0) {
    drawScene4_GPU120(g, t);
  } else {
    drawScene5_Outro(g, t);
  }

  // Universal Subtitles & Persistent Footer
  drawSwissSubtitles(g, t);
  drawFooter(g, t);
}
