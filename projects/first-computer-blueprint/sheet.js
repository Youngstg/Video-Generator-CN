// sheet.js — Engineering drawing furniture for Colossus Mark I (1943)
import { g, f, S, line, rect, circ, text, LW, FONT, lw, cam, camMatrix } from './draw.js';

export const SW = 2200, SH = 3600;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function border(u = 1) {
  if (u <= 0) return;
  // Outer margin double rule
  line([[46, 46], [SW - 46, 46], [SW - 46, SH - 46], [46, SH - 46]], { w: LW.hair, closed: true, u });
  line([[66, 66], [SW - 66, 66], [SW - 66, SH - 66], [66, SH - 66]], { w: LW.out, closed: true, u });

  // Grid tick marks (Zone coordinates A–G, 1–6)
  const cols = 6, rows = 7;
  const colW = (SW - 132) / cols;
  const rowH = (SH - 132) / rows;

  for (let i = 1; i < cols; i++) {
    const x = 66 + i * colW;
    line([[x, 46], [x, 66]], { w: LW.thin, u });
    line([[x, SH - 66], [x, SH - 46]], { w: LW.thin, u });
    text(String(i), x - colW / 2, 58, { size: 14, font: FONT.tech, align: 'center', u });
    text(String(i), x - colW / 2, SH - 52, { size: 14, font: FONT.tech, align: 'center', u });
  }
  text(String(cols), SW - 66 - colW / 2, 58, { size: 14, font: FONT.tech, align: 'center', u });
  text(String(cols), SW - 66 - colW / 2, SH - 52, { size: 14, font: FONT.tech, align: 'center', u });

  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  for (let j = 0; j < rows; j++) {
    const y = 66 + (j + 0.5) * rowH;
    text(letters[j], 54, y, { size: 14, font: FONT.tech, align: 'center', u });
    text(letters[j], SW - 54, y, { size: 14, font: FONT.tech, align: 'center', u });
    if (j > 0) {
      const yLine = 66 + j * rowH;
      line([[46, yLine], [66, yLine]], { w: LW.thin, u });
      line([[SW - 66, yLine], [SW - 46, yLine]], { w: LW.thin, u });
    }
  }
}

export function header(u = 1) {
  if (u <= 0) return;
  text('COLOSSUS MARK I // BLETCHLEY PARK', 140, 220, { size: 80, font: FONT.hand, ls: 6, u });
  line([[140, 246], [1950, 246]], { w: LW.out, u });
  line([[140, 256], [1950, 256]], { w: LW.hair, u });
  text('TOP SECRET · PREMIER CALCULATEUR ÉLECTRONIQUE NUMÉRIQUE DU MONDE · 1943', 142, 305, { size: 28, font: FONT.tech, ls: 4, u });
  text('POST OFFICE RESEARCH STATION (DOLLIS HILL) // T. H. FLOWERS & M. NEWMAN // CIBLE: LORENZ SZ42', 142, 345, { size: 22, font: FONT.tech, ls: 2, u });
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
  lab('TITRE DU DOSSIER', x0, rows[0]);
  lab('INGÉNIEUR EN CHEF', x0, rows[1]);
  lab('DATE OFFICIELLE', cMid, rows[1]);
  lab('CODE OPERATION', x0, rows[2]);
  lab('ÉCHELLE', cS, rows[2]);
  lab('CLASSIFICATION DE SÉCURITÉ', x0, rows[3]);
  lab('SIGNATURE D\'APPROBATION', x0, rows[4]);

  text('CALCULATEUR COLOSSUS MK.1', x0 + 24, rows[0] + 75, { size: 40, font: FONT.hand, ls: 3, u });
  text('THOMAS "TOMMY" FLOWERS', x0 + 24, rows[1] + 62, { size: 28, font: FONT.hand, u });
  text('8 DÉCEMBRE 1943', cMid + 24, rows[1] + 62, { size: 28, font: FONT.hand, u });
  text('ULTRA-COL-43', x0 + 24, rows[2] + 52, { size: 26, font: FONT.hand, u });
  text('1 : 10', cS + 24, rows[2] + 52, { size: 26, font: FONT.hand, u });
  text('TOP SECRET // ULTRA (W. CHURCHILL)', x0 + 24, rows[3] + 60, { size: 30, font: FONT.tech, ls: 3, u });

  // Signature
  if ((o.sign ?? 1) > 0) {
    text('T. H. Flowers', x0 + 80, rows[4] + 68, { size: 48, font: FONT.sign, u: o.sign ?? 1 });
  }
}

