// camera.js — Technical drafting geometries for Chambre Noire Daguerréotype (1839)
import { g, f, S, line, solid, hatch, dim, balloon, rect, circ, text, LW, FONT, cam } from './draw.js';

// ─────────────────────────────────────────────────────────────
// FIG. 1 · ELEVATION & SLIDING WOODEN BOXES
// ─────────────────────────────────────────────────────────────
export function drawFig1(u = 1, slide = 0) {
  if (u <= 0) return;
  const cx = 850, cy = 950;

  // Center axes (dash-dot)
  line([[cx - 450, cy], [cx + 850, cy]], { w: LW.hair, dash: 'center', u });
  line([[cx, cy - 350], [cx, cy + 350]], { w: LW.hair, dash: 'center', u });

  // 1. Outer Box (Boîte extérieure en noyer: 310 x 270 mm)
  const ow = 380, oh = 320;
  solid([[cx - ow / 2, cy - oh / 2], [cx + ow / 2, cy - oh / 2], [cx + ow / 2, cy + oh / 2], [cx - ow / 2, cy + oh / 2]], {
    w: LW.out, stroke: '#fff', fill: '#000', u
  });
  // Inner hollow cavity
  solid([[cx - ow / 2 + 25, cy - oh / 2 + 25], [cx + ow / 2 - 25, cy - oh / 2 + 25], [cx + ow / 2 - 25, cy + oh / 2 - 25], [cx - ow / 2 + 25, cy + oh / 2 - 25]], {
    w: LW.det, stroke: '#fff', fill: null, u
  });
  // Wood grain hatching on outer box frame
  hatch([[cx - ow / 2, cy - oh / 2], [cx - ow / 2 + 25, cy - oh / 2 + 25], [cx - ow / 2 + 25, cy + oh / 2 - 25], [cx - ow / 2, cy + oh / 2]], { spacing: 14, u });
  hatch([[cx + ow / 2 - 25, cy - oh / 2 + 25], [cx + ow / 2, cy - oh / 2], [cx + ow / 2, cy + oh / 2], [cx + ow / 2 - 25, cy + oh / 2 - 25]], { spacing: 14, u });

  // 2. Inner Sliding Box (Tiroir intérieur coulissant: slides right with `slide` offset)
  const iw = 340, ih = 280;
  const isx = cx + slide;
  solid([[isx - iw / 2 + 10, cy - ih / 2], [isx + iw / 2, cy - ih / 2], [isx + iw / 2, cy + ih / 2], [isx - iw / 2 + 10, cy + ih / 2]], {
    w: LW.out, stroke: '#fff', fill: '#000', u
  });
  // Inner frame bevel
  line([[isx + iw / 2 - 20, cy - ih / 2], [isx + iw / 2 - 20, cy + ih / 2]], { w: LW.det, u });
  // Rear plateholder cassette holder
  rect(isx + iw / 2 - 15, cy - 110, 25, 220, { w: LW.out, stroke: '#fff', fill: '#000', u });

  // 3. Top Brass Rail & Focus Thumbscrew (Vis de blocage)
  rect(cx - 120, cy - oh / 2 - 16, 240, 16, { w: LW.det, stroke: '#fff', fill: '#000', u });
  // Brass thumbscrew knob
  const knobX = cx + slide * 0.4;
  rect(knobX - 25, cy - oh / 2 - 45, 50, 28, { w: LW.out, stroke: '#fff', fill: '#000', u });
  line([[knobX - 15, cy - oh / 2 - 16], [knobX - 15, cy - oh / 2 - 45]], { w: LW.det, u });
  line([[knobX + 15, cy - oh / 2 - 16], [knobX + 15, cy - oh / 2 - 45]], { w: LW.det, u });
  // Knurled grip ticks
  for (let k = -20; k <= 20; k += 8) {
    line([[knobX + k, cy - oh / 2 - 45], [knobX + k, cy - oh / 2 - 17]], { w: LW.hair, u });
  }

  // 4. Front Brass Lens Mount & Barrel (Objectif Chevalier)
  const lx0 = cx - ow / 2;
  // Flange collar
  rect(lx0 - 20, cy - 70, 20, 140, { w: LW.out, stroke: '#fff', fill: '#000', u });
  // Main brass barrel
  rect(lx0 - 110, cy - 55, 90, 110, { w: LW.out, stroke: '#fff', fill: '#000', u });
  // Front knurled ring
  rect(lx0 - 135, cy - 60, 25, 120, { w: LW.det, stroke: '#fff', fill: '#000', u });
  // Pivoting brass shutter flap (Rana)
  line([[lx0 - 140, cy - 55], [lx0 - 140, cy + 45]], { w: LW.out * 1.5, u });
  circ(lx0 - 140, cy - 55, 6, { fill: '#fff', stroke: '#fff' });

  // 5. Dimensions & Annotations
  dim([cx - ow / 2, cy - oh / 2 - 80], [cx + ow / 2, cy - oh / 2 - 80], 0, '310 mm', { u, size: 24 });
  dim([cx - ow / 2 - 170, cy - oh / 2], [cx - ow / 2 - 170, cy + oh / 2], 0, '270 mm', { u, size: 24 });

  // Focus travel arrow
  if (slide > 20) {
    dim([cx + ow / 2, cy + oh / 2 + 60], [isx + iw / 2, cy + oh / 2 + 60], 0, `+${Math.round(slide)} mm`, { u, size: 22 });
  }

  // Balloons
  balloon([cx - 80, cy - oh / 2 + 10], '01', 'BOÎTE EN NOYER', { side: 'left', u, len: 140 });
  balloon([isx + iw / 2 - 10, cy - 80], '02', 'TIROIR COULISSANT', { side: 'right', u, len: 150 });
  balloon([knobX, cy - oh / 2 - 45], '03', 'VIS DE RÉGLAGE', { side: 'right', u, len: 140 });

  // Title label
  text('FIG. 1 · ÉLÉVATION & COUPE LONGITUDINALE', cx - 240, cy + oh / 2 + 130, { size: 36, font: FONT.hand, ls: 4, u });
  text('DOUBLE BOÎTE GESER DE MISE AU POINT // ÉCHELLE 1:2', cx - 240, cy + oh / 2 + 170, { size: 20, font: FONT.tech, ls: 2, u });
}

