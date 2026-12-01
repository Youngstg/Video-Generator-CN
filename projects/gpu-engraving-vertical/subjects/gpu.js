// The Graphics Processing Unit (GPU / Processor Graphicus), dorsal view of silicon die and interposer.
// Built entirely from the burin engine, following the exact contract of Lemo-Opuscar engraving subjects.
// Contract: buildGpu({ x, y, s, seed }) -> { ink, regions, focus, center, s }
import * as B from '/styles/engraving/demo/engine/burin.js';
const { ring, clamp, hatch, outline, stroke, stipple, RNG, noise2, inPoly } = B;

const L = { x: -0.55, y: -0.62, z: 0.56 };
const LV = [L.x, L.y];

export function buildGpu({ x = 960, y = 590, s = 1.0, seed = 42 } = {}) {
  const ink = new B.Ink();
  const P = ([u, v]) => [x + u * s, y + v * s];

  // 1. Package Substrate: 440 x 440 mm equivalent with chamfered corners
  const W_SUB = 260, H_SUB = 260, CH = 18;
  const subPts = [
    [-W_SUB + CH, -H_SUB], [W_SUB - CH, -H_SUB], [W_SUB, -H_SUB + CH],
    [W_SUB, H_SUB - CH], [W_SUB - CH, H_SUB], [-W_SUB + CH, H_SUB],
    [-W_SUB, H_SUB - CH], [-W_SUB, -H_SUB + CH]
  ].map(P);
  const substrate = ring(subPts);

  // First line cut by the burin (ol0) is the outer substrate rim
  ink.group('ol0');
  outline(ink, substrate.polys[0], { w: 2.6, light: LV, vary: 0.85, seed, run: 180 });

  // 2. Secondary retention border
  const innerSubPts = [
    [-W_SUB + CH + 8, -H_SUB + 8], [W_SUB - CH - 8, -H_SUB + 8], [W_SUB - 8, -H_SUB + CH + 8],
    [W_SUB - 8, H_SUB - CH - 8], [W_SUB - CH - 8, H_SUB - 8], [-W_SUB + CH + 8, H_SUB - 8],
    [-W_SUB + 8, H_SUB - CH - 8], [-W_SUB + 8, -H_SUB + CH + 8]
  ].map(P);
  const innerSub = ring(innerSubPts);
  ink.group('ol');
  outline(ink, innerSub.polys[0], { w: 1.4, light: LV, seed: seed + 1 });

  // 3. Central Silicon Die: 170 x 180 rectangle
  const W_DIE = 150, H_DIE = 160;
  const diePts = [
    [-W_DIE, -H_DIE], [W_DIE, -H_DIE], [W_DIE, H_DIE], [-W_DIE, H_DIE]
  ].map(P);
  const die = ring(diePts);
  ink.group('ol');
  outline(ink, die.polys[0], { w: 2.2, light: LV, seed: seed + 2 });

  // Die bevel shadow / chamfer
  const dieShadowPts = [
    [-W_DIE + 4, -H_DIE + 4], [W_DIE - 4, -H_DIE + 4], [W_DIE - 4, H_DIE - 4], [-W_DIE + 4, H_DIE - 4]
  ].map(P);
  const dieInner = ring(dieShadowPts);
  outline(ink, dieInner.polys[0], { w: 1.0, light: LV, seed: seed + 3 });

  // 4. Memory Stacks (HBM): 4 flanking rectangular stacks on the interposer
  const hbmBlocks = [];
  const hbmCoords = [
    [-W_DIE - 56, -70, 42, 60],
    [-W_DIE - 56, 10, 42, 60],
    [W_DIE + 14, -70, 42, 60],
    [W_DIE + 14, 10, 42, 60]
  ];
  for (let idx = 0; idx < hbmCoords.length; idx++) {
    const [bx, by, bw, bh] = hbmCoords[idx];
    const pts = [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]].map(P);
    const blk = ring(pts);
    hbmBlocks.push(blk);
    ink.group('ol');
    outline(ink, blk.polys[0], { w: 1.5, light: LV, seed: seed + 10 + idx });
    // Micro layer lines inside each HBM stack
    for (let layer = 1; layer < 6; layer++) {
      const ly = by + (bh / 6) * layer;
      stroke(ink, [[bx + 3, ly], [bx + bw - 3, ly]].map(P), 0.9, { taper: 4 });
    }
  }

  // 5. Internal Die Architecture: Core array (ALUs / SMs) & Crossbar Cache
  const coreBlocks = [];
  const tensorBlocks = [];
  // GPC Clusters: 4 rows x 2 columns of cluster grids
  for (let col = 0; col < 2; col++) {
    const cx0 = col === 0 ? -W_DIE + 16 : 14;
    const cw = W_DIE - 30;
    for (let row = 0; row < 4; row++) {
      const cy0 = -H_DIE + 18 + row * 34;
      const ch = 28;
      const pts = [[cx0, cy0], [cx0 + cw, cy0], [cx0 + cw, cy0 + ch], [cx0, cy0 + ch]].map(P);
      const cblk = ring(pts);
      coreBlocks.push(cblk);
      ink.group('ol');
      outline(ink, cblk.polys[0], { w: 1.1, light: LV, seed: seed + 20 + row * 2 + col });

      // Inside each SM: individual ALU and Tensor sub-units
      for (let u = 0; u < 6; u++) {
        const ux = cx0 + 4 + u * (cw - 8) / 6;
        const uw = (cw - 8) / 6 - 3;
        const upts = [[ux, cy0 + 3], [ux + uw, cy0 + 3], [ux + uw, cy0 + ch - 3], [ux, cy0 + ch - 3]].map(P);
        const ublk = ring(upts);
        if (u % 2 === 0) tensorBlocks.push(ublk);
        stroke(ink, [[ux, cy0 + 3], [ux + uw, cy0 + 3], [ux + uw, cy0 + ch - 3], [ux, cy0 + ch - 3], [ux, cy0 + 3]].map(P), 0.7);
      }
    }
  }

  // Central Interconnect Backbone (L2 Cache Bus down the center)
  const l2Pts = [[-10, -H_DIE + 14], [10, -H_DIE + 14], [10, H_DIE - 14], [-10, H_DIE - 14]].map(P);
  const l2Bus = ring(l2Pts);
  ink.group('ol');
  outline(ink, l2Bus.polys[0], { w: 1.3, light: LV, seed: seed + 40 });

  // 6. Engraving Hatching Passes (h1, h2, h3)
  // Substrate hatch (fine background grid tone)
  const subTone = (px, py) => {
    const u = (px - x) / s, v = (py - y) / s;
    const dist = Math.hypot(u, v) / 320;
    return clamp(0.18 + 0.35 * dist + 0.15 * noise2(px / 30, py / 30, seed));
  };
  ink.group('h1');
  hatch(ink, substrate.polys, {
    angle: 0.785, // 45 degrees
    spacing: 3.8,
    tone: subTone,
    thr: 0.15,
    wMax: 1.3,
    seed: seed + 50,
    excl: [die.polys[0], ...hbmBlocks.map(b => b.polys[0])]
  });

  ink.group('h2');
  hatch(ink, substrate.polys, {
    angle: -0.785, // Cross-hatch 90 deg opposing
    spacing: 4.4,
    tone: subTone,
    thr: 0.48,
    wMax: 0.95,
    seed: seed + 51,
    excl: [die.polys[0], ...hbmBlocks.map(b => b.polys[0])]
  });

  // Die Compute Cores Hatch (dense rectilinear micro-traces)
  const coreTone = (px, py) => {
    const v = (py - y) / s;
    return clamp(0.35 + 0.4 * Math.sin(v * 0.18) ** 2);
  };
  ink.group('h1');
  for (const cb of coreBlocks) {
    hatch(ink, cb.polys, { angle: 0.0, spacing: 2.8, tone: coreTone, thr: 0.2, wMax: 1.1, seed: seed + 60 });
  }

  ink.group('h2');
  for (const cb of coreBlocks) {
    hatch(ink, cb.polys, { angle: 1.57, spacing: 3.4, tone: coreTone, thr: 0.52, wMax: 0.85, seed: seed + 61 });
  }

  // Deep shadow in L2 bus and HBM interfaces (h3 deep darks)
  ink.group('h3');
  hatch(ink, l2Bus.polys, { angle: 0.785, spacing: 2.4, tone: () => 0.85, thr: 0.4, wMax: 1.0, seed: seed + 70 });
  for (const hb of hbmBlocks) {
    hatch(ink, hb.polys, { angle: -0.6, spacing: 3.0, tone: () => 0.65, thr: 0.35, wMax: 0.9, seed: seed + 71 });
  }

  // Micro pin stippling on the outer perimeter
  const stipplePts = [];
  const Rstip = RNG(seed + 80);
  for (let i = 0; i < 90; i++) {
    const side = i % 4;
    let px, py;
    if (side === 0) { px = -W_SUB + 14 + Rstip() * (2 * W_SUB - 28); py = -H_SUB + 12 + Rstip() * 12; }
    else if (side === 1) { px = W_SUB - 24 + Rstip() * 12; py = -H_SUB + 14 + Rstip() * (2 * H_SUB - 28); }
    else if (side === 2) { px = -W_SUB + 14 + Rstip() * (2 * W_SUB - 28); py = H_SUB - 24 + Rstip() * 12; }
    else { px = -W_SUB + 12 + Rstip() * 12; py = -H_SUB + 14 + Rstip() * (2 * H_SUB - 28); }
    stipplePts.push(P([px, py]));
  }
  ink.group('h3');
  for (const pt of stipplePts) {
    stroke(ink, [pt, [pt[0] + 0.8, pt[1] + 0.8]], 0.85);
  }

  // Regions for transparent watercolor wash hand-laid layer
  const mk = list => {
    const p = new Path2D();
    for (const sh of list) p.addPath(sh.path);
    return { path: p, polys: list.flatMap(sh => sh.polys), bbox: B.bboxOf(list.flatMap(sh => sh.polys)) };
  };

  const regions = {
    substrate: mk([substrate]),
    die: mk([die]),
    cores: mk(coreBlocks),
    tensor: mk(tensorBlocks),
    vram: mk(hbmBlocks),
    bus: mk([l2Bus])
  };

  // Magnification focus points for Roundels
  const focus = {
    cores: { x: P([-60, -60])[0], y: P([-60, -60])[1], r: 48 * s },
    tensor: { x: P([65, 40])[0], y: P([65, 40])[1], r: 42 * s },
    vram: { x: P([-W_DIE - 35, 40])[0], y: P([-W_DIE - 35, 40])[1], r: 40 * s }
  };

  return { ink, regions, focus, center: [x, y], s };
}
