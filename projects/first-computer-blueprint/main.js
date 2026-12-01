// main.js — Blueprint Director for Colossus Mark I (1943)
// 1080x1920 Vertical Blueprint Film (60.0s @ 24 fps)
import { W, H, g, f, ov, setCam, clear, cam, inkC, fxC, ovC } from './draw.js';
import { makePaper } from './paper.js';
import { SW, SH, border, header, titleBlock, partsList, notes, stamp, TB } from './sheet.js';
import { drawFig1, drawFig2, drawFig3 } from './computer.js';

export const DUR = 60.0;

const canvasOut = document.getElementById('c');
const comp = makePaper(canvasOut, W, H);

let CUES = [];
try {
  const res = await fetch('cues.json');
  if (res.ok) CUES = await res.json();
} catch (e) {
  console.warn('cues.json fallback', e);
}

// Load fonts
await Promise.all([
  '400 36px Architects',
  '400 32px B612',
  '700 32px B612',
  '400 28px B612Mono',
  '400 48px Allura'
].map(s => document.fonts.load(s)));

function seg(t, a, b) {
  if (t <= a) return 0;
  if (t >= b) return 1;
  const p = (t - a) / (b - a);
  return p * p * (3 - 2 * p);
}

// Technical Subtitle Note Box
function drawSubtitleNote(n, textStr, alpha) {
  if (alpha <= 0.005) return;
  ov.save();
  ov.setTransform(1, 0, 0, 1, 0, 0);
  ov.globalAlpha = alpha;

  ov.font = '400 26px "Architects"';
  ov.textAlign = 'left';
  ov.textBaseline = 'middle';

  // Word wrap
  const maxW = 760;
  const words = textStr.split(' ');
  const lines = [];
  let curLine = '';
  for (const w of words) {
    const test = curLine ? curLine + ' ' + w : w;
    if (ov.measureText(test).width > maxW) {
      if (curLine) lines.push(curLine);
      curLine = w;
    } else {
      curLine = test;
    }
  }
  if (curLine) lines.push(curLine);

  const boxW = Math.max(520, Math.min(W - 96, Math.max(...lines.map(l => ov.measureText(l).width)) + 190));
  const boxH = lines.length === 1 ? 84 : 116;
  const x0 = (W - boxW) / 2;
  const y0 = 1710 - (lines.length - 1) * 20;
  const x1 = x0 + boxW;
  const y1 = y0 + boxH;

  // Blue Note Box Background & Double Rules
  ov.fillStyle = 'rgba(12, 28, 62, 0.90)';
  ov.fillRect(x0, y0, boxW, boxH);

  ov.strokeStyle = 'rgba(232, 240, 250, 0.95)';
  ov.lineWidth = 2.0;
  ov.strokeRect(x0, y0, boxW, boxH);
  ov.lineWidth = 1.0;
  ov.strokeRect(x0 + 6, y0 + 6, boxW - 12, boxH - 12);

  // Vertical separator
  const sepX = x0 + 110;
  ov.beginPath();
  ov.moveTo(sepX, y0 + 12);
  ov.lineTo(sepX, y1 - 12);
  ov.stroke();

  // NOTE / N cell
  ov.fillStyle = 'rgba(232, 240, 250, 1)';
  ov.font = '700 18px "B612"';
  ov.textAlign = 'center';
  ov.letterSpacing = '2px';
  ov.fillText('NOTE', x0 + 55, y0 + 28);
  ov.font = '700 32px "B612"';
  ov.fillText(String(n), x0 + 55, y0 + 62);

  // Body text
  ov.letterSpacing = '0px';
  ov.textAlign = 'left';
  ov.font = '400 26px "Architects"';
  ov.fillStyle = '#FFFFFF';
  if (lines.length === 1) {
    ov.fillText(lines[0], sepX + 24, y0 + boxH / 2);
  } else {
    ov.fillText(lines[0], sepX + 24, y0 + 36);
    ov.fillText(lines[1], sepX + 24, y0 + 78);
  }

  ov.restore();
}