// ─────────────────────────────────────────────────────────────
// FIG. 2 · CHEVALIER ACHROMATIC LENS CROSS-SECTION
// ─────────────────────────────────────────────────────────────
export function drawFig2(u = 1, shutterAngle = 0) {
  if (u <= 0) return;
  const cx = 550, cy = 1850;

  // Center optical axis
  line([[cx - 350, cy], [cx + 380, cy]], { w: LW.hair, dash: 'center', u });

  // Brass Barrel Section (Top & Bottom walls)
  solid([[cx - 160, cy - 130], [cx + 160, cy - 130], [cx + 160, cy - 90], [cx - 160, cy - 90]], { w: LW.out, u });
  solid([[cx - 160, cy + 90], [cx + 160, cy + 90], [cx + 160, cy + 130], [cx - 160, cy + 130]], { w: LW.out, u });
  hatch([[cx - 160, cy - 130], [cx + 160, cy - 130], [cx + 160, cy - 90], [cx - 160, cy - 90]], { spacing: 10, u });
  hatch([[cx - 160, cy + 90], [cx + 160, cy + 90], [cx + 160, cy + 130], [cx - 160, cy + 130]], { spacing: 10, u });

  // Achromatic Doublet Lens (Verre Crown + Verre Flint)
  // Lens Element 1: Crown glass (Biconvex)
  const l1Pts = [];
  for (let i = -80; i <= 80; i += 8) {
    const y = cy + i;
    const sag1 = Math.sqrt(Math.max(0, 100 * 100 - i * i)) * 0.25;
    l1Pts.push([cx - 40 + sag1, y]);
  }
  for (let i = 80; i >= -80; i -= 8) {
    const y = cy + i;
    const sag2 = Math.sqrt(Math.max(0, 95 * 95 - i * i)) * 0.15;
    l1Pts.push([cx - 10 - sag2, y]);
  }
  solid(l1Pts, { w: LW.det, stroke: '#fff', fill: '#000', u });
  hatch(l1Pts, { spacing: 8, angle: Math.PI / 3, u });

  // Lens Element 2: Flint glass (Concave-convex meniscus)
  const l2Pts = [];
  for (let i = -80; i <= 80; i += 8) {
    const y = cy + i;
    const sag2 = Math.sqrt(Math.max(0, 95 * 95 - i * i)) * 0.15;
    l2Pts.push([cx - 10 - sag2, y]);
  }
  for (let i = 80; i >= -80; i -= 8) {
    const y = cy + i;
    l2Pts.push([cx + 25, y]);
  }
  solid(l2Pts, { w: LW.det, stroke: '#fff', fill: '#000', u });
  hatch(l2Pts, { spacing: 8, angle: -Math.PI / 3, u });

  // Fixed Aperture Diaphragm Stop (27 mm clear hole = 54px at 2:1)
  line([[cx - 80, cy - 90], [cx - 80, cy - 27]], { w: LW.out * 1.5, u });
  line([[cx - 80, cy + 27], [cx - 80, cy + 90]], { w: LW.out * 1.5, u });
  dim([cx - 80, cy - 27], [cx - 80, cy + 27], -60, 'Ø 27 mm (f/14)', { u, size: 20 });

  // Pivoting Manual Brass Shutter Flap
  const sLen = 140;
  const sRad = shutterAngle; // 0 (closed) to Math.PI * 0.4 (open)
  const sx2 = cx - 170 - Math.sin(sRad) * 40;
  const sy2 = cy - 80 + Math.cos(sRad) * sLen;
  line([[cx - 170, cy - 80], [sx2, sy2]], { w: LW.out * 2, u });
  circ(cx - 170, cy - 80, 8, { fill: '#fff', stroke: '#fff' });

  // Arc arrow for shutter motion
  if (u >= 0.8) {
    const arcPts = [];
    for (let a = 0; a <= sRad; a += 0.1) {
      arcPts.push([cx - 170 - Math.sin(a) * 40, cy - 80 + Math.cos(a) * sLen]);
    }
    if (arcPts.length > 1) line(arcPts, { w: LW.hair, dash: 'hidden', u });
  }

  // Dimensions
  dim([cx - 160, cy + 160], [cx + 160, cy + 160], 0, 'f = 380 mm', { u, size: 24 });

  // Balloons
  balloon([cx + 5, cy - 50], '04', 'DOUBLET ACHROMATIQUE', { side: 'right', u, len: 140 });
  balloon([cx - 170, cy + 20], '05', 'RANA MANUELLE', { side: 'left', u, len: 130 });

  // Subtitle text
  text('FIG. 2 · OBJECTIF CHEVALIER f/14', cx - 220, cy + 230, { size: 34, font: FONT.hand, ls: 4, u });
  text('DOUBLET CROWN & FLINT ANTI-ABERRATION', cx - 220, cy + 265, { size: 18, font: FONT.tech, ls: 2, u });
}