export const PARTS = [
  ['01', 'LECTEUR OPTIQUE "BEDSTEAD"', 'ACIER & CELLULES Se', '1'],
  ['02', 'PITA PERFORASI 5-LUBANG (5.000 CAR/S)', 'KERTAS MINYAK TELEGRAF', '1'],
  ['03', 'RÂTELIER TUBES THERMIONIQUES EF36/6V6', 'KACA, NIKEL & TUNGSTEN', '1500'],
  ['04', 'CINCIN PENCACAH LOGIKA THYRATRON', 'TUBES GAS-FILLED GT1C', '60'],
  ['05', 'MATRICE GERBANG BOOLEAN AND/XOR', 'SIRKUIT KOPLING ANODA', '120'],
  ['06', 'SIMULATEUR ROUES DU LORENZ SZ42', 'MATRICE DE COMMUTATEURS', '12'],
  ['07', 'TELEPRINTER KELUARAN CREED 7B', 'MEKANIK CETAK CEPAT', '1']
];

export function partsList(u = 1) {
  if (u <= 0) return;
  const x0 = 1260, x1 = SW - 100, y0 = 1740, rh = 36, y1 = y0 + rh * (PARTS.length + 1);
  line([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { w: LW.det, closed: true, u });
  const cols = [x0 + 64, x1 - 260, x1 - 60];
  for (const c of cols) line([[c, y0], [c, y1]], { w: LW.hair, u });
  for (let i = 1; i <= PARTS.length; i++) line([[x0, y0 + rh * i], [x1, y0 + rh * i]], { w: LW.hair, u });

  text('NOMENCLATURE DES PIÈCES (ULTRA)', x0, y0 - 16, { size: 24, font: FONT.tech, ls: 2, u });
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
  text('NOTES GÉNÉRALES // DIRECTIVES ULTRA', x0, y0 - 16, { size: 24, font: FONT.tech, ls: 2, u });
  const defaultNotes = [
    '1. VITESSE DE TRANSPORT DE BANDE: 5.000 CARACTÈRES/SECONDE (48 KM/H).',
    '2. PUISSANCE ÉLECTRIQUE TOTALE: 8.5 KILOWATTS (CHAUFFAGE CATHODE PERMANENT).',
    '3. INTERCEPTION STRATÉGIQUE DES MESSAGES D\'ADOLF HITLER (D-DAY 1944).',
    '4. DESTRUCTION TOTALE DES PLANS ORDONNÉE PAR LE PREMIER MINISTRE (1945).'
  ];
  defaultNotes.forEach((n, i) => {
    text(n, x0 + 8, y0 + 32 + i * 36, { size: 18, font: FONT.tech, u });
  });

  if (list && list.length) {
    list.forEach((item, i) => {
      const ny = y0 + 32 + (defaultNotes.length + i) * 36;
      text(`${defaultNotes.length + i + 1}. ${item[0]}`, x0 + 8, ny, { size: 18, font: FONT.tech, u: item[1] ?? u });
    });
  }
}

// Verdict Stamp (Red ink on FX buffer via Blue channel)
export function stamp(x, y, scale = 1, alpha = 1) {
  if (alpha <= 0.01) return;
  f.save();
  const [sx, sy] = S(x, y);
  f.translate(sx, sy);
  f.rotate(-0.06); // Authentic slight crooked tilt
  f.scale(scale * cam.z, scale * cam.z);

  f.strokeStyle = '#0000ff'; // Blue channel = stamp ink in paper shader
  f.fillStyle = '#0000ff';
  f.globalAlpha = alpha;
  f.lineWidth = 10;

  // Double rectangular borders with rounded corners
  const w = 540, h = 180;
  f.strokeRect(-w / 2, -h / 2, w, h);
  f.lineWidth = 4;
  f.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);

  f.font = '700 24px "B612"';
  f.textAlign = 'center';
  f.letterSpacing = '6px';
  f.fillText('WAR CABINET · BLETCHLEY PARK', 0, -42);

  f.font = '900 48px "B612"';
  f.letterSpacing = '8px';
  f.fillText('TOP SECRET // ULTRA', 0, 8);

  f.font = '700 20px "B612"';
  f.letterSpacing = '4px';
  f.fillText('DESTROY BY ORDER OF W. CHURCHILL · 1945', 0, 52);

  f.restore();
}
