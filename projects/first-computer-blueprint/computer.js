// computer.js — Technical drafting geometries for Colossus Mark I (1943)
import { g, f, S, line, solid, hatch, dim, balloon, rect, circ, text, LW, FONT, cam } from './draw.js';

// ─────────────────────────────────────────────────────────────
// FIG. 1 · ELEVATION & COUPE DU LECTEUR OPTIQUE "BEDSTEAD"
// ─────────────────────────────────────────────────────────────
export function drawFig1(u = 1, tapeOffset = 0) {
  if (u <= 0) return;
  const cx = 850, cy = 950;

  // Center axes (dash-dot)
  line([[cx - 550, cy], [cx + 550, cy]], { w: LW.hair, dash: 'center', u });
  line([[cx, cy - 350], [cx, cy + 350]], { w: LW.hair, dash: 'center', u });

  // 1. Bedstead Structural Steel Rig Frame (Châssis tubulaire)
  const fw = 720, fh = 480;
  solid([[cx - fw / 2, cy - fh / 2], [cx + fw / 2, cy - fh / 2], [cx + fw / 2, cy + fh / 2], [cx - fw / 2, cy + fh / 2]], {
    w: LW.out, stroke: '#fff', fill: '#000', u
  });
  // Inner structural cutout
  solid([[cx - fw / 2 + 25, cy - fh / 2 + 25], [cx + fw / 2 - 25, cy - fh / 2 + 25], [cx + fw / 2 - 25, cy + fh / 2 - 25], [cx - fw / 2 + 25, cy + fh / 2 - 25]], {
    w: LW.det, stroke: '#fff', fill: null, u
  });
  hatch([[cx - fw / 2, cy - fh / 2], [cx - fw / 2 + 25, cy - fh / 2 + 25], [cx - fw / 2 + 25, cy + fh / 2 - 25], [cx - fw / 2, cy + fh / 2]], { spacing: 14, u });
  hatch([[cx + fw / 2 - 25, cy - fh / 2 + 25], [cx + fw / 2, cy - fh / 2], [cx + fw / 2, cy + fh / 2], [cx + fw / 2 - 25, cy + fh / 2 - 25]], { spacing: 14, u });

  // 2. Six Guide Pulleys & Tension Arm
  // Pulleys: Left-top, Left-mid, Left-bot, Right-top, Right-bot, Tension pulley
  const pulleys = [
    { x: cx - 240, y: cy - 140, r: 55 },
    { x: cx - 240, y: cy + 140, r: 55 },
    { x: cx + 240, y: cy - 140, r: 55 },
    { x: cx + 240, y: cy + 140, r: 55 },
    { x: cx + 60,  y: cy - 170, r: 45 }, // Idler
    { x: cx - 40,  y: cy + 175, r: 40 }  // Spring-loaded tensioner
  ];

  pulleys.forEach((p, idx) => {
    circ(p.x, p.y, p.r, { w: LW.det, stroke: '#fff', fill: '#000', u });
    circ(p.x, p.y, p.r - 8, { w: LW.thin, stroke: '#fff', fill: null, u });
    circ(p.x, p.y, 14, { w: LW.det, stroke: '#fff', fill: '#000', u });
    // Spokes
    const ang = (tapeOffset * 0.05 + idx * 0.8);
    for (let s = 0; s < 4; s++) {
      const a = ang + (s * Math.PI / 2);
      line([[p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 14], [p.x + Math.cos(a) * (p.r - 8), p.y + Math.sin(a) * (p.r - 8)]], { w: LW.hair, u });
    }
  });

  // Tensioner spring arm
  const armPivot = [cx - 110, cy + 140];
  const armHead = [pulleys[5].x, pulleys[5].y];
  line([armPivot, armHead], { w: LW.out, u });
  circ(armPivot[0], armPivot[1], 10, { fill: '#fff', stroke: '#fff', u });
  // Tension spring coils
  const springPts = [];
  for (let sc = 0; sc <= 12; sc++) {
    const st = sc / 12;
    const sx = armPivot[0] + (armHead[0] - armPivot[0]) * st + (sc % 2 === 0 ? -12 : 12);
    const sy = armPivot[1] + (armHead[1] - armPivot[1]) * st;
    springPts.push([sx, sy]);
  }
  line(springPts, { w: LW.thin, u });

  // 3. Continuous 5-Hole Punched Paper Tape Loop
  // Tape path around pulleys
  const tapePath = [
    [cx - 240, cy - 85],
    [cx + 60, cy - 125],
    [cx + 240, cy - 85],
    [cx + 295, cy],
    [cx + 240, cy + 195],
    [cx - 40, cy + 215],
    [cx - 240, cy + 195],
    [cx - 295, cy],
    [cx - 240, cy - 85]
  ];
  line(tapePath, { w: LW.out * 1.3, c: '#E2ECF8', u });

  // Punched holes moving on the tape (Optical data track)
  if (u >= 0.6) {
    const numHoles = 24;
    for (let h = 0; h < numHoles; h++) {
      const prog = ((h / numHoles) + (tapeOffset * 0.002)) % 1.0;
      // Interpolate along top straight stretch
      const hx = cx - 220 + prog * 440;
      const hy = cy - 85;
      if (hx >= cx - 220 && hx <= cx + 220) {
        // Sprocket hole (center)
        circ(hx, hy, 3.2, { fill: '#000', stroke: '#fff', w: LW.hair });
        // 5 data channels
        if ((h * 7 + 3) % 2 === 0) circ(hx, hy - 8, 2.8, { fill: '#000', stroke: '#fff', w: LW.hair });
        if ((h * 5 + 1) % 2 === 0) circ(hx, hy - 4, 2.8, { fill: '#000', stroke: '#fff', w: LW.hair });
        if ((h * 3 + 2) % 2 === 0) circ(hx, hy + 4, 2.8, { fill: '#000', stroke: '#fff', w: LW.hair });
        if ((h * 9 + 4) % 2 === 0) circ(hx, hy + 8, 2.8, { fill: '#000', stroke: '#fff', w: LW.hair });
      }
    }
  }

  // 4. Optical Sensing Head & Lamp Assembly (Center of top stretch)
  const lampX = cx, lampY = cy - 145;
  solid([[lampX - 35, lampY], [lampX + 35, lampY], [lampX + 25, lampY + 45], [lampX - 25, lampY + 45]], {
    w: LW.det, stroke: '#fff', fill: '#000', u
  });
  text('SOURCE LUMINEUSE', lampX, lampY - 14, { size: 14, font: FONT.tech, align: 'center', u });

  // Light beam rays downwards through paper tape
  line([[lampX - 20, lampY + 45], [lampX - 25, cy - 70]], { w: LW.hair, dash: 'phantom', u });
  line([[lampX + 20, lampY + 45], [lampX + 25, cy - 70]], { w: LW.hair, dash: 'phantom', u });

  // Selenium Photocell Block (Under the tape)
  const sensorY = cy - 55;
  solid([[lampX - 40, sensorY], [lampX + 40, sensorY], [lampX + 40, sensorY + 35], [lampX - 40, sensorY + 35]], {
    w: LW.det, stroke: '#fff', fill: '#000', u
  });
  text('6 CELLULES Se', lampX, sensorY + 24, { size: 13, font: FONT.tech, align: 'center', u });

  // Dimensions
  dim([cx - fw / 2, cy - fh / 2 - 35], [cx + fw / 2, cy - fh / 2 - 35], 0, 'Largeur châssis: 720 mm', { u, size: 20 });
  dim([cx + fw / 2 + 30, cy - fh / 2], [cx + fw / 2 + 30, cy + fh / 2], 0, 'Hauteur: 480 mm', { u, size: 20 });

  // Balloons
  balloon([cx - 240, cy - 140], '01', 'LECTEUR "BEDSTEAD"', { side: 'left', u, len: 140 });
  balloon([cx + 180, cy - 85], '02', 'PITA PERFORASI 5-LUBANG', { side: 'right', u, len: 140 });

  // Subtitles
  text('FIG. 1 · LECTEUR OPTIQUE "BEDSTEAD" // TRANSPORT PITA CEPAT', cx - 340, cy + 280, { size: 34, font: FONT.hand, ls: 4, u });
  text('VITESSE DE DÉFILEMENT: 5.000 CARACTÈRES/S (48 KM/H) · 6 VOIES OPTIQUES', cx - 340, cy + 315, { size: 18, font: FONT.tech, ls: 2, u });
}