// ─────────────────────────────────────────────────────────────
// FIG. 3 · OPTICAL RAY-TRACING & THE CLIMAX SENSITIZED PLATE
// ─────────────────────────────────────────────────────────────
export function drawFig3(u = 1, exposeProg = 0) {
  if (u <= 0) return;
  const cx = 1100, cy = 2580;

  // Optical Axis
  line([[cx - 650, cy], [cx + 650, cy]], { w: LW.hair, dash: 'center', u });

  // Lens Element (Center Aperture Point: cx - 180, cy)
  const apX = cx - 180;
  // Lens profile
  solid([[apX - 15, cy - 110], [apX + 15, cy - 110], [apX + 15, cy + 110], [apX - 15, cy + 110]], {
    w: LW.out, stroke: '#fff', fill: '#000', u
  });

  // Rear Whole Plate Cassette (Plaque entière: 164 x 216 mm)
  const plX = cx + 380;
  const plH = 260; // 216 mm at scale
  solid([[plX, cy - plH / 2], [plX + 30, cy - plH / 2], [plX + 30, cy + plH / 2], [plX, cy + plH / 2]], {
    w: LW.out, stroke: '#fff', fill: '#000', u
  });
  // Plate thickness (silver-plated copper)
  line([[plX + 6, cy - plH / 2], [plX + 6, cy + plH / 2]], { w: LW.det, c: '#E0E8F5', u });

  // Optical Ray Lines (Crossing & Inverting at Optical Center apX)
  // Ray 1: Top object ray -> passes lens top -> crosses center -> hits bottom of plate
  line([[apX - 450, cy - 180], [apX, cy - 90], [plX, cy + plH / 2 - 20]], {
    w: LW.thin, dash: 'phantom', c: '#ffffff', u
  });
  // Ray 2: Bottom object ray -> passes lens bottom -> crosses center -> hits top of plate
  line([[apX - 450, cy + 180], [apX, cy + 90], [plX, cy - plH / 2 + 20]], {
    w: LW.thin, dash: 'phantom', c: '#ffffff', u
  });
  // Ray 3 & 4: Central marginal rays
  line([[apX - 450, cy - 90], [apX, cy], [plX, cy + 45]], { w: LW.hair, dash: 'phantom', u });
  line([[apX - 450, cy + 90], [apX, cy], [plX, cy - 45]], { w: LW.hair, dash: 'phantom', u });

  // Dimensions
  dim([plX, cy - plH / 2], [plX, cy + plH / 2], 50, '216 mm', { u, size: 22 });
  dim([apX, cy + 170], [plX, cy + 170], 0, 'Tirage optique (f = 380 mm)', { u, size: 22 });

  // Balloons
  balloon([plX, cy - 80], '06', 'PLAQUE CUIVRE ARGENTÉ', { side: 'right', u, len: 140 });

  // Title
  text('FIG. 3 · TRACÉ OPTIQUE & INVERSION DE L\'IMAGE', cx - 350, cy + 240, { size: 36, font: FONT.hand, ls: 4, u });
  text('PROJECTION PINHOLE SUR COUCHE D\'IODURE D\'ARGENT (AgI)', cx - 350, cy + 275, { size: 20, font: FONT.tech, ls: 2, u });

  // ─────────────────────────────────────────────────────────────
  // THE ONE REAL THING: LATENT IMAGE EXPOSURE (CLIMAX)
  // At the rear plate, light manifests a glowing photograph of Le Gras rooftop!
  // ─────────────────────────────────────────────────────────────
  if (exposeProg > 0.01) {
    g.save();
    const [sx, sy] = S(plX - 110, cy);
    const alpha = exposeProg;
    g.globalAlpha = alpha;

    // Soft glowing exposure rect on plate
    const gw = 180 * cam.z, gh = 240 * cam.z;
    const gx = sx - gw / 2, gy = sy - gh / 2;

    // Glowing border
    g.fillStyle = 'rgba(235, 245, 255, 0.18)';
    g.fillRect(gx, gy, gw, gh);

    // Latent Image Silhouettes (Inverted historical rooftop & window)
    g.strokeStyle = '#ffffff';
    g.fillStyle = '#ffffff';
    g.lineWidth = 2 * cam.z;

    // Inverted roof gable
    g.beginPath();
    g.moveTo(gx + 20 * cam.z, gy + gh - 40 * cam.z);
    g.lineTo(gx + 60 * cam.z, gy + 50 * cam.z);
    g.lineTo(gx + 120 * cam.z, gy + gh - 30 * cam.z);
    g.fill();

    // Pigeon tower silhouette
    g.fillRect(gx + 110 * cam.z, gy + 70 * cam.z, 35 * cam.z, 90 * cam.z);

    // Ethereal exposure rays radiating from plate
    for (let r = -3; r <= 3; r++) {
      g.strokeStyle = `rgba(255, 255, 255, ${0.4 * alpha})`;
      g.beginPath();
      g.moveTo(sx, sy + r * 25 * cam.z);
      g.lineTo(sx - 120 * cam.z, sy + r * 45 * cam.z);
      g.stroke();
    }

    g.restore();

    // Shadow on fx canvas
    f.save();
    const [fxs, fys] = S(plX - 100, cy);
    f.fillStyle = '#ff0000'; // R channel = shadow darkening on paper
    f.globalAlpha = alpha * 0.45;
    f.beginPath();
    f.ellipse(fxs + 20, fys + 40, 100 * cam.z, 140 * cam.z, 0, 0, Math.PI * 2);
    f.fill();
    f.restore();
  }
}
