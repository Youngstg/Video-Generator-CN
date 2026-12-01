// main.js — Blueprint Director for The World's First Camera (Chambre Noire Daguerréotype 1839)
// 1080x1920 Vertical Blueprint Film (56.0s @ 24 fps)
import { W, H, g, f, ov, setCam, clear, cam, inkC, fxC, ovC } from './draw.js';
import { makePaper } from './paper.js';
import { SW, SH, border, header, titleBlock, partsList, notes, stamp, TB } from './sheet.js';
import { drawFig1, drawFig2, drawFig3 } from './camera.js';

export const DUR = 56.0;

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
  // Camera smooth trajectory moving like an eye over the blueprint sheet
  let cx = 1100, cy = 1700, cz = 0.52;

  if (t < 8.5) {
    // 00:00 - 08:5: Overview & Header
    const p = seg(t, 0.0, 8.5);
    cx = 1100;
    cy = 750 + p * 200;
    cz = 0.58 + p * 0.05;
  } else if (t < 20.0) {
    // 08:5 - 20:0: FIG. 1 (Nested wooden boxes)
    const p = seg(t, 8.5, 12.0);
    cx = 1100 + p * -120;
    cy = 950 + p * 50;
    cz = 0.63 + p * 0.12;
  } else if (t < 30.5) {
    // 20:0 - 30:5: FIG. 2 (Chevalier Achromatic Lens & Shutter)
    const p = seg(t, 20.0, 23.0);
    cx = 980 + p * -320;
    cy = 1000 + p * 850;
    cz = 0.75 + p * 0.15;
  } else if (t < 40.5) {
    // 30:5 - 40:5: FIG. 3 (Optical Ray-Tracing)
    const p = seg(t, 30.5, 33.5);
    cx = 660 + p * 440;
    cy = 1850 + p * 730;
    cz = 0.90 + p * -0.18;
  } else if (t < 49.5) {
    // 40:5 - 49:5: The Climax (Latent Image Glow on Plate)
    const p = seg(t, 40.5, 48.0);
    cx = 1420 + p * 40;
    cy = 2580;
    cz = 0.88 + p * 0.08;
  } else {
    // 49:5 - 56:0: Whole Sheet Pullback & Stamp Verdict
    const p = seg(t, 49.5, 53.0);
    cx = 1460 + p * -360;
    cy = 2580 + p * -780;
    cz = 0.96 + p * -0.45; // Wide whole-sheet reveal
  }

  setCam({ x: cx, y: cy, z: cz, r: 0 });

  // 2. DRAFTING PROGRESSION & ANIMATIONS
  // Sheet borders & header
  const borderU = seg(t, 0.2, 3.5);
  border(borderU);
  const headerU = seg(t, 1.0, 4.5);
  header(headerU);

  // FIG. 1 Animation (Sliding box)
  const fig1U = seg(t, 5.5, 11.0);
  const slideProg = seg(t, 11.5, 16.5) * 85.0; // Inner box slides out 85mm
  drawFig1(fig1U, slideProg);

  // FIG. 2 Animation (Chevalier Lens & Shutter flap)
  const fig2U = seg(t, 17.5, 22.5);
  const shutterAngle = seg(t, 24.5, 27.5) * (Math.PI * 0.38); // Manual brass flap opens
  drawFig2(fig2U, shutterAngle);

  // FIG. 3 Animation (Optical rays & Latent Image Exposure)
  const fig3U = seg(t, 28.5, 34.0);
  const exposeProg = seg(t, 40.5, 43.5) * (1 - seg(t, 51.5, 53.5)); // Latent image glows
  drawFig3(fig3U, exposeProg);

  // Parts List & Notes Column
  const partsU = seg(t, 4.0, 8.5);
  partsList(partsU);
  const notesU = seg(t, 6.0, 10.0);
  notes([
    ['CHÂSSIS AMOVIBLE DE PLAQUE ENTIÈRE 164 X 216 MM.', seg(t, 32.0, 34.0)],
    ['TEMPS DE POSE SOLAIRE: 3 À 15 MINUTES.', seg(t, 38.0, 40.0)]
  ], notesU);

  // Title Block & Daguerre Signature
  const tbU = seg(t, 3.0, 6.0);
  const signU = seg(t, 50.0, 52.5);
  titleBlock({ u: tbU, sign: signU });

  // 3. THE VERDICT STAMP (Lands at t=50.2s)
  if (t >= 50.1) {
    const stampProg = seg(t, 50.1, 50.4);
    // Stamp scale bounces with physical thump (1.4 -> 1.0)
    const scale = 1.0 + (1 - stampProg) * 0.45;
    stamp(TB.x0 + 400, TB.y0 + 200, scale, stampProg);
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
    seed: 1839,
    desk: 1.0,
    sheetA: 1.0,
    fade: 0.0,
    roll: [SW, 40, 0, 0]
  });
}

window.DUR = DUR;
window.render = (t) => renderFrame(t);
window.READY = true;
