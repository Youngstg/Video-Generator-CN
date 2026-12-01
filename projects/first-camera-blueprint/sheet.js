// sheet.js — Engineering drawing furniture for Chambre Noire Daguerréotype (1839)
import { g, f, S, line, rect, circ, text, LW, FONT, lw, cam, camMatrix } from './draw.js';

export const SW = 2200, SH = 3600;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function border(u = 1) {
  if (u <= 0) return;
  // Outer margin double rule
  line([[46, 46], [SW - 46, 46], [SW - 46, SH - 46], [46, SH - 46]], { w: LW.hair, closed: true, u });
  line([[80, 80], [SW - 80, 80], [SW - 80, SH - 80], [80, SH - 80]], { w: LW.out * 1.2, closed: true, u });

  // Grid coordinate ticks
  for (let i = 1; i < 6; i++) {
    const x = 80 + (SW - 160) * i / 6;
    line([[x, 46], [x, 80]], { w: LW.hair, u });
    line([[x, SH - 80], [x, SH - 46]], { w: LW.hair, u });
    text(String(i), x, 72, { size: 20, align: 'center', font: FONT.tech });
    text(String(i), x, SH - 56, { size: 20, align: 'center', font: FONT.tech });
  }
  for (let i = 1; i < 8; i++) {
    const y = 80 + (SH - 160) * i / 8;
    line([[46, y], [80, y]], { w: LW.hair, u });
    line([[SW - 80, y], [SW - 46, y]], { w: LW.hair, u });
    text('ABCDEFG'[i - 1], 62, y + 7, { size: 20, align: 'center', font: FONT.tech });
    text('ABCDEFG'[i - 1], SW - 62, y + 7, { size: 20, align: 'center', font: FONT.tech });
  }
}

export function header(u = 1) {
  if (u <= 0) return;
  text('CHAMBRE NOIRE DAGUERRÉOTYPE', 140, 220, { size: 84, font: FONT.hand, ls: 8, u });
  line([[140, 246], [1950, 246]], { w: LW.out, u });
  line([[140, 256], [1950, 256]], { w: LW.hair, u });
  text('BREVET D\'INVENTION // PREMIER APPAREIL PHOTOGRAPHIQUE DU MONDE', 142, 305, { size: 28, font: FONT.tech, ls: 4, u });
  text('MAISON ALPHONSE GIROUX & CIE · PARIS · 1839 // OPTIQUE PAR CHARLES CHEVALIER', 142, 345, { size: 22, font: FONT.tech, ls: 2, u });
}

export const TB = { x0: 1280, y0: SH - 520, x1: SW - 100, y1: SH - 100 };