function renderFrame(t) {
  clear();

  // 1. CAMERA CHOREOGRAPHY
  let cx = 1100, cy = 1700, cz = 0.52;

  if (t < 13.5) {
    // 00:00 - 13:5: Overview & Header (Scene 1)
    const p = seg(t, 0.0, 13.5);
    cx = 1100;
    cy = 750 + p * 180;
    cz = 0.58 + p * 0.05;
  } else if (t < 25.0) {
    // 13:5 - 25:0: FIG. 1 Bedstead Optical Transport (Scene 2)
    const p = seg(t, 13.5, 16.5);
    cx = 1100 + p * -250;
    cy = 930 + p * 20;
    cz = 0.63 + p * 0.12;
  } else if (t < 36.0) {
    // 25:0 - 36:0: FIG. 2 Valve Logic Gates (Scene 3)
    const p = seg(t, 25.0, 28.0);
    cx = 850;
    cy = 950 + p * 900;
    cz = 0.75 + p * 0.12;
  } else if (t < 45.5) {
    // 36:0 - 45:5: FIG. 3 Lorenz Rotor Matrix & Coincidence Tally (Scene 4)
    const p = seg(t, 36.0, 39.0);
    cx = 850 + p * 250;
    cy = 1850 + p * 730;
    cz = 0.87 + p * -0.06;
  } else if (t < 51.0) {
    // 45:5 - 51:0: The Climax (Cathode Glow & Decrypted Plaintext, Scene 5)
    const p = seg(t, 45.5, 50.0);
    cx = 1100 + p * -120;
    cy = 2580 + p * -360;
    cz = 0.81 + p * 0.12;
  } else {
    // 51:0 - 60:0: Whole Sheet Pullback & ULTRA Verdict Stamp (Scene 6)
    const p = seg(t, 51.0, 54.5);
    cx = 980 + p * 120;
    cy = 2220 + p * -420;
    cz = 0.93 + p * -0.42; // Wide whole-sheet reveal
  }

  setCam({ x: cx, y: cy, z: cz, r: 0 });

  // 2. DRAFTING PROGRESSION & ANIMATIONS
  // Sheet borders & header
  const borderU = seg(t, 0.2, 3.5);
  border(borderU);
  const headerU = seg(t, 1.0, 5.0);
  header(headerU);

  // FIG. 1 Animation (Bedstead Optical Transport & High-Speed Tape Loop)
  const fig1U = seg(t, 5.5, 12.0);
  const tapeSpin = (t >= 11.5) ? (t - 11.5) * 85.0 : 0.0;
  drawFig1(fig1U, tapeSpin);

  // FIG. 2 Animation (Pentode Tube & Boolean Logic Gates)
  const fig2U = seg(t, 16.5, 23.0);
  // Climax cathode glow ramps up between 46.5s and 51.5s
  const valveGlow = seg(t, 46.5, 48.5) * (1 - seg(t, 52.0, 55.0));
  drawFig2(fig2U, valveGlow);

  // FIG. 3 Animation (Lorenz Rotors, Statistical Tally & Decrypted Ribbon)
  const fig3U = seg(t, 27.5, 34.0);
  const tallyPeak = seg(t, 39.0, 43.5);
  const textAlpha = seg(t, 46.5, 48.5);
  drawFig3(fig3U, tallyPeak, textAlpha);

  // Parts List & Notes Column
  const partsU = seg(t, 4.0, 9.0);
  partsList(partsU);
  const notesU = seg(t, 6.0, 11.0);
  notes([
    ['CHÂSSIS DE 1.500 VALVES THERMIONIQUES (8.5 KW).', seg(t, 27.0, 29.5)],
    ['DÉCHIFFREMENT DU CODE LORENZ DU HAUT COMMANDEMENT.', seg(t, 37.0, 39.5)]
  ], notesU);

  // Title Block & Tommy Flowers Signature
  const tbU = seg(t, 3.0, 7.0);
  const signU = seg(t, 52.0, 55.0);
  titleBlock({ u: tbU, sign: signU });

  // 3. THE VERDICT STAMP (Lands at t=51.8s with heavy desk thump)
  if (t >= 51.6) {
    const stampProg = seg(t, 51.6, 51.9);
    // Stamp scale bounces with physical thump (1.4 -> 1.0)
    const scale = 1.0 + (1 - stampProg) * 0.45;
    stamp(TB.x0 + 380, TB.y0 - 10, scale, stampProg);
  }

  // 4. SUBTITLES (Synchronized Note Boxes)
  const curCue = CUES.find(c => t >= c.start && t <= c.end);
  if (curCue) {
    const cueIdx = CUES.indexOf(curCue) + 1;
    const fadeIn = seg(t, curCue.start, curCue.start + 0.35);
    const fadeOut = 1 - seg(t, curCue.end - 0.35, curCue.end);
    const cueAlpha = fadeIn * fadeOut;
    drawSubtitleNote(cueIdx, curCue.sub || curCue.text, cueAlpha);
  }

  // 5. COMPOSITE WEBGL CYANOTYPE SHADER
  comp(inkC, fxC, ovC, {
    cam,
    sheet: [SW, SH],
    wetBlur: 1.0,
    seed: 1943,
    desk: 1.0,
    sheetA: 1.0,
    fade: 0.0,
    roll: [SW, 40, 0, 0]
  });
}

window.DUR = DUR;
window.render = (t) => renderFrame(t);
window.READY = true;
