// The Microprocessor (CPU / Processor Centralis Digitalis), dorsal view of silicon die and substrate package.
// Built entirely from the burin engine, following the exact contract of Lemo-Opuscar engraving subjects.
// Contract: buildCpu({ x, y, s, seed }) -> { ink, regions, focus, center, s }
import * as B from '/styles/engraving/demo/engine/burin.js';
const { ring, clamp, hatch, outline, stroke, stipple, RNG, inPoly } = B;

const L = { x: -0.55, y: -0.62, z: 0.56 };
const LV = [L.x, L.y];

export function buildCpu({ x = 540, y = 720, s = 1.0, seed = 101 } = {}) {
  const ink = new B.Ink();
  const P = ([u, v]) => [x + u * s, y + v * s];

  // 1. Package Substrate: 270 x 280 mm equivalent with subtle alignment notches & corner chamfers
  const W_SUB = 250, H_SUB = 270, CH = 16;
  const subPts = [
    [-W_SUB + CH, -H_SUB], [W_SUB - CH, -H_SUB], [W_SUB, -H_SUB + CH],
    [W_SUB, -20], [W_SUB - 10, -10], [W_SUB - 10, 10], [W_SUB, 20], // side alignment notch
    [W_SUB, H_SUB - CH], [W_SUB - CH, H_SUB], [-W_SUB + CH, H_SUB],
    [-W_SUB, H_SUB - CH], [-W_SUB, 20], [-W_SUB + 10, 10], [-W_SUB + 10, -10], [-W_SUB, -20],
    [-W_SUB, -H_SUB + CH]
  ].map(P);
  const substrate = ring(subPts);

  // First cut by the burin (ol0) is the outer substrate rim
  ink.group('ol0');
  outline(ink, substrate.polys[0], { w: 2.6, light: LV, vary: 0.85, seed, run: 180 });

  // 2. Retention bezel / inner trace boundary
  const innerSubPts = [
    [-W_SUB + CH + 8, -H_SUB + 8], [W_SUB - CH - 8, -H_SUB + 8], [W_SUB - 8, -H_SUB + CH + 8],
    [W_SUB - 8, H_SUB - CH - 8], [W_SUB - CH - 8, H_SUB - 8], [-W_SUB + CH + 8, H_SUB - 8],
    [-W_SUB + 8, H_SUB - CH - 8], [-W_SUB + 8, -H_SUB + CH + 8]
  ].map(P);
  const innerSub = ring(innerSubPts);
  ink.group('ol');
  outline(ink, innerSub.polys[0], { w: 1.4, light: LV, seed: seed + 1 });

  // Outer SMD ceramic decoupling capacitor clusters on the substrate
  const capBlocks = [];
  const capLocations = [
    [-W_SUB + 24, -H_SUB + 24, 28, 14], [-W_SUB + 24, -H_SUB + 44, 28, 14],
    [W_SUB - 52, -H_SUB + 24, 28, 14], [W_SUB - 52, -H_SUB + 44, 28, 14],
    [-W_SUB + 24, H_SUB - 40, 28, 14], [-W_SUB + 24, H_SUB - 60, 28, 14],
    [W_SUB - 52, H_SUB - 40, 28, 14], [W_SUB - 52, H_SUB - 60, 28, 14]
  ];
  for (let i = 0; i < capLocations.length; i++) {
    const [cx, cy, cw, ch] = capLocations[i];
    const pts = [[cx, cy], [cx + cw, cy], [cx + cw, cy + ch], [cx, cy + ch]].map(P);
    const cb = ring(pts);
    capBlocks.push(cb);
    outline(ink, cb.polys[0], { w: 1.2, light: LV, seed: seed + 5 + i });
    // capacitor terminal lines
    stroke(ink, [[cx + 7, cy], [cx + 7, cy + ch]].map(P), 0.8);
    stroke(ink, [[cx + cw - 7, cy], [cx + cw - 7, cy + ch]].map(P), 0.8);
  }

  // 3. Central Silicon Die: 160 x 200 mm die outline
  const W_DIE = 150, H_DIE = 180;
  const diePts = [
    [-W_DIE, -H_DIE], [W_DIE, -H_DIE], [W_DIE, H_DIE], [-W_DIE, H_DIE]
  ].map(P);
  const die = ring(diePts);
  ink.group('ol');
  outline(ink, die.polys[0], { w: 2.4, light: LV, seed: seed + 2 });

  // Die inner edge bevel / shadow
  const dieInnerPts = [
    [-W_DIE + 4, -H_DIE + 4], [W_DIE - 4, -H_DIE + 4], [W_DIE - 4, H_DIE - 4], [-W_DIE + 4, H_DIE - 4]
  ].map(P);
  const dieInner = ring(dieInnerPts);
  outline(ink, dieInner.polys[0], { w: 1.0, light: LV, seed: seed + 3 });

  // 4. Internal Architecture: Cores, L3 Cache, and System Agent
  const coreBlocks = [];
  const cacheBlocks = [];
  const sysAgentBlocks = [];

  // Cores: 8 Performance Cores arranged in 2 columns (4 on Left, 4 on Right)
  const coreH = 36, coreW = 68;
  const coreCols = [-W_DIE + 14, W_DIE - 14 - coreW];
  for (let col = 0; col < 2; col++) {
    const cx0 = coreCols[col];
    for (let row = 0; row < 4; row++) {
      const cy0 = -H_DIE + 20 + row * 44;
      const pts = [[cx0, cy0], [cx0 + coreW, cy0], [cx0 + coreW, cy0 + coreH], [cx0, cy0 + coreH]].map(P);
      const cblk = ring(pts);
      coreBlocks.push(cblk);
      ink.group('ol');
      outline(ink, cblk.polys[0], { w: 1.2, light: LV, seed: seed + 20 + row * 2 + col });

      // Inside each core: ALU execution units, register file, and L2 cache slice
      // ALU / Execution cluster (upper 60%)
      const aluPts = [[cx0 + 4, cy0 + 4], [cx0 + coreW - 4, cy0 + 4], [cx0 + coreW - 4, cy0 + 22], [cx0 + 4, cy0 + 22]].map(P);
      stroke(ink, aluPts.concat([aluPts[0]]), 0.8);
      // Small ALU sub-pipes
      for (let p = 1; p < 4; p++) {
        const px = cx0 + 4 + p * (coreW - 8) / 4;
        stroke(ink, [[px, cy0 + 5], [px, cy0 + 21]].map(P), 0.7);
      }
      // L2 cache block in lower 40%
      const l2Pts = [[cx0 + 4, cy0 + 25], [cx0 + coreW - 4, cy0 + 25], [cx0 + coreW - 4, cy0 + coreH - 4], [cx0 + 4, cy0 + coreH - 4]].map(P);
      stroke(ink, l2Pts.concat([l2Pts[0]]), 0.7);
    }
  }

  // L3 Shared Cache Matrix: Central spine running vertically between core columns
  const l3W = 44;
  const l3X = -l3W / 2;
  for (let slice = 0; slice < 4; slice++) {
    const sy0 = -H_DIE + 20 + slice * 44;
    const pts = [[l3X, sy0], [l3X + l3W, sy0], [l3X + l3W, sy0 + coreH], [l3X, sy0 + coreH]].map(P);
    const sblk = ring(pts);
    cacheBlocks.push(sblk);
    ink.group('ol');
    outline(ink, sblk.polys[0], { w: 1.1, light: LV, seed: seed + 40 + slice });

    // Cache matrix cell density lines (SRAM array grid)
    for (let l = 1; l < 5; l++) {
      const ly = sy0 + (coreH / 5) * l;
      stroke(ink, [[l3X + 3, ly], [l3X + l3W - 3, ly]].map(P), 0.6, { taper: 2 });
    }
  }

  // System Agent & Integrated Memory Controller (Lower Section of Silicon Die)
  const saY = -H_DIE + 20 + 4 * 44 + 6;
  const saH = H_DIE - 16 - saY;
  const saPts = [[-W_DIE + 14, saY], [W_DIE - 14, saY], [W_DIE - 14, saY + saH], [-W_DIE + 14, saY + saH]].map(P);
  const sysAgent = ring(saPts);
  sysAgentBlocks.push(sysAgent);
  ink.group('ol');
  outline(ink, sysAgent.polys[0], { w: 1.3, light: LV, seed: seed + 50 });

  // Memory controller channel dividers & PCIe 5.0 root complex traces
  for (let ch = 1; ch < 4; ch++) {
    const mx = -W_DIE + 14 + ch * (2 * W_DIE - 28) / 4;
    stroke(ink, [[mx, saY + 4], [mx, saY + saH - 4]].map(P), 0.9);
  }
  // High-speed PHY trace bus lines
  for (let bus = 1; bus < 6; bus++) {
    const by = saY + 6 + bus * (saH - 12) / 6;
    stroke(ink, [[-W_DIE + 18, by], [W_DIE - 18, by]].map(P), 0.65);
  }

  // 5. Engraving Hatch Passes: h1, h2, h3
  // h1: First hatch pass on substrate, cores, and die perimeter
  ink.group('h1');
  hatch(ink, substrate.polys, { angle: -Math.PI / 4, spacing: 6.8 * s, light: LV, dark: 0.8, w: 0.9, wScale: 0.25, seed: seed + 60 });
  for (const cb of coreBlocks) {
    hatch(ink, cb.polys, { angle: Math.PI / 4, spacing: 3.8 * s, light: LV, dark: 0.65, w: 0.85, wScale: 0.2, seed: seed + 70 });
  }

  // h2: Cross-hatch pass for depth (die borders, L3 cache, system agent)
  ink.group('h2');
  for (const c of cacheBlocks) {
    hatch(ink, c.polys, { angle: 0, spacing: 3.2 * s, light: LV, dark: 0.7, w: 0.8, wScale: 0.2, seed: seed + 80 });
  }
  for (const sa of sysAgentBlocks) {
    hatch(ink, sa.polys, { angle: Math.PI / 2, spacing: 4.5 * s, light: LV, dark: 0.75, w: 0.85, wScale: 0.2, seed: seed + 90 });
  }

  // h3: Micro stipple shading representing billion-transistor lithography
  const stipplePts = [];
  const rng = RNG(seed + 99);
  for (let i = 0; i < 480; i++) {
    const px = rng() * (2 * W_DIE - 30) - (W_DIE - 15);
    const py = rng() * (2 * H_DIE - 30) - (H_DIE - 15);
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
    cache: mk(cacheBlocks),
    sysagent: mk(sysAgentBlocks),
    caps: mk(capBlocks)
  };

  // Magnification focus points for Roundels
  const focus = {
    cores: { x: P([-W_DIE + 48, -H_DIE + 42])[0], y: P([-W_DIE + 48, -H_DIE + 42])[1], r: 46 * s },
    cache: { x: P([0, -H_DIE + 86])[0], y: P([0, -H_DIE + 86])[1], r: 42 * s },
    sysagent: { x: P([0, saY + saH / 2])[0], y: P([0, saY + saH / 2])[1], r: 46 * s }
  };

  return { ink, regions, focus, center: [x, y], s };
}