// ─────────────────────────────────────────────────────────────
// FIG. 2 · COUPE DU TUBE THERMIONIQUE & GERBANG LOGIKA
// ─────────────────────────────────────────────────────────────
export function drawFig2(u = 1, valveGlow = 0) {
  if (u <= 0) return;
  const cx = 850, cy = 1850;

  // Center axes
  line([[cx - 450, cy], [cx + 450, cy]], { w: LW.hair, dash: 'center', u });
  line([[cx, cy - 220], [cx, cy + 220]], { w: LW.hair, dash: 'center', u });

  // 1. Pentode Vacuum Tube Envelope (Glass envelope of EF36)
  const envW = 120, envTop = cy - 140, envBot = cy + 100;
  const envPts = [];
  // Curved dome top
  for (let a = Math.PI; a >= 0; a -= 0.15) {
    envPts.push([cx + Math.cos(a) * (envW / 2), envTop + (1 - Math.sin(a)) * 30]);
  }
  // Straight glass sides
  envPts.push([cx + envW / 2, envBot]);
  envPts.push([cx - envW / 2, envBot]);

  solid(envPts, { w: LW.out, stroke: '#fff', fill: '#000', closed: true, u });

  // Octal Bakelite Base & Metal Shield
  solid([[cx - envW / 2 - 8, envBot], [cx + envW / 2 + 8, envBot], [cx + envW / 2 + 8, envBot + 45], [cx - envW / 2 - 8, envBot + 45]], {
    w: LW.det, stroke: '#fff', fill: '#000', u
  });
  hatch([[cx - envW / 2 - 8, envBot], [cx + envW / 2 + 8, envBot], [cx + envW / 2 + 8, envBot + 45], [cx - envW / 2 - 8, envBot + 45]], { spacing: 8, angle: Math.PI / 4, u });

  // 8 Connecting Pins
  for (let pin = -3; pin <= 3; pin += 2) {
    const px = cx + pin * 14;
    line([[px, envBot + 45], [px, envBot + 75]], { w: LW.out, u });
  }

  // 2. Internal Electrodes
  // Anode Plate (Nickel cylindrical box section)
  const anW = 85, anTop = cy - 90, anBot = cy + 70;
  line([[cx - anW / 2, anTop], [cx - anW / 2, anBot]], { w: LW.out * 1.5, u });
  line([[cx + anW / 2, anTop], [cx + anW / 2, anBot]], { w: LW.out * 1.5, u });
  // Anode cooling fins
  for (let fY = anTop + 15; fY <= anBot - 15; fY += 25) {
    line([[cx - anW / 2 - 12, fY], [cx - anW / 2, fY]], { w: LW.det, u });
    line([[cx + anW / 2, fY], [cx + anW / 2 + 12, fY]], { w: LW.det, u });
  }

  // Grids G3 (Suppressor), G2 (Screen), G1 (Control)
  const g1Pts = [], g2Pts = [], g3Pts = [];
  for (let gy = cy - 75; gy <= cy + 55; gy += 14) {
    g3Pts.push([cx - 32, gy], [cx + 32, gy]);
    g2Pts.push([cx - 24, gy], [cx + 24, gy]);
    g1Pts.push([cx - 16, gy], [cx + 16, gy]);
  }
  line(g3Pts, { w: LW.hair, dash: 'dot', u });
  line(g2Pts, { w: LW.hair, dash: 'hidden', u });
  line(g1Pts, { w: LW.thin, dash: 'hidden', u });

  // Cathode Sleeve & Tungsten Heater Filament
  solid([[cx - 6, cy - 75], [cx + 6, cy - 75], [cx + 6, cy + 60], [cx - 6, cy + 60]], {
    w: LW.det, stroke: '#fff', fill: '#000', u
  });
  // Filament wire inside
  const filPts = [
    [cx - 3, cy + 60],
    [cx - 3, cy - 70],
    [cx, cy - 74],
    [cx + 3, cy - 70],
    [cx + 3, cy + 60]
  ];
  line(filPts, { w: LW.out, c: '#ffffff', u });

  // 3. Electronic Schematic Circuit Lines to Boolean Logic Gate
  const scX = cx - 380, scY = cy;
  // Signal A from Tape Photocell
  line([[scX, cy - 60], [scX + 120, cy - 60]], { w: LW.det, u });
  text('ENTRÉE Z (PITA OPTIK)', scX - 10, cy - 60, { size: 14, font: FONT.tech, align: 'right', u });

  // Signal B from Lorenz Simulated Rotor
  line([[scX, cy + 60], [scX + 120, cy + 60]], { w: LW.det, u });
  text('ENTRÉE χ (SIMULATEUR LORENZ)', scX - 10, cy + 60, { size: 14, font: FONT.tech, align: 'right', u });

  // Boolean XOR / AND Logic Symbol (Curved D-shape gate)
  const gateX = scX + 170;
  const gatePts = [
    [gateX - 50, cy - 80],
    [gateX - 20, cy - 80],
    [gateX + 20, cy - 40],
    [gateX + 45, cy],
    [gateX + 20, cy + 40],
    [gateX - 20, cy + 80],
    [gateX - 50, cy + 80]
  ];
  solid(gatePts, { w: LW.out, stroke: '#fff', fill: '#000', closed: true, u });
  // Curved rear input curve of XOR gate
  line([[gateX - 65, cy - 80], [gateX - 45, cy], [gateX - 65, cy + 80]], { w: LW.det, u });
  text('XOR ⊕', gateX - 15, cy + 6, { size: 20, font: FONT.tech, align: 'center', u });

  // Output wire from Gate to Valve Grid
  line([[gateX + 45, cy], [cx - envW / 2, cy]], { w: LW.det, u });
  // Anode output wire to thyratron tally counter
  line([[cx + anW / 2 + 12, cy - 40], [cx + 160, cy - 40]], { w: LW.out, u });
  text('SORTIE THYRATRON', cx + 170, cy - 40, { size: 14, font: FONT.tech, align: 'left', u });

  // Dimensions
  dim([cx - envW / 2, cy + 185], [cx + envW / 2, cy + 185], 0, 'Ø 42 mm (TUBE EF36)', { u, size: 20 });
  dim([cx + envW / 2 + 40, envTop], [cx + envW / 2 + 40, envBot + 75], 0, 'Hauteur: 245 mm', { u, size: 20 });

  // Balloons
  balloon([cx + envW / 2, cy - 60], '03', 'TUBES THERMIONIQUES EF36', { side: 'right', u, len: 140 });
  balloon([gateX, cy - 80], '04', 'PORTE LOGIQUE BOOLEAN XOR', { side: 'left', u, len: 130 });

  // Subtitles
  text('FIG. 2 · CIRCUIT LOGIQUE ÉLECTRONIQUE & TUBE THERMIONIQUE', cx - 340, cy + 240, { size: 34, font: FONT.hand, ls: 4, u });
  text('1.500 TUBES À VIDE (COMMUTATION ÉLECTRONIQUE INSTANTANÉE · 2 µs)', cx - 340, cy + 275, { size: 18, font: FONT.tech, ls: 2, u });

  // ─────────────────────────────────────────────────────────────
  // THE ONE REAL THING: THERMIONIC CATHODE GLOW (CLIMAX)
  // At t=40.5s - 48.5s, the tungsten cathode emits a radiant amber-gold glow!
  // ─────────────────────────────────────────────────────────────
  if (valveGlow > 0.01) {
    g.save();
    const [sx, sy] = S(cx, cy);
    const alpha = valveGlow;
    g.globalAlpha = alpha;

    // Radiant soft glow halo
    const glowR = 140 * cam.z;
    const radGlow = g.createRadialGradient(sx, sy, 5 * cam.z, sx, sy, glowR);
    radGlow.addColorStop(0.0, 'rgba(255, 245, 215, 0.95)');
    radGlow.addColorStop(0.2, 'rgba(255, 200, 120, 0.65)');
    radGlow.addColorStop(0.6, 'rgba(240, 140, 60, 0.25)');
    radGlow.addColorStop(1.0, 'rgba(200, 80, 20, 0.0)');

    g.fillStyle = radGlow;
    g.beginPath();
    g.arc(sx, sy, glowR, 0, Math.PI * 2);
    g.fill();

    // Intense hot filament center
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 4 * cam.z;
    g.beginPath();
    g.moveTo(sx - 3 * cam.z, sy + 40 * cam.z);
    g.lineTo(sx - 3 * cam.z, sy - 45 * cam.z);
    g.lineTo(sx + 3 * cam.z, sy - 45 * cam.z);
    g.lineTo(sx + 3 * cam.z, sy + 40 * cam.z);
    g.stroke();

    g.restore();

    // Warm tint in fx buffer
    f.save();
    f.globalAlpha = alpha * 0.8;
    f.fillStyle = 'rgba(255, 170, 70, 0.35)';
    f.beginPath();
    f.arc(sx, sy, glowR * 1.5, 0, Math.PI * 2);
    f.fill();
    f.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// FIG. 3 · SIMULATEUR ROUES LORENZ SZ42 & DÉCHIFFREMENT
// ─────────────────────────────────────────────────────────────
export function drawFig3(u = 1, tallyPeak = 0, textAlpha = 0) {
  if (u <= 0) return;
  const cx = 1100, cy = 2580;

  // Center axes
  line([[cx - 650, cy], [cx + 650, cy]], { w: LW.hair, dash: 'center', u });

  // 1. Five Chi (χ) Cipher Wheel Gears of the Lorenz Machine (Left side)
  const chiWheels = [
    { name: 'χ1 (41)', r: 65, x: cx - 440 },
    { name: 'χ2 (31)', r: 52, x: cx - 315 },
    { name: 'χ3 (29)', r: 48, x: cx - 210 },
    { name: 'χ4 (26)', r: 44, x: cx - 115 },
    { name: 'χ5 (23)', r: 40, x: cx - 30 }
  ];

  chiWheels.forEach(w => {
    circ(w.x, cy - 70, w.r, { w: LW.det, stroke: '#fff', fill: '#000', u });
    circ(w.x, cy - 70, w.r - 8, { w: LW.hair, stroke: '#fff', fill: null, u });
    circ(w.x, cy - 70, 10, { w: LW.det, stroke: '#fff', fill: '#000', u });
    // Cam pin teeth around rim
    const teeth = 16;
    for (let tIdx = 0; tIdx < teeth; tIdx++) {
      const a = (tIdx / teeth) * Math.PI * 2;
      const x1 = w.x + Math.cos(a) * (w.r - 8);
      const y1 = cy - 70 + Math.sin(a) * (w.r - 8);
      const x2 = w.x + Math.cos(a) * (w.r + 6);
      const y2 = cy - 70 + Math.sin(a) * (w.r + 6);
      line([[x1, y1], [x2, y2]], { w: LW.thin, u });
    }
    text(w.name, w.x, cy - 70 + w.r + 22, { size: 14, font: FONT.tech, align: 'center', u });
  });
  text('5 ROUES CHI (χ1 .. χ5) · PAS DE CHIFFREMENT PSEUDO-ALÉATOIRE', cx - 235, cy - 165, { size: 16, font: FONT.tech, align: 'center', u });

  // 2. Statistical Coincidence Histogram (Colossus tally counter)
  const histX0 = cx + 80, histY0 = cy - 130, histW = 440, histH = 170;
  // Chart border & grid
  solid([[histX0, histY0], [histX0 + histW, histY0], [histX0 + histW, histY0 + histH], [histX0, histY0 + histH]], {
    w: LW.det, stroke: '#fff', fill: '#000', u
  });
  // Threshold line (dashed)
  line([[histX0, histY0 + 60], [histX0 + histW, histY0 + 60]], { w: LW.det, dash: 'hidden', c: '#ffffff', u });
  text('SEUIL STATISTIQUE DE DÉCISION (SCORE > 1200)', histX0 + 12, histY0 + 52, { size: 13, font: FONT.tech, u });

  // Normal noise bars (positions 1..24)
  const numBars = 22;
  const barW = histW / numBars;
  for (let b = 0; b < numBars; b++) {
    const bx = histX0 + b * barW + 4;
    // Base statistical noise height (below threshold)
    const noiseH = 25 + Math.sin(b * 3.7) * 14 + ((b * 7) % 19);
    // Position 14 (The true key position!) shoots up to peak height
    const isPeak = (b === 13);
    const curH = isPeak ? (noiseH + tallyPeak * 85) : noiseH;
    const by = histY0 + histH - curH;

    solid([[bx, by], [bx + barW - 6, by], [bx + barW - 6, histY0 + histH], [bx, histY0 + histH]], {
      w: LW.thin, stroke: '#fff', fill: isPeak ? '#fff' : null, u
    });

    if (isPeak && tallyPeak > 0.5) {
      // Coincidence match arrow
      dim([bx + (barW - 6) / 2, by - 40], [bx + (barW - 6) / 2, by], 0, 'POSITION CLÉ 19!', { u, size: 16 });
    }
  }

  // Dimensions
  dim([cx - 440 - 65, cy + 90], [cx + 10, cy + 90], 0, 'Largeur batterie des roues: 515 mm', { u, size: 22 });
  dim([histX0, histY0 + histH + 30], [histX0 + histW, histY0 + histH + 30], 0, '41 Positions de test (Score tally Creed)', { u, size: 22 });

  // Balloons
  balloon([cx - 240, cy - 70], '05', 'SIMULATEUR ROUES LORENZ', { side: 'left', u, len: 140 });
  balloon([histX0 + histW, cy - 40], '06', 'TELEPRINTER CREED 7B', { side: 'right', u, len: 140 });

  // Subtitles
  text('FIG. 3 · MATRICE STATISTIQUE DES ROUES DU LORENZ SZ42 ("TUNNY")', cx - 350, cy + 160, { size: 34, font: FONT.hand, ls: 4, u });
  text('CORRÉLATION BINAIRE EN TEMPS RÉEL (Z ⊕ χ) // DÉDUCTION IMMÉDIATE DE LA CLÉ', cx - 350, cy + 195, { size: 18, font: FONT.tech, ls: 2, u });

  // 3. Teleprinter Decoded Plaintext (The Secret Climax Message)
  if (textAlpha > 0.01) {
    // Paper teleprinter ribbon tape
    const ribbonX = cx - 420, ribbonY = cy + 245, ribbonW = 840, ribbonH = 75;
    solid([[ribbonX, ribbonY], [ribbonX + ribbonW, ribbonY], [ribbonX + ribbonW, ribbonY + ribbonH], [ribbonX, ribbonY + ribbonH]], {
      w: LW.out, stroke: '#fff', fill: '#000', u: textAlpha
    });

    // Creed typewriter font printed characters using projected text()
    text('PLAINTEXT ULTRA: "NORMANDIE CONFIRMÉE // REICH FLANQUÉ"', ribbonX + 24, ribbonY + 34, {
      size: 22, font: FONT.mono, c: '#FFFFFF', u: textAlpha
    });
    text('ORDRE DU OKW: RETENIR LA 15. ARMÉE DU REICH À PAS-DE-CALAIS', ribbonX + 24, ribbonY + 62, {
      size: 19, font: FONT.mono, c: '#E0E8F5', u: textAlpha
    });
  }
}
