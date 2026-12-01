// film.js — Swiss Motion Graphics Director for Hermes Agent (Vertical 1080×1920)
// Numbering: 01, 02, 03, 04 (Strictly without the word "aturan")
// Timing: 88.0s (44 bars @ 120 BPM) synced to cues.json & out/mix.wav

import { clamp, lerp, seg, E, snap, lin, steps, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 88.0;
export const W = 1080, H = 1920;

export const PAL = {
  page: '#F4F3EF',      // warm archival paper
  paper: '#FFFFFF',     // crisp white cards
  ink: '#111111',       // jet black ink
  signal: '#FF4500',    // Swiss Vermilion (single saturated signal color)
  darkPlate: '#121318', // deep architectural charcoal
  line: '#DDDCD4',      // subtle grid hairlines
  muted: '#6F6D67',     // muted slate typography
  border: '#C8C6BE'
};

// 8-column Swiss grid metrics (M=64, colW=98, gut=24 -> col(0)..col(7))
const M = 64;
const COL_W = 98;
const GUT = 24;
const colX = (c) => M + c * (COL_W + GUT);
const spanW = (cols) => cols * COL_W + (cols - 1) * GUT;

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
// DRAWING HELPERS (Wipes, Clip Reveals, Knife Cuts, Wrapped Text)
// ─────────────────────────────────────────────────────────────
function clipRevealText(g, text, x, y, progress, font, color, align = 'left', maxWidth = null) {
  if (progress <= 0) return;
  g.save();
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  const metrics = g.measureText(text);
  const w = maxWidth || (metrics.width + 40);
  const boxH = 260;

  const rx = align === 'right' ? x - w : (align === 'center' ? x - w / 2 : x - 8);
  g.beginPath();
  g.rect(rx, y - boxH * 0.85, w + 16, boxH);
  g.clip();

  const yOffset = (1 - progress) * 70;
  g.fillText(text, x, y + yOffset);
  g.restore();
}

function drawWrappedLines(g, text, x, y, maxW, lineH, font, color, progress = 1.0) {
  g.save();
  g.font = font;
  g.fillStyle = color;
  g.textAlign = 'left';

  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const test = cur ? cur + ' ' + words[i] : words[i];
    if (g.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = words[i];
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  lines.forEach((ln, idx) => {
    const lineProg = clamp((progress * lines.length) - idx);
    clipRevealText(g, ln, x, y + idx * lineH, E(lineProg), font, color, 'left', maxW + 20);
  });
  g.restore();
}

// ─────────────────────────────────────────────────────────────
// GRID, HEADER, FOOTER & INTEGRATED SWISS SUBTITLES
// ─────────────────────────────────────────────────────────────
function drawPageGrid(g, t) {
  g.save();
  g.strokeStyle = PAL.line;
  g.lineWidth = 1;

  for (let c = 0; c <= 8; c++) {
    const x = Math.round(M + c * (COL_W + GUT));
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }

  for (let y = 140; y <= 1820; y += 48) {
    g.beginPath();
    g.moveTo(M, y);
    g.lineTo(W - M, y);
    g.stroke();
  }

  // Continuous Swiss scan-hairline & left-margin coordinate cursor
  const scanY = 140 + ((t * 95) % 1680);
  g.strokeStyle = 'rgba(255, 69, 0, 0.34)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(M, scanY);
  g.lineTo(W - M, scanY);
  g.stroke();

  g.fillStyle = PAL.signal;
  g.fillRect(M - 18, scanY - 6, 12, 12);

  g.restore();
}

function drawHeader(g, indexTag, titleTag, t) {
  const yTop = 88;
  g.save();

  g.font = '700 18px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText(indexTag, M, yTop);

  // Live bar & beat counter beside tag
  const barNum = Math.floor(t / BAR) + 1;
  const beatNum = Math.floor((t % BAR) / BEAT) + 1;
  g.font = '600 14px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.fillText(`BAR ${String(barNum).padStart(2, '0')} · B${beatNum}`, M + 245, yTop);

  g.font = '600 17px "Inter"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'right';
  g.fillText(titleTag, W - M, yTop);

  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(M, yTop + 20);
  g.lineTo(W - M, yTop + 20);
  g.stroke();

  // Continuous 120 BPM sweeping fill bar + 8-column eighth-note step block
  const barProgress = (t % BAR) / BAR;
  const barW = W - M * 2;
  g.fillStyle = '#E3E1D8';
  g.fillRect(M, yTop + 24, barW, 8);
  g.fillStyle = PAL.signal;
  g.fillRect(M, yTop + 24, barW * barProgress, 8);

  // Column stepper block (moves smoothly across 8 columns every bar)
  const stepCol = Math.floor((t % BAR) / E8); // 0..7
  g.fillStyle = PAL.ink;
  g.fillRect(colX(stepCol), yTop + 24, COL_W, 8);

  g.restore();
}

function drawFooter(g, t) {
  const yBot = 1862;
  g.save();

  g.strokeStyle = PAL.line;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(M, yBot - 24);
  g.lineTo(W - M, yBot - 24);
  g.stroke();

  const beatPulse = 0.5 + 0.5 * Math.sin((t / BEAT) * Math.PI * 2);
  g.fillStyle = `rgba(255, 69, 0, ${0.4 + 0.6 * beatPulse})`;
  g.beginPath();
  g.arc(M + 7, yBot - 6, 4.5, 0, Math.PI * 2);
  g.fill();

  g.font = '600 14px "JetBrains Mono"';
  g.fillStyle = PAL.muted;
  g.textAlign = 'left';
  g.fillText('NOUS RESEARCH // HERMES AGENT // 120 BPM', M + 22, yBot);

  const secs = Math.floor(t);
  const frames = Math.floor((t % 1) * 24);
  const tc = `00:01:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  const mm = Math.floor(secs / 60).toString().padStart(2, '0');
  const ss = (secs % 60).toString().padStart(2, '0');
  g.textAlign = 'right';
  g.fillText(`00:${mm}:${ss}:${frames.toString().padStart(2, '0')}`, W - M, yBot);

  g.restore();
}

function drawSwissSubtitles(g, t) {
  if (!CUES || CUES.length === 0) return;
  const current = CUES.find(c => t >= c.t0 - 0.1 && t <= c.t1 + 0.45);
  if (!current) return;

  const yBox = 1585;
  const boxH = 220;
  const pEnter = snap(t, current.t0, 0.2);
  const pExit = snap(t, current.t1 + 0.45, 0.2);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g.save();
  g.globalAlpha = alpha;

  // Crisp Swiss paper subtitle frame strictly inside lower margin
  g.fillStyle = PAL.paper;
  g.fillRect(M, yBox, W - M * 2, boxH);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(M, yBox, W - M * 2, boxH);

  // Signal left rule
  g.fillStyle = PAL.signal;
  g.fillRect(M, yBox, 8, boxH);

  // Lead tag (numbered 00, 01 / 04, ..., never "aturan")
  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = PAL.signal;
  g.textAlign = 'left';
  g.fillText(current.lead, M + 28, yBox + 38);

  // Word-by-word clip reveal progress
  const speechDur = Math.max(1.5, current.t1 - current.t0);
  const wordProg = clamp((t - current.t0) / (speechDur * 0.92));
  const fullSpeechProg = clamp((t - current.t0) / speechDur);

  // Linear speech playhead strip along bottom inside edge of subtitle frame
  g.fillStyle = '#E8E6DE';
  g.fillRect(M + 8, yBox + boxH - 6, W - M * 2 - 10, 4);
  g.fillStyle = PAL.signal;
  g.fillRect(M + 8, yBox + boxH - 6, (W - M * 2 - 10) * fullSpeechProg, 4);

  const words = current.sub.split(' ');
  const visibleCount = Math.max(1, Math.ceil(words.length * wordProg));
  const maxW = (W - M * 2) - 56;

  g.font = '700 26px "Inter"';
  const lines = [];
  let curLine = '';
  for (let i = 0; i < words.length; i++) {
    const test = curLine ? curLine + ' ' + words[i] : words[i];
    if (g.measureText(test).width > maxW && curLine) {
      lines.push(curLine);
      curLine = words[i];
    } else {
      curLine = test;
    }
  }
  if (curLine) lines.push(curLine);

  let wordsRendered = 0;
  lines.slice(0, 4).forEach((ln, idx) => {
    const lnWords = ln.split(' ');
    const take = clamp(visibleCount - wordsRendered, 0, lnWords.length);
    wordsRendered += lnWords.length;
    if (take > 0) {
      g.fillStyle = PAL.ink;
      g.fillText(lnWords.slice(0, take).join(' '), M + 28, yBox + 84 + idx * 36);
    }
  });

  g.restore();
}

// ─────────────────────────────────────────────────────────────
// GIANT STEP-CLIMBING NUMERAL (01, 02, 03, 04)
// ─────────────────────────────────────────────────────────────
function drawBigNumeral(g, numStr, x, y, tStart, t) {
  const stepP = steps(t, tStart, tStart + 0.6, 4);
  const climbY = (1 - stepP) * 220;
  g.save();
  g.beginPath();
  g.rect(x - 16, y - 210, 320, 230);
  g.clip();
  g.font = '900 210px "Inter"';
  g.fillStyle = PAL.ink;
  g.textAlign = 'left';
  g.fillText(numStr, x - 12, y + climbY);
  g.restore();
}

// ─────────────────────────────────────────────────────────────
// SCENE 0 (0.0s – 18.0s): HOOK — EPHEMERAL CHATBOT vs HERMES AGENT
// ─────────────────────────────────────────────────────────────
function drawScene0(g, t) {
  drawHeader(g, '00 // HERMES AGENT', 'NOUS RESEARCH // OPEN-SOURCE AI AGENT', t);

  const pTitle = snap(t, 0.5, 0.25);
  const pSub = snap(t, 1.0, 0.25);
  const pOld = snap(t, 3.0, 0.25);
  const pCut = lin(seg(t, 8.0, 8.22), 0, 1);
  const pCollapse = snap(t, 8.55, 0.25);
  const pHero = snap(t, 9.2, 0.3);

  // Huge stacked Swiss title
  g.save();
  g.font = '900 132px "Inter"';
  g.letterSpacing = '-3px';
  clipRevealText(g, 'HERMES', M, 310, pTitle, '900 132px "Inter"', PAL.ink);
  clipRevealText(g, 'AGENT', M, 435, pTitle, '900 132px "Inter"', PAL.signal);
  g.letterSpacing = '0px';

  g.font = '600 22px "JetBrains Mono"';
  clipRevealText(g, 'SELF-HOSTED AUTONOMOUS AGENT // MIT LICENSE', M, 492, pSub, '600 22px "JetBrains Mono"', PAL.muted);
  g.restore();

  // Horizontal rule
  g.fillStyle = PAL.ink;
  g.fillRect(M, 526, spanW(8) * pSub, 3);

  // Old paradigm box (slashed by Knife Cut at t = 8.0s!)
  const oldY = 580;
  const oldH = 290;
  const remainScale = 1 - pCollapse;
  if (pOld > 0 && remainScale > 0.01) {
    g.save();
    const cy = oldY + oldH / 2;
    g.translate(0, cy);
    g.scale(1, remainScale);
    g.translate(0, -cy);

    g.fillStyle = PAL.paper;
    g.fillRect(M, oldY, spanW(8) * pOld, oldH);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, oldY, spanW(8) * pOld, oldH);

    if (pOld > 0.5) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText('LEGACY WORKFLOW // STATELESS TAB', M + 28, oldY + 46);

      g.font = '800 38px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText('CHATBOT SEKALI PAKAI', M + 28, oldY + 108);

      const flaws = [
        '• Lupa konteks begitu tab browser ditutup',
        '• Tidak punya memori jangka panjang lokal',
        '• Hanya menunggu prompt, tidak pernah belajar'
      ];
      g.font = '500 21px "Inter"';
      g.fillStyle = PAL.muted;
      flaws.forEach((f, i) => g.fillText(f, M + 28, oldY + 162 + i * 38));
    }

    // Knife Cut line sweeping left-to-right at 8.0s
    if (pCut > 0) {
      g.strokeStyle = PAL.signal;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(M - 16, cy);
      g.lineTo(M + (spanW(8) + 32) * pCut, cy);
      g.stroke();
    }
    g.restore();
  }

  // New Hermes Agent Core Card sliding up cleanly after cut
  if (pHero > 0) {
    const hy = lerp(920, 600, pHero);
    const hh = 780;
    g.save();
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, hy, spanW(8), hh * pHero);

    if (pHero > 0.4) {
      g.fillStyle = PAL.signal;
      g.fillRect(M, hy, 12, hh * pHero);

      g.font = '700 17px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('NOUSRESEARCH / HERMES-AGENT', M + 36, hy + 52);

      g.font = '800 44px "Inter"';
      g.fillStyle = PAL.paper;
      g.fillText('TUMBUH BERSAMA ANDA', M + 36, hy + 114);

      const items = [
        ['01', 'SELF-IMPROVING SKILLS', 'Merangkum tugas rumit menjadi SKILL.md'],
        ['02', 'TRANSPARENT MEMORY', 'Markdown lokal + SQLite FTS5 BM25'],
        ['03', 'MULTI-PLATFORM GATEWAY', 'CLI · Telegram · Discord · Slack · WhatsApp'],
        ['04', 'MODEL AGNOSTIC + CRON', 'Cloud atau llama.cpp lokal, berjalan 24/7']
      ];

      items.forEach(([num, title, desc], idx) => {
        const iy = hy + 178 + idx * 122;
        const itemP = snap(t, 10.0 + idx * 0.5, 0.25);
        if (itemP > 0) {
          g.fillStyle = 'rgba(255,255,255,0.06)';
          g.fillRect(M + 36, iy, spanW(8) - 72, 96 * itemP);

          g.font = '800 32px "JetBrains Mono"';
          g.fillStyle = PAL.signal;
          g.fillText(num, M + 56, iy + 58);

          g.font = '700 23px "Inter"';
          g.fillStyle = PAL.paper;
          g.fillText(title, M + 132, iy + 44);

          g.font = '400 18px "JetBrains Mono"';
          g.fillStyle = '#A6A8B3';
          g.fillText(desc, M + 132, iy + 74);
        }
      });

      // Install command bar at bottom of dark plate
      const pCmd = snap(t, 13.0, 0.25);
      if (pCmd > 0) {
        const cy = hy + 688;
        g.fillStyle = PAL.signal;
        g.fillRect(M + 36, cy, (spanW(8) - 72) * pCmd, 54);
        if (pCmd > 0.6) {
          g.font = '700 17px "JetBrains Mono"';
          g.fillStyle = PAL.paper;
          g.fillText('$ curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash', M + 54, cy + 34);
        }
      }
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 1 (18.0s – 32.0s): 01 — SELF-IMPROVING LEARNING LOOP
// ─────────────────────────────────────────────────────────────
function drawScene1(g, t) {
  drawHeader(g, '01 / 04', '01 // SELF-IMPROVING SKILLS', t);

  // Giant numeral 01 + headline
  drawBigNumeral(g, '01', M, 355, 18.0, t);

  const pHead = snap(t, 18.5, 0.25);
  clipRevealText(g, 'BELAJAR', colX(3), 245, pHead, '900 58px "Inter"', PAL.ink);
  clipRevealText(g, 'MANDIRI', colX(3), 312, pHead, '900 58px "Inter"', PAL.signal);

  g.font = '600 18px "JetBrains Mono"';
  clipRevealText(g, 'STANDAR TERBUKA AGENTSKILLS.IO', colX(3), 355, pHead, '600 18px "JetBrains Mono"', PAL.muted);

  // Horizontal divider
  g.fillStyle = PAL.ink;
  g.fillRect(M, 395, spanW(8) * pHead, 3);

  // 4-step Learning Loop grid blocks (2x2 large Swiss cards)
  const loopSteps = [
    { idx: '1.1', title: 'EKSEKUSI TUGAS', code: 'hermes run "debug CI"', desc: 'Menyelesaikan alur kerja rumit secara otonom.', dark: false, tSnap: 19.5 },
    { idx: '1.2', title: 'EKSTRAK POLA', code: 'writing SKILL.md ...', desc: 'Merangkum langkah sukses menjadi instruksi terstruktur.', dark: false, tSnap: 21.0 },
    { idx: '1.3', title: 'REFINE OTOMATIS', code: 'patch v2 -> verified', desc: 'Memperbaiki skill tiap kali menemui edge case baru.', dark: true, tSnap: 22.5 },
    { idx: '1.4', title: 'PAKAI ULANG INSTAN', code: 'skill loaded (0ms)', desc: 'Tidak pernah mengulang riset dari nol di sesi berikutnya.', dark: false, accent: true, tSnap: 24.0 }
  ];

  const cardW = spanW(4);
  const cardH = 310;
  loopSteps.forEach((st, i) => {
    const p = snap(t, st.tSnap, 0.25);
    if (p <= 0) return;

    const col = (i % 2) * 4;
    const row = Math.floor(i / 2);
    const x = colX(col);
    const y = 440 + row * (cardH + 24);

    g.save();
    g.fillStyle = st.accent ? PAL.signal : (st.dark ? PAL.darkPlate : PAL.paper);
    g.fillRect(x, y, cardW * p, cardH);

    if (!st.accent && !st.dark) {
      g.strokeStyle = PAL.ink;
      g.lineWidth = 2;
      g.strokeRect(x, y, cardW * p, cardH);
    }

    if (p > 0.4) {
      const fg = (st.accent || st.dark) ? PAL.paper : PAL.ink;
      const subFg = st.accent ? '#FFE5DC' : (st.dark ? '#9FA4B2' : PAL.muted);

      g.font = '800 28px "JetBrains Mono"';
      g.fillStyle = st.accent ? PAL.paper : PAL.signal;
      g.fillText(st.idx, x + 28, y + 54);

      g.font = '800 28px "Inter"';
      g.fillStyle = fg;
      g.fillText(st.title, x + 28, y + 106);

      // Code pill inside card
      g.fillStyle = st.accent ? 'rgba(0,0,0,0.22)' : (st.dark ? 'rgba(255,255,255,0.08)' : '#EAE8E2');
      g.fillRect(x + 28, y + 132, cardW - 56, 46);
      g.font = '600 16px "JetBrains Mono"';
      g.fillStyle = st.accent ? PAL.paper : (st.dark ? '#FFB499' : PAL.ink);
      g.fillText(st.code, x + 42, y + 161);

      drawWrappedLines(g, st.desc, x + 28, y + 216, cardW - 56, 30, '500 20px "Inter"', subFg, clamp((p - 0.3) * 1.6));
    }
    g.restore();
  });

  // Animated feedback loop arrow rail between rows + bottom CLI specimen bar
  const pCli = snap(t, 26.0, 0.3);
  if (pCli > 0) {
    const cy = 1128;
    const ch = 360;
    g.save();
    g.fillStyle = PAL.paper;
    g.fillRect(M, cy, spanW(8), ch * pCli);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, cy, spanW(8), ch * pCli);

    if (pCli > 0.5) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('MODULAR SKILL ECOSYSTEM // REUSABLE LIBRARY', M + 28, cy + 44);

      const rows = [
        ['$ hermes skills install nous/code-review', 'READY'],
        ['$ hermes skills install web/playwright-qa', 'READY'],
        ['~/.hermes/skills/deploy-fix/SKILL.md', 'SELF-UPDATED v3']
      ];
      rows.forEach(([cmd, badge], rIdx) => {
        const ry = cy + 92 + rIdx * 82;
        const rProg = snap(t, 26.8 + rIdx * 0.5, 0.25);
        if (rProg > 0) {
          g.fillStyle = '#F4F3EF';
          g.fillRect(M + 28, ry, (spanW(8) - 56) * rProg, 58);

          if (rProg > 0.6) {
            g.font = '600 18px "JetBrains Mono"';
            g.fillStyle = PAL.ink;
            g.fillText(cmd, M + 46, ry + 36);

            g.font = '700 15px "JetBrains Mono"';
            g.fillStyle = PAL.signal;
            g.textAlign = 'right';
            g.fillText(badge, W - M - 46, ry + 35);
            g.textAlign = 'left';
          }
        }
      });
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 2 (32.0s – 48.0s): 02 — TRANSPARENT MEMORY & SQLITE FTS5
// ─────────────────────────────────────────────────────────────
function drawScene2(g, t) {
  drawHeader(g, '02 / 04', '02 // TRANSPARENT MEMORY', t);

  drawBigNumeral(g, '02', M, 355, 32.0, t);

  const pHead = snap(t, 32.5, 0.25);
  clipRevealText(g, 'MEMORI', colX(3), 245, pHead, '900 58px "Inter"', PAL.ink);
  clipRevealText(g, 'TERBUKA', colX(3), 312, pHead, '900 58px "Inter"', PAL.signal);
  clipRevealText(g, 'MARKDOWN + SQLITE FTS5 BM25', colX(3), 355, pHead, '600 18px "JetBrains Mono"', PAL.muted);

  g.fillStyle = PAL.ink;
  g.fillRect(M, 395, spanW(8) * pHead, 3);

  // Knife Cut target: Opaque Vector Black Box (slashed at t = 38.0s!)
  const boxY = 435;
  const boxH = 210;
  const pBox = snap(t, 33.5, 0.25);
  const pCut = lin(seg(t, 38.0, 38.22), 0, 1);
  const pCollapse = snap(t, 38.55, 0.25);
  const scaleY = 1 - pCollapse;

  if (pBox > 0 && scaleY > 0.01) {
    g.save();
    const cy = boxY + boxH / 2;
    g.translate(0, cy);
    g.scale(1, scaleY);
    g.translate(0, -cy);

    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, boxY, spanW(8) * pBox, boxH);

    if (pBox > 0.5) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('X // PROPRIETARY VECTOR BLACK BOX', M + 28, boxY + 46);

      g.font = '800 34px "Inter"';
      g.fillStyle = PAL.paper;
      g.fillText('TIDAK BISA DIBACA ATAU DIEDIT', M + 28, boxY + 102);

      g.font = '500 19px "JetBrains Mono"';
      g.fillStyle = '#8F93A2';
      g.fillText('[0.021, -0.449, 0.812, ...] // OPACITY: 100%', M + 28, boxY + 154);
    }

    if (pCut > 0) {
      g.strokeStyle = PAL.signal;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(M - 16, cy);
      g.lineTo(M + (spanW(8) + 32) * pCut, cy);
      g.stroke();
    }
    g.restore();
  }

  // Clean replacement: Human-Readable Markdown File Tree + SQLite FTS5 Search Engine
  const treeY = lerp(690, 445, pCollapse);
  const pTree = snap(t, 38.8, 0.3);
  if (pTree > 0) {
    // Left Column (4 cols): Markdown Directory Tree
    g.save();
    const lw = spanW(4);
    const lh = 560;
    g.fillStyle = PAL.paper;
    g.fillRect(M, treeY, lw, lh * pTree);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, treeY, lw, lh * pTree);

    if (pTree > 0.5) {
      g.fillStyle = PAL.ink;
      g.fillRect(M, treeY, lw, 56);
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.paper;
      g.fillText('~/.hermes/memory/', M + 22, treeY + 35);

      const files = [
        ['projects.md', 'Arsitektur & target aktif'],
        ['people.md', 'Kontak tim & preferensi'],
        ['procedures.md', 'SOP deploy & perintah'],
        ['journals/', 'Log harian terindeks']
      ];
      files.forEach(([fname, fdesc], fIdx) => {
        const fy = treeY + 96 + fIdx * 108;
        const fp = snap(t, 39.4 + fIdx * 0.35, 0.22);
        if (fp > 0) {
          g.fillStyle = PAL.page;
          g.fillRect(M + 22, fy, (lw - 44) * fp, 82);
          g.fillStyle = PAL.signal;
          g.fillRect(M + 22, fy, 6, 82);

          if (fp > 0.5) {
            g.font = '700 21px "JetBrains Mono"';
            g.fillStyle = PAL.ink;
            g.fillText(fname, M + 42, fy + 34);
            g.font = '500 17px "Inter"';
            g.fillStyle = PAL.muted;
            g.fillText(fdesc, M + 42, fy + 64);
          }
        }
      });
    }
    g.restore();

    // Right Column (4 cols): SQLite FTS5 BM25 Index
    g.save();
    const rx = colX(4);
    const rw = spanW(4);
    const rh = 560;
    g.fillStyle = PAL.darkPlate;
    g.fillRect(rx, treeY, rw, rh * pTree);

    if (pTree > 0.5) {
      g.fillStyle = PAL.signal;
      g.fillRect(rx, treeY, rw, 56);
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.paper;
      g.fillText('SQLITE FTS5 ENGINE', rx + 22, treeY + 35);

      g.font = '900 84px "Inter"';
      g.fillStyle = PAL.paper;
      g.fillText('BM25', rx + 24, treeY + 162);

      g.font = '600 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('FULL-TEXT SESSION RECALL', rx + 24, treeY + 198);

      // Animated live query scan inside FTS5 panel
      const queryCycle = ((t - 39.0) * 0.45) % 1;
      g.fillStyle = 'rgba(255,255,255,0.07)';
      g.fillRect(rx + 24, treeY + 234, rw - 48, 52);
      g.font = '600 16px "JetBrains Mono"';
      g.fillStyle = '#FFFFFF';
      g.fillText('> SELECT * WHERE match("nginx")', rx + 36, treeY + 266);

      // Highlight sweep
      g.fillStyle = 'rgba(255, 69, 0, 0.25)';
      g.fillRect(rx + 24, treeY + 314 + Math.floor(queryCycle * 3) * 62, rw - 48, 46);

      const hits = [
        ['session_0412.db', '0.8 ms'],
        ['procedures.md', '1.1 ms'],
        ['journal_nov.md', '0.6 ms']
      ];
      hits.forEach(([src, lat], hIdx) => {
        const hy = treeY + 314 + hIdx * 62;
        g.font = '500 16px "JetBrains Mono"';
        g.fillStyle = '#D4D7E2';
        g.fillText(src, rx + 36, hy + 29);
        g.fillStyle = PAL.signal;
        g.textAlign = 'right';
        g.fillText(lat, rx + rw - 36, hy + 29);
        g.textAlign = 'left';
      });
    }
    g.restore();
  }

  // Bottom verification banner strictly above subtitle box (y = 1045..1520)
  const pBot = snap(t, 42.0, 0.25);
  if (pBot > 0) {
    const by = treeY + 590;
    const bh = 220;
    g.save();
    g.fillStyle = PAL.paper;
    g.fillRect(M, by, spanW(8) * pBot, bh);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, by, spanW(8) * pBot, bh);

    if (pBot > 0.5) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('100% INSPECTABLE // ZERO VENDOR LOCK-IN', M + 28, by + 44);

      g.font = '800 28px "Inter"';
      g.fillStyle = PAL.ink;
      drawWrappedLines(g, 'EDIT FILE MARKDOWN KAPAN SAJA DENGAN EDITOR BIASA', M + 28, by + 92, spanW(8) - 56, 36, '800 28px "Inter"', PAL.ink, clamp((pBot - 0.3) * 1.5));

      g.font = '500 19px "JetBrains Mono"';
      g.fillStyle = PAL.muted;
      g.fillText('$ grep -rn "api_gateway" ~/.hermes/memory/', M + 28, by + 176);
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 3 (48.0s – 62.0s): 03 — MULTI-PLATFORM GATEWAY (THE EXCEPTION)
// ─────────────────────────────────────────────────────────────
function drawScene3(g, t) {
  drawHeader(g, '03 / 04', '03 // MULTI-PLATFORM GATEWAY', t);

  drawBigNumeral(g, '03', M, 355, 48.0, t);

  const pHead = snap(t, 48.5, 0.25);
  clipRevealText(g, 'SATU', colX(3), 245, pHead, '900 58px "Inter"', PAL.ink);
  clipRevealText(g, 'GATEWAY', colX(3), 312, pHead, '900 58px "Inter"', PAL.signal);
  clipRevealText(g, 'SATU KONTEKS LINTAS SEMUA PLATFORM', colX(3), 355, pHead, '600 18px "JetBrains Mono"', PAL.muted);

  g.fillStyle = PAL.ink;
  g.fillRect(M, 395, spanW(8) * pHead, 3);

  // 5 Platform Grid Columns (strictly locked to grid)
  const platforms = [
    { name: 'CLI', sub: 'Terminal SSH', tSnap: 49.0 },
    { name: 'TELEGRAM', sub: 'Mobile Chat', tSnap: 49.3 },
    { name: 'DISCORD', sub: 'Dev Server', tSnap: 49.6 },
    { name: 'SLACK', sub: 'Team Ops', tSnap: 49.9 },
    { name: 'WHATSAPP', sub: 'Direct Thread', tSnap: 50.2 }
  ];

  const colWidth = 174;
  const colGap = 20;
  const topY = 445;
  const colH = 390;

  platforms.forEach((pf, idx) => {
    const p = snap(t, pf.tSnap, 0.22);
    if (p <= 0) return;

    const px = M + idx * (colWidth + colGap);
    g.save();
    g.fillStyle = PAL.paper;
    g.fillRect(px, topY, colWidth, colH * p);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(px, topY, colWidth, colH * p);

    if (p > 0.5) {
      g.fillStyle = PAL.darkPlate;
      g.fillRect(px, topY, colWidth, 64);

      g.font = '800 19px "JetBrains Mono"';
      g.fillStyle = PAL.paper;
      g.textAlign = 'center';
      g.fillText(pf.name, px + colWidth / 2, topY + 40);

      g.font = '500 15px "Inter"';
      g.fillStyle = PAL.muted;
      g.fillText(pf.sub, px + colWidth / 2, topY + 106);

      // Vertical bus line dropping down toward shared thread
      g.strokeStyle = PAL.ink;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(px + colWidth / 2, topY + 135);
      g.lineTo(px + colWidth / 2, topY + colH - 35);
      g.stroke();

      // Animated data packet traveling downward cleanly
      const packetPhase = ((t * 1.1) + idx * 0.2) % 1;
      const py = lerp(topY + 145, topY + colH - 45, packetPhase);
      g.fillStyle = PAL.signal;
      g.fillRect(px + colWidth / 2 - 7, py - 7, 14, 14);
    }
    g.restore();
  });

  // THE EXCEPTION (Linear, unsnapped, breaks the grid horizontally at t = 50.0..55.5s!)
  const excY = 895;
  const excH = 220;
  const excStart = 50.0;
  const excEnd = 54.5;
  const excLin = lin(seg(t, excStart, excEnd), 0, 1);

  // Off-grid coordinate readout
  const isMovingOffGrid = (t >= excStart && t < excEnd + 1.5);
  const excX = lerp(-360, M - 40, excLin);
  const excW = spanW(8) + 80; // intentionally bleeds past grid margins (The Exception!)

  g.save();
  // Linear signal bar breaking outside left/right grid margins
  g.fillStyle = PAL.signal;
  g.fillRect(excX, excY, excW, excH);

  g.font = '700 16px "JetBrains Mono"';
  g.fillStyle = '#FFE2D8';
  g.textAlign = 'left';
  const gridStatus = excLin < 0.98 ? `LINEAR MOTION // OFF GRID (X: ${Math.round(excX)}px)` : 'THE EXCEPTION // PERSISTENT DAEMON BRIDGE';
  g.fillText(gridStatus, Math.max(M, excX + 64), excY + 46);

  g.font = '900 44px "Inter"';
  g.fillStyle = PAL.paper;
  g.fillText('$ hermes gateway', Math.max(M, excX + 64), excY + 114);

  g.font = '600 20px "JetBrains Mono"';
  g.fillStyle = PAL.paper;
  g.fillText('1 DAEMON  ·  5 CHANNELS  ·  CONTINUOUS SHARED MEMORY', Math.max(M, excX + 64), excY + 166);
  g.restore();

  // Bottom Continuity Example Card (y = 1170..1520)
  const pEx = snap(t, 55.0, 0.25);
  if (pEx > 0) {
    const ey = 1175;
    const eh = 310;
    g.save();
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, ey, spanW(8) * pEx, eh);

    if (pEx > 0.5) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('CROSS-CHANNEL SESSION CONTINUITY', M + 28, ey + 46);

      const flow = [
        ['14:02 · TERMINAL CLI', '"Mulai audit log error server produksi."'],
        ['14:15 · TELEGRAM HP', '"Ada 2 spike di worker-3, lanjut perbaiki?"'],
        ['14:21 · DISCORD TIM', '"Patch selesai di branch fix/worker-pool."']
      ];
      flow.forEach(([tag, msg], fIdx) => {
        const fy = ey + 96 + fIdx * 66;
        g.font = '700 17px "JetBrains Mono"';
        g.fillStyle = PAL.signal;
        g.fillText(tag, M + 28, fy);
        g.font = '500 19px "Inter"';
        g.fillStyle = PAL.paper;
        g.fillText(msg, M + 310, fy);
      });
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 4 (62.0s – 76.0s): 04 — MODEL AGNOSTIC & 24/7 CRON
// ─────────────────────────────────────────────────────────────
function drawScene4(g, t) {
  drawHeader(g, '04 / 04', '04 // MODEL AGNOSTIC & CRON', t);

  drawBigNumeral(g, '04', M, 355, 62.0, t);

  const pHead = snap(t, 62.5, 0.25);
  clipRevealText(g, 'BEBAS', colX(3), 245, pHead, '900 58px "Inter"', PAL.ink);
  clipRevealText(g, 'MODEL', colX(3), 312, pHead, '900 58px "Inter"', PAL.signal);
  clipRevealText(g, 'CLOUD MAUPUN LOKAL + OTOMASI CRON 24/7', colX(3), 355, pHead, '600 18px "JetBrains Mono"', PAL.muted);

  g.fillStyle = PAL.ink;
  g.fillRect(M, 395, spanW(8) * pHead, 3);

  // Massive Extreme Scale Contrast Block: ANY LLM
  const pModel = snap(t, 63.2, 0.25);
  if (pModel > 0) {
    const my = 438;
    const mh = 430;
    g.save();
    g.fillStyle = PAL.paper;
    g.fillRect(M, my, spanW(8), mh * pModel);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 2;
    g.strokeRect(M, my, spanW(8), mh * pModel);

    if (pModel > 0.45) {
      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('ZERO VENDOR LOCK-IN // SWAP ANY TIME', M + 28, my + 44);

      g.font = '900 104px "Inter"';
      g.fillStyle = PAL.ink;
      g.fillText('ANY LLM', M + 24, my + 154);

      const providers = [
        ['CLOUD FRONTIER', 'Claude · OpenAI · OpenRouter', 'API KEY'],
        ['FLASH ROUTING', 'DeepSeek · Gemini Flash', 'LOW COST'],
        ['100% LOCAL PRIVATE', 'Qwen · Gemma via llama.cpp', 'OFFLINE']
      ];
      providers.forEach(([title, models, tag], idx) => {
        const py = my + 204 + idx * 68;
        const pp = snap(t, 64.2 + idx * 0.4, 0.22);
        if (pp > 0) {
          g.fillStyle = idx === 2 ? PAL.darkPlate : PAL.page;
          g.fillRect(M + 28, py, (spanW(8) - 56) * pp, 54);
          if (pp > 0.5) {
            g.font = '700 17px "JetBrains Mono"';
            g.fillStyle = idx === 2 ? PAL.signal : PAL.ink;
            g.fillText(title, M + 44, py + 34);

            g.font = '500 18px "Inter"';
            g.fillStyle = idx === 2 ? PAL.paper : PAL.muted;
            g.fillText(models, M + 285, py + 34);

            g.font = '700 14px "JetBrains Mono"';
            g.fillStyle = PAL.signal;
            g.textAlign = 'right';
            g.fillText(tag, W - M - 44, py + 33);
            g.textAlign = 'left';
          }
        }
      });
    }
    g.restore();
  }

  // Autonomous 24/7 Cron & Sandboxed Toolset Grid (y = 905..1510)
  const pCron = snap(t, 67.5, 0.25);
  if (pCron > 0) {
    const cy = 905;
    const ch = 605;
    g.save();
    g.fillStyle = PAL.darkPlate;
    g.fillRect(M, cy, spanW(8), ch * pCron);

    if (pCron > 0.45) {
      g.fillStyle = PAL.signal;
      g.fillRect(M, cy, 12, ch * pCron);

      g.font = '700 16px "JetBrains Mono"';
      g.fillStyle = PAL.signal;
      g.fillText('AUTONOMOUS TOOLSET // CRON DAEMON', M + 36, cy + 48);

      g.font = '900 84px "Inter"';
      g.fillStyle = PAL.paper;
      g.fillText('24/7 CRON', M + 36, cy + 142);

      const tasks = [
        ['02:00 WIB', 'HEALTH CHECK & LOG SCRAPE', 'REPORT -> TELEGRAM'],
        ['08:00 WIB', 'GITHUB PR REVIEW & CI LINT', 'COMMENT ON DIFF'],
        ['ON DEMAND', 'SANDBOX TERMINAL + BROWSER E2E', 'AUTO-PATCH CODE']
      ];

      tasks.forEach(([sched, job, action], tIdx) => {
        const ty = cy + 195 + tIdx * 124;
        const tp = snap(t, 68.5 + tIdx * 0.5, 0.25);
        if (tp > 0) {
          g.fillStyle = 'rgba(255,255,255,0.06)';
          g.fillRect(M + 36, ty, (spanW(8) - 72) * tp, 96);

          // Live active runner bar on left
          const pulse = ((t * 1.5 + tIdx * 0.33) % 1);
          g.fillStyle = PAL.signal;
          g.fillRect(M + 36, ty + 88, (spanW(8) - 72) * pulse * tp, 4);

          if (tp > 0.5) {
            g.font = '700 17px "JetBrains Mono"';
            g.fillStyle = PAL.signal;
            g.fillText(sched, M + 56, ty + 38);

            g.font = '700 22px "Inter"';
            g.fillStyle = PAL.paper;
            g.fillText(job, M + 210, ty + 39);

            g.font = '500 16px "JetBrains Mono"';
            g.fillStyle = '#A6A8B3';
            g.fillText(action, M + 210, ty + 70);
          }
        }
      });
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// SCENE 5 (76.0s – 88.0s): OUTRO — SWISS POSTER SYSTEM WALL
// ─────────────────────────────────────────────────────────────
function drawScene5(g, t) {
  drawHeader(g, 'HERMES AGENT', 'NOUSRESEARCH / HERMES-AGENT', t);

  const tiles = [
    { num: '01', label: 'SKILLS', sub: 'Self-improving learning loop', dark: false, tSnap: 76.2 },
    { num: '02', label: 'MEMORY', sub: 'Markdown + SQLite FTS5', dark: true, tSnap: 76.7 },
    { num: '03', label: 'GATEWAY', sub: 'CLI, Telegram, Discord, Slack', dark: true, tSnap: 77.2 },
    { num: '04', label: 'AGNOSTIC', sub: 'Any LLM + 24/7 Cron', dark: false, tSnap: 77.7 }
  ];

  const tileW = spanW(4);
  const tileH = 380;
  tiles.forEach((tl, idx) => {
    const p = snap(t, tl.tSnap, 0.25);
    if (p <= 0) return;

    const col = (idx % 2) * 4;
    const row = Math.floor(idx / 2);
    const x = colX(col);
    const y = 175 + row * (tileH + 24);

    g.save();
    g.fillStyle = tl.dark ? PAL.darkPlate : PAL.paper;
    g.fillRect(x, y, tileW * p, tileH);
    if (!tl.dark) {
      g.strokeStyle = PAL.ink;
      g.lineWidth = 2;
      g.strokeRect(x, y, tileW * p, tileH);
    }

    if (p > 0.45) {
      g.font = '900 112px "Inter"';
      g.fillStyle = tl.dark ? PAL.signal : PAL.ink;
      g.fillText(tl.num, x + 28, y + 132);

      g.font = '800 32px "Inter"';
      g.fillStyle = tl.dark ? PAL.paper : PAL.ink;
      g.fillText(tl.label, x + 28, y + 216);

      drawWrappedLines(g, tl.sub, x + 28, y + 266, tileW - 56, 32, '500 21px "Inter"', tl.dark ? '#A6A8B3' : PAL.muted, clamp((p - 0.3) * 1.5));
    }
    g.restore();
  });

  // Final Vermilion Hero Lockup Card (y = 1005..1515)
  const pEnd = snap(t, 78.6, 0.3);
  if (pEnd > 0) {
    const ey = 1005;
    const eh = 505;
    g.save();
    g.fillStyle = PAL.signal;
    g.fillRect(M, ey, spanW(8), eh * pEnd);

    if (pEnd > 0.45) {
      g.font = '700 18px "JetBrains Mono"';
      g.fillStyle = '#FFE2D8';
      g.fillText('MIT OPEN SOURCE // SELF-HOSTED', M + 36, ey + 58);

      g.font = '900 102px "Inter"';
      g.letterSpacing = '-2px';
      g.fillStyle = PAL.paper;
      g.fillText('HERMES', M + 32, ey + 185);
      g.fillText('AGENT', M + 32, ey + 288);
      g.letterSpacing = '0px';

      g.fillStyle = PAL.paper;
      g.fillRect(M + 36, ey + 332, (spanW(8) - 72) * clamp((pEnd - 0.3) * 1.5), 3);

      g.font = '700 22px "JetBrains Mono"';
      g.fillStyle = PAL.paper;
      g.fillText('github.com/NousResearch/hermes-agent', M + 36, ey + 392);

      g.font = '500 18px "Inter"';
      g.fillStyle = '#FFE2D8';
      g.fillText('Built to learn, remember, and grow across every session.', M + 36, ey + 440);
    }
    g.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN FRAME DISPATCHER
// ─────────────────────────────────────────────────────────────
export function renderFilm(g, t) {
  g.fillStyle = PAL.page;
  g.fillRect(0, 0, W, H);

  drawPageGrid(g, t);

  if (t < 18.0) {
    drawScene0(g, t);
  } else if (t < 32.0) {
    drawScene1(g, t);
  } else if (t < 48.0) {
    drawScene2(g, t);
  } else if (t < 62.0) {
    drawScene3(g, t);
  } else if (t < 76.0) {
    drawScene4(g, t);
  } else {
    drawScene5(g, t);
  }

  drawSwissSubtitles(g, t);
  drawFooter(g, t);

  // Subtle archival fade to warm paper/ink in last 0.6s
  if (t > DUR - 0.6) {
    const fadeP = clamp((t - (DUR - 0.6)) / 0.6);
    g.fillStyle = `rgba(17, 17, 17, ${fadeP})`;
    g.fillRect(0, 0, W, H);
  }
}