export function titleBlock(o = {}) {
  const { x0, y0, x1, y1 } = TB, u = o.u ?? 1;
  if (u <= 0) return;
  const rows = [y0, y0 + 100, y0 + 180, y0 + 250, y0 + 330, y1];
  line([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { w: LW.out * 1.2, closed: true, u });
  for (let i = 1; i < rows.length; i++) line([[x0, rows[i]], [x1, rows[i]]], { w: LW.det, u });

  const cMid = x0 + 440, cS = x0 + 260;
  line([[cMid, rows[1]], [cMid, rows[2]]], { w: LW.det, u });
  line([[cS, rows[2]], [cS, rows[3]]], { w: LW.det, u });

  const lab = (s, x, y) => text(s, x + 12, y + 22, { size: 14, font: FONT.tech, u, ls: 1.5 });
  lab('TITRE DU BREVET', x0, rows[0]);
  lab('INVENTEURS', x0, rows[1]);
  lab('DATE OFFICIELLE', cMid, rows[1]);
  lab('NUMÉRO', x0, rows[2]);
  lab('ÉCHELLE', cS, rows[2]);
  lab('STATUT JURIDIQUE', x0, rows[3]);
  lab('SIGNATURE AUTORISÉE', x0, rows[4]);

  text('CHAMBRE DAGUERRÉOTYPE', x0 + 24, rows[0] + 75, { size: 44, font: FONT.hand, ls: 3, u });
  text('L. DAGUERRE & N. NIÉPCE', x0 + 24, rows[1] + 62, { size: 28, font: FONT.hand, u });
  text('19 AOÛT 1839', cMid + 24, rows[1] + 62, { size: 28, font: FONT.hand, u });
  text('DAG-1839-01', x0 + 24, rows[2] + 52, { size: 26, font: FONT.hand, u });
  text('1 : 2', cS + 24, rows[2] + 52, { size: 26, font: FONT.hand, u });
  text('DON AU MONDE (LIBRE DE DROITS)', x0 + 24, rows[3] + 60, { size: 30, font: FONT.tech, ls: 3, u });

  // Signature
  if ((o.sign ?? 1) > 0) {
    text('L. J. M. Daguerre', x0 + 80, rows[4] + 68, { size: 48, font: FONT.sign, u: o.sign ?? 1 });
  }
}

export const PARTS = [
  ['01', 'BOÎTE EXTÉRIEURE (CORPS)', 'NOYER MASSIF', '1'],
  ['02', 'TIROIR INTÉRIEUR GESER', 'ACAJOU', '1'],
  ['03', 'OBJECTIF ACHROMATIQUE f/14', 'LAITON, FLINT/CROWN', '1'],
  ['04', 'VIS DE RÉGLAGE MICROMÉTRIQUE', 'LAITON USINÉ', '1'],
  ['05', 'CHÂSSIS PORTE-PLAQUE 164×216', 'NOYER & VELOURS', '1'],
  ['06', 'PLAQUE SENSIBILISÉE (AgI)', 'CUIVRE ARGENTÉ', '1'],
  ['07', 'RANA PIVOTANTE MANUELLE', 'LAITON CISELÉ', '1']
];

export function partsList(u = 1) {
  if (u <= 0) return;
  const x0 = 1260, x1 = SW - 100, y0 = 1740, rh = 36, y1 = y0 + rh * (PARTS.length + 1);
  line([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { w: LW.det, closed: true, u });
  const cols = [x0 + 64, x1 - 260, x1 - 60];
  for (const c of cols) line([[c, y0], [c, y1]], { w: LW.hair, u });
  for (let i = 1; i <= PARTS.length; i++) line([[x0, y0 + rh * i], [x1, y0 + rh * i]], { w: LW.hair, u });

  text('NOMENCLATURE DES PIÈCES', x0, y0 - 16, { size: 24, font: FONT.tech, ls: 2, u });
  const hy = y0 + rh - 10;
  text('N°', x0 + 12, hy, { size: 15, font: FONT.tech, u });
  text('DESIGNATION', cols[0] + 12, hy, { size: 15, font: FONT.tech, u });
  text('MATERIAU', cols[1] + 12, hy, { size: 15, font: FONT.tech, u });
  text('QTE', cols[2] + 10, hy, { size: 15, font: FONT.tech, u });

  PARTS.forEach((r, i) => {
    const y = y0 + rh * (i + 2) - 10;
    text(r[0], x0 + 16, y, { size: 19, font: FONT.hand, u });
    text(r[1], cols[0] + 12, y, { size: 19, font: FONT.hand, u });
    text(r[2], cols[1] + 12, y, { size: 19, font: FONT.hand, u });
    text(r[3], cols[2] + 20, y, { size: 19, font: FONT.hand, u });
  });
}

export function notes(list, u = 1) {
  if (u <= 0) return;
  const x0 = 140, y0 = SH - 520;
  text('NOTES GÉNÉRALES', x0, y0, { size: 26, font: FONT.tech, ls: 3, u });
  line([[x0, y0 + 14], [x0 + 350, y0 + 14]], { w: LW.thin, u });
  const fixed = [
    'TOUTES LES COTES SONT EN MILLIMÈTRES.',
    'PROCÉDÉ LIBÉRÉ DE TOUT BREVET PAR L\'ÉTAT FRANÇAIS (DON AU MONDE).'
  ];
  let y = y0 + 58, n = 1;
  const all = [...fixed.map(s => [s, u]), ...list];
  for (const [s, uu] of all) {
    if (uu <= 0) { n++; continue; }
    text(n + '. ' + s.toUpperCase(), x0, y, { size: 22, font: FONT.hand, u: clamp(uu * 2) });
    y += 38;
    n++;
  }
}

// Red Stamp: strikes with deep crimson ink on the fx canvas (blue channel)
export function stamp(x, y, scale = 1, alpha = 1) {
  if (alpha <= 0) return;
  f.save();
  const [sx, sy] = S(x, y);
  f.translate(sx, sy);
  f.rotate(-0.08); // Slight organic stamp tilt
  f.scale(scale * cam.z, scale * cam.z);

  f.fillStyle = '#0000ff'; // Blue channel = stamp ink in paper shader
  f.strokeStyle = '#0000ff';
  f.globalAlpha = alpha;

  // Outer ellipse
  f.lineWidth = 14;
  f.beginPath();
  f.ellipse(0, 0, 260, 150, 0, 0, Math.PI * 2);
  f.stroke();

  // Inner ellipse
  f.lineWidth = 6;
  f.beginPath();
  f.ellipse(0, 0, 240, 130, 0, 0, Math.PI * 2);
  f.stroke();

  // Typography
  f.font = '700 32px "B612"';
  f.textAlign = 'center';
  f.textBaseline = 'middle';
  f.fillText('ACADÉMIE DES SCIENCES', 0, -65);

  f.font = '900 52px "B612"';
  f.fillText('BREVET D\'INVENTION', 0, 0);

  f.font = '700 30px "B612"';
  f.fillText('PARIS · 1839 · DON AU MONDE', 0, 68);

  f.restore();
}
