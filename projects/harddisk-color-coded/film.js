// Color-Coded Mechanism (Precise Mechanism) · Hard Disk Drive Anatomy
// 60.0s vertical film (1080x1920 @ 24 fps).
// Follows the rigorous Color-Coded Mechanism style:
//   - Warm paper ground #F3F0EA, neutral aluminum base #DDD8CF, ink lines #25282D
//   - Three subsystem dyes:
//       1. Spindle Motor & Platters (Energy / Rotation) -> Warm Yellow / Gold #E6B94F
//       2. Voice Coil Motor & Arm (Transmission / Kinematic Positioning) -> Mint / Grey-Green #79B09F
//       3. Slider Head & Air Bearing (Control / Sensor) -> Grey-Violet / Blue #8A97D4
//   - Accent Protagonist Action:
//       4. Magnetic Bit Flip (0 <-> 1) -> Crimson Red-Orange #E8472A
//   - Two-tone soft cel shading, own-color depth/normal outlines, section cut hatching, SVG leader lines.

import * as THREE from 'three';
import { makeOutline } from './film-outline.js';

THREE.ColorManagement.enabled = false;

const W = 1080, H = 1920, PR = 2, TAU = Math.PI * 2;
const deg = d => d * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const ei = u => u * u * u;

export const PAL = {
  paper: '#F3F0EA',
  neutral: '#DDD8CF',
  ink: '#25282D',
  grey: '#7A756D',
  mid: '#6F6A62',
  power: '#E6B94F',     // System 1: Spindle & Platters (Gold)
  trans: '#79B09F',     // System 2: Voice Coil Motor & Arm (Mint)
  reg: '#8A97D4',       // System 3: Slider Head (Violet/Blue)
  accent: '#E8472A',    // Accent: Magnetic Bit Flip (Crimson)
  floor: '#E7E2D9',
  copper: '#D97746',
  magnet: '#556970',
};

// ───────────────────────── Renderer & Scene ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR);
renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 1, 500);

// ───────────────────────── Shaders: Cel + Dye Front + Section Hatching ─────────────────────────
const LIGHT = new THREE.Vector3(-0.45, 1.0, 0.45).normalize();
const lightView = { value: new THREE.Vector3() };

const VS = `
  #include <clipping_planes_pars_vertex>
  varying vec3 vN;
  varying vec3 vW;
  void main(){
    vN = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

const FS = `
  #include <clipping_planes_pars_fragment>
  uniform vec3 colA, colB, Ld, O;
  uniform float R, cut;
  uniform vec4 P1, P2;
  uniform vec3 hatchU;
  varying vec3 vN;
  varying vec3 vW;

  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.32, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(0.80, 0.80, 0.86) * mix(0.90, 1.0, deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + 0.015, vec3(1.0)), smoothstep(0.85, 0.97, d) * 0.6);
  }

  void main(){
    #include <clipping_planes_fragment>
    float dd = distance(vW, O);
    float k = 1.0 - smoothstep(R - 0.05, R + 0.05, dd);
    float rim = smoothstep(R - 0.55, R - 0.04, dd) * k;
    vec3 col = mix(colA, colB, k);
    col = mix(col, min(colB * 1.10 + 0.10, vec3(1.0)), rim * 0.55);
    vec3 n = normalize(vN);

    if (!gl_FrontFacing) {
      if (cut > 0.5) {
        vec3 rd = normalize(vW - cameraPosition);
        float best = 1e9;
        vec3 hp = vW;
        for (int i = 0; i < 2; i++) {
          vec4 P = (i == 0) ? P1 : P2;
          vec4 Q = (i == 0) ? P2 : P1;
          float dn = dot(P.xyz, rd);
          if (abs(dn) < 1e-4) continue;
          float s = -(dot(P.xyz, cameraPosition) + P.w) / dn;
          vec3 p = cameraPosition + rd * s;
          if (s > 0.0 && dot(Q.xyz, p) + Q.w > -1e-3 && s < best) {
            best = s;
            hp = p;
          }
        }
        float u = length(hp.xz - hatchU.xz) + hp.y;
        float f = abs(fract(u / 0.22) - 0.5);
        float line = 1.0 - smoothstep(0.12, 0.20, f);
        vec3 base = mix(col, vec3(1.0), 0.18);
        gl_FragColor = vec4(mix(base, col * 0.55, line * 0.85), 1.0);
        return;
      }
      n = -n;
    }
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.0);
  }
`;

function cutSet() {
  const P1 = new THREE.Plane(), P2 = new THREE.Plane();
  return {
    planes: [P1, P2],
    P1, P2,
    u: {
      P1: { value: new THREE.Vector4() },
      P2: { value: new THREE.Vector4() },
      hatchU: { value: new THREE.Vector3() },
    },
    nm: new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, clippingPlanes: [P1, P2], clipIntersection: true }),
  };
}

const CUT = { A: cutSet() };

function setWedge(cs, axis, centre, open) {
  const { P1, P2, u } = cs;
  if (open < 1e-4) {
    P1.set(new THREE.Vector3(0, 1, 0), 1e4);
    P2.set(new THREE.Vector3(0, 1, 0), 1e4);
  } else {
    const a1 = centre - open / 2, a2 = centre + open / 2, c = new THREE.Vector3(axis[0], 0, axis[1]);
    P1.setFromNormalAndCoplanarPoint(new THREE.Vector3(-Math.cos(a1 + Math.PI / 2), 0, -Math.sin(a1 + Math.PI / 2)), c);
    P2.setFromNormalAndCoplanarPoint(new THREE.Vector3(-Math.cos(a2 - Math.PI / 2), 0, -Math.sin(a2 - Math.PI / 2)), c);
  }
  u.P1.value.set(P1.normal.x, P1.normal.y, P1.normal.z, P1.constant);
  u.P2.value.set(P2.normal.x, P2.normal.y, P2.normal.z, P2.constant);
  u.hatchU.value.set(axis[0], 0, axis[1]);
}

const dyeU = {};
function dyeGroup(g, hexB, hexA = PAL.neutral) {
  if (!dyeU[g]) {
    dyeU[g] = {
      colA: { value: new THREE.Color(hexA) },
      colB: { value: new THREE.Color(hexB || hexA) },
      O: { value: new THREE.Vector3() },
      R: { value: -1.0 },
    };
  }
  return dyeU[g];
}

function createMaterial(g, hexB, clip, hexA) {
  const u = dyeGroup(g, hexB, hexA);
  const cs = clip ? CUT[clip] : null;
  return new THREE.ShaderMaterial({
    uniforms: { ...u, Ld: lightView, cut: { value: cs ? 1 : 0 }, ...(cs ? cs.u : CUT.A.u) },
    vertexShader: VS,
    fragmentShader: FS,
    side: THREE.DoubleSide,
    clipping: !!cs,
    clippingPlanes: cs ? cs.planes : null,
    clipIntersection: true,
  });
}

const nMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });

// ───────────────────────── 3D Model Registry ─────────────────────────
const root = new THREE.Group();
scene.add(root);
const parts = [];

function addPart(geo, sys, y = 0, xz = [0, 0], rotY = 0, id = '', opt = {}) {
  const m = new THREE.Mesh(geo);
  m.position.set(xz[0], y, xz[1]);
  m.rotation.y = rotY;
  m.userData = {
    sys,
    id,
    g: opt.g || sys,
    clip: opt.clip || '',
    hex: opt.hex || null,
  };
  root.add(m);
  parts.push(m);
  return m;
}

// ───────────────────────── Harddisk Geometry Builders ─────────────────────────
const cylGeo = (r, h, n = 48) => {
  const g = new THREE.CylinderGeometry(r, r, h, n);
  g.translate(0, h / 2, 0);
  return g;
};

const ringGeo = (rIn, rOut, h, n = 64) => {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: n });
  g.rotateX(-Math.PI / 2);
  return g;
};

const boxGeo = (w, h, d) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return g;
};

// Harddisk Centers & Layout Coordinates
const SPINDLE = [0, -3.2];     // Spindle motor & platters center
const PIVOT = [3.8, 3.4];       // Actuator pivot bearing center
const STATOR = [3.8, 7.6];      // Voice coil magnet sector center

// 1. Base Casting Chassis
{
  const baseBox = boxGeo(14.0, 2.6, 20.0);
  addPart(baseBox, 'frame', -2.6, [0, 0], 0, 'base_chassis', { g: 'frame', hex: PAL.neutral });

  const platterWell = ringGeo(6.1, 6.7, 0.4, 64);
  addPart(platterWell, 'frame', 0.0, SPINDLE, 0, 'platter_well', { g: 'frame', hex: PAL.neutral });

  const actWall = boxGeo(0.5, 0.6, 6.0);
  addPart(actWall, 'frame', 0.0, [6.5, 3.0], 0, 'act_wall', { g: 'frame', hex: PAL.neutral });
}

// 2. Top Cover (with clipping cut)
const topCoverGroup = new THREE.Group();
root.add(topCoverGroup);
{
  const coverPlate = boxGeo(13.8, 0.15, 19.8);
  const mCover = addPart(coverPlate, 'frame', 0.4, [0, 0], 0, 'top_cover', { g: 'frame', hex: PAL.neutral, clip: 'A' });
  root.remove(mCover);
  topCoverGroup.add(mCover);

  const screwPos = [
    [-6.2, -9.2], [6.2, -9.2], [-6.2, 9.2], [6.2, 9.2],
    [-6.2, 0.0], [6.2, 0.0]
  ];
  for (const sp of screwPos) {
    const scrGeo = cylGeo(0.28, 0.12, 16);
    const mScr = addPart(scrGeo, 'frame', 0.55, sp, 0, 'cover_screw', { g: 'frame', hex: PAL.grey, clip: 'A' });
    root.remove(mScr);
    topCoverGroup.add(mScr);
  }
}

// 3. System 1: Spindle Motor & Platters (Energy / Rotation — #E6B94F Gold)
const spindleGroup = new THREE.Group();
spindleGroup.position.set(SPINDLE[0], 0, SPINDLE[1]);
root.add(spindleGroup);

const platterMeshes = [];
{
  const hub = cylGeo(1.6, 2.4, 48);
  const mHub = addPart(hub, 'power', 0.0, [0, 0], 0, 'spindle_hub', { g: 'spindle' });
  root.remove(mHub);
  spindleGroup.add(mHub);

  const platterHeights = [0.5, 1.1, 1.7];
  for (let i = 0; i < 3; i++) {
    const yP = platterHeights[i];
    const pGeo = ringGeo(1.6, 5.8, 0.08, 96);
    const mP = addPart(pGeo, 'power', yP, [0, 0], 0, `platter_${i}`, { g: 'spindle' });
    root.remove(mP);
    spindleGroup.add(mP);
    platterMeshes.push(mP);

    const trackGeo = ringGeo(3.0, 5.7, 0.01, 64);
    const mTr = addPart(trackGeo, 'power', yP + 0.085, [0, 0], 0, `platter_track_${i}`, { g: 'spindle' });
    root.remove(mTr);
    spindleGroup.add(mTr);

    if (i < 2) {
      const spGeo = ringGeo(1.6, 1.85, 0.52, 48);
      const mSp = addPart(spGeo, 'power', yP + 0.08, [0, 0], 0, `spacer_${i}`, { g: 'spindle' });
      root.remove(mSp);
      spindleGroup.add(mSp);
    }
  }

  const clampGeo = ringGeo(0.6, 2.1, 0.22, 48);
  const mClamp = addPart(clampGeo, 'power', 1.8, [0, 0], 0, 'platter_clamp', { g: 'spindle' });
  root.remove(mClamp);
  spindleGroup.add(mClamp);

  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * TAU;
    const sx = Math.cos(ang) * 1.35, sz = Math.sin(ang) * 1.35;
    const scGeo = cylGeo(0.18, 0.10, 12);
    const mSc = addPart(scGeo, 'power', 2.02, [sx, sz], 0, `clamp_scr_${k}`, { g: 'spindle' });
    root.remove(mSc);
    spindleGroup.add(mSc);
  }
}

// 4. System 2: Voice Coil Motor & Actuator Arm (Transmission / Kinematics — #79B09F Mint)
{
  const yokeBottom = boxGeo(3.8, 0.35, 4.2);
  addPart(yokeBottom, 'trans', 0.2, STATOR, deg(15), 'vcm_yoke_bot', { g: 'actuator', hex: PAL.magnet });

  const yokeTop = boxGeo(3.8, 0.35, 4.2);
  addPart(yokeTop, 'trans', 1.9, STATOR, deg(15), 'vcm_yoke_top', { g: 'actuator', hex: PAL.magnet });
}

// Actuator Pivot Group (rotates around PIVOT)
const actuatorPivot = new THREE.Group();
actuatorPivot.position.set(PIVOT[0], 0, PIVOT[1]);
root.add(actuatorPivot);

const headSliderGroup = new THREE.Group();
const bitCells = [];

{
  const brgGeo = cylGeo(0.75, 2.2, 32);
  const mBrg = addPart(brgGeo, 'trans', 0.2, [0, 0], 0, 'pivot_bearing', { g: 'actuator' });
  root.remove(mBrg);
  actuatorPivot.add(mBrg);

  const coilPlate = boxGeo(2.4, 0.22, 3.2);
  coilPlate.translate(0, 0, 2.0);
  const mCoilPlate = addPart(coilPlate, 'trans', 1.05, [0, 0], deg(15), 'vcm_coil_frame', { g: 'actuator' });
  root.remove(mCoilPlate);
  actuatorPivot.add(mCoilPlate);

  const copperCoil = ringGeo(0.8, 1.4, 0.16, 24);
  copperCoil.translate(0, 0, 2.0);
  const mCoil = addPart(copperCoil, 'trans', 1.10, [0, 0], deg(15), 'vcm_copper_coil', { g: 'actuator', hex: PAL.copper });
  root.remove(mCoil);
  actuatorPivot.add(mCoil);

  const armHeights = [0.54, 1.14, 1.74];
  for (let i = 0; i < 3; i++) {
    const yA = armHeights[i];
    const armShape = new THREE.Shape();
    armShape.moveTo(-0.4, 0);
    armShape.lineTo(-0.15, -5.4);
    armShape.lineTo(0.15, -5.4);
    armShape.lineTo(0.4, 0);
    armShape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.15, -1.2);
    hole.lineTo(-0.06, -4.2);
    hole.lineTo(0.06, -4.2);
    hole.lineTo(0.15, -1.2);
    hole.closePath();
    armShape.holes.push(hole);

    const armGeo = new THREE.ExtrudeGeometry(armShape, { depth: 0.10, bevelEnabled: false });
    armGeo.rotateX(-Math.PI / 2);
    const mArm = addPart(armGeo, 'trans', yA, [0, 0], 0, `arm_blade_${i}`, { g: 'actuator' });
    root.remove(mArm);
    actuatorPivot.add(mArm);

    const flexShape = new THREE.Shape();
    flexShape.moveTo(-0.15, -5.4);
    flexShape.lineTo(-0.08, -8.0);
    flexShape.lineTo(0.08, -8.0);
    flexShape.lineTo(0.15, -5.4);
    flexShape.closePath();

    const flexGeo = new THREE.ExtrudeGeometry(flexShape, { depth: 0.02, bevelEnabled: false });
    flexGeo.rotateX(-Math.PI / 2);
    const mFlex = addPart(flexGeo, 'trans', yA + 0.04, [0, 0], 0, `suspension_flex_${i}`, { g: 'actuator' });
    root.remove(mFlex);
    actuatorPivot.add(mFlex);
  }

  // 5. System 3: Slider Read/Write Head & Air Bearing (Sensor / Control — #8A97D4 Violet)
  headSliderGroup.position.set(0, 1.78, -8.0);
  actuatorPivot.add(headSliderGroup);

  const sliderGeo = boxGeo(0.36, 0.16, 0.48);
  const mSlider = addPart(sliderGeo, 'reg', 0.05, [0, 0], 0, 'slider_head', { g: 'head' });
  root.remove(mSlider);
  headSliderGroup.add(mSlider);

  const railLeft = boxGeo(0.08, 0.02, 0.44);
  const mRailL = addPart(railLeft, 'reg', 0.03, [-0.12, 0], 0, 'abs_rail_left', { g: 'head' });
  root.remove(mRailL);
  headSliderGroup.add(mRailL);

  const railRight = boxGeo(0.08, 0.02, 0.44);
  const mRailR = addPart(railRight, 'reg', 0.03, [0.12, 0], 0, 'abs_rail_right', { g: 'head' });
  root.remove(mRailR);
  headSliderGroup.add(mRailR);

  const gimbalGeo = boxGeo(0.44, 0.02, 0.58);
  const mGimbal = addPart(gimbalGeo, 'reg', 0.21, [0, 0], 0, 'gimbal_spring', { g: 'head' });
  root.remove(mGimbal);
  headSliderGroup.add(mGimbal);

  // 6. Accent Action: Microscopic PMR Magnetic Bits Track
  // Positioned directly on the platter surface (y = 0.02 relative to slider)
  const bitTrackGroup = new THREE.Group();
  bitTrackGroup.position.set(0, 0.02, 0.5);
  headSliderGroup.add(bitTrackGroup);

  for (let b = 0; b < 10; b++) {
    const zOffset = (b - 5) * 0.32;
    const bGeo = boxGeo(0.40, 0.04, 0.22);
    const initialHex = (b % 2 === 0) ? PAL.neutral : PAL.trans;
    const mBit = addPart(bGeo, 'accent', 0, [0, zOffset], 0, `bit_domain_${b}`, { g: 'accent', hex: initialHex });
    root.remove(mBit);
    bitTrackGroup.add(mBit);
    bitCells.push(mBit);
  }
}

// ───────────────────────── Material Assignment ─────────────────────────
const SYSCOL = {
  frame: PAL.neutral,
  power: PAL.power,
  trans: PAL.trans,
  reg: PAL.reg,
  accent: PAL.accent,
};

for (const m of parts) {
  const { sys, g, clip, hex } = m.userData;
  const targetCol = hex || SYSCOL[sys];
  m.material = createMaterial(g, targetCol, clip);
  m.userData.nm = clip ? CUT[clip].nm : nMat;
}

// ───────────────────────── Dye Propagation Setup ─────────────────────────
const ORIGINS = {
  spindle: new THREE.Vector3(SPINDLE[0], 1.2, SPINDLE[1]),
  actuator: new THREE.Vector3(PIVOT[0], 1.2, PIVOT[1]),
  head: new THREE.Vector3(PIVOT[0], 1.8, PIVOT[1] - 8.0),
  accent: new THREE.Vector3(PIVOT[0], 1.80, PIVOT[1] - 8.0),
};

const DYE_CONFIG = [
  { g: 'spindle', t0: 14.5, dur: 3.5, maxR: 8.5 },
  { g: 'actuator', t0: 26.5, dur: 3.5, maxR: 11.0 },
  { g: 'head', t0: 38.5, dur: 2.5, maxR: 3.5 },
  { g: 'accent', t0: 47.5, dur: 2.0, maxR: 3.0 },
];

for (const dz of DYE_CONFIG) {
  if (dyeU[dz.g]) {
    dyeU[dz.g].O.value.copy(ORIGINS[dz.g]);
  }
}

// ───────────────────────── Camera Path (Vertical 9:16) ─────────────────────────
// Hermite Spline camera keyframes across the 60.0s timeline
const CAM_KEYS = [
  // Scene 1: Overview & Cover Cutaway
  { t: 0.0,  el: 48, az: -25, d: 46, x: 1.5, y: 0.0, z: 0.0, ox: 0, oy: -100 },
  { t: 7.0,  el: 42, az: -30, d: 40, x: 1.5, y: 0.5, z: -0.5, ox: 0, oy: -80 },
  { t: 13.0, el: 38, az: -32, d: 36, x: 1.5, y: 0.8, z: -1.0, ox: 0, oy: -60 },

  // Scene 2: System 1: Spindle Motor & Platters (7,200 RPM rotation)
  { t: 15.0, el: 36, az: -35, d: 32, x: 0.5, y: 1.0, z: -2.5, ox: 0, oy: -40 },
  { t: 20.0, el: 32, az: -25, d: 28, x: 0.5, y: 1.0, z: -2.5, ox: 0, oy: -20 },
  { t: 25.5, el: 35, az: -15, d: 30, x: 1.0, y: 1.0, z: -2.0, ox: 0, oy: -30 },

  // Scene 3: System 2: Voice Coil Motor & Arm (400 G seeks)
  { t: 27.0, el: 40, az: 25, d: 24, x: 3.5, y: 1.2, z: 4.5, ox: 0, oy: -40 },
  { t: 32.0, el: 35, az: 35, d: 20, x: 3.5, y: 1.2, z: 3.5, ox: 0, oy: -20 },
  { t: 37.5, el: 30, az: 20, d: 18, x: 3.2, y: 1.2, z: 1.5, ox: 0, oy: -10 },

  // Scene 4: System 3: Slider Head & Air Bearing (3 nm flying height)
  { t: 39.0, el: 24, az: -35, d: 11.0, x: 4.6, y: 1.82, z: -4.5, ox: 0, oy: 10 },
  { t: 43.5, el: 18, az: -20, d: 8.0,  x: 4.6, y: 1.82, z: -4.5, ox: 0, oy: 20 },
  { t: 47.0, el: 14, az: -8,  d: 6.0,  x: 4.6, y: 1.82, z: -4.5, ox: 0, oy: 30 },

  // Scene 5: Climax: 1/50x Slow-Motion Macro Bit Flip (Accent Red)
  { t: 48.0, el: 32, az: 15, d: 5.0, x: 4.6, y: 1.82, z: -4.5, ox: 0, oy: -30 },
  { t: 51.5, el: 28, az: 25, d: 5.4, x: 4.6, y: 1.82, z: -4.5, ox: 0, oy: -30 },
  { t: 53.5, el: 34, az: -10, d: 12.0, x: 3.5, y: 1.5, z: -3.0, ox: 0, oy: -30 },

  // Scene 6: Pullback & Technical Title Block
  { t: 55.0, el: 48, az: -25, d: 42, x: 1.0, y: 0.6, z: 0.0, ox: 0, oy: -180 },
  { t: 60.0, el: 52, az: -26, d: 46, x: 1.0, y: 0.6, z: 0.0, ox: 0, oy: -190 },
];

function interpolateCam(t) {
  let i = 0;
  while (i < CAM_KEYS.length - 1 && CAM_KEYS[i + 1].t <= t) i++;
  if (i >= CAM_KEYS.length - 1) return CAM_KEYS[CAM_KEYS.length - 1];
  const k0 = CAM_KEYS[i], k1 = CAM_KEYS[i + 1];
  const u = ss(seg(t, k0.t, k1.t));
  return {
    el: k0.el + (k1.el - k0.el) * u,
    az: k0.az + (k1.az - k0.az) * u,
    d:  k0.d  + (k1.d  - k0.d) * u,
    x:  k0.x  + (k1.x  - k0.x) * u,
    y:  k0.y  + (k1.y  - k0.y) * u,
    z:  k0.z  + (k1.z  - k0.z) * u,
    ox: k0.ox + (k1.ox - k0.ox) * u,
    oy: k0.oy + (k1.oy - k0.oy) * u,
  };
}

function updateCamera(t) {
  const c = interpolateCam(t);
  const el = deg(c.el), az = deg(c.az);
  camera.position.set(
    c.x + c.d * Math.cos(el) * Math.sin(az),
    c.y + c.d * Math.sin(el),
    c.z + c.d * Math.cos(el) * Math.cos(az)
  );
  camera.lookAt(c.x, c.y, c.z);
  camera.setViewOffset(W, H, c.ox, c.oy, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
}

// 3D to 2D Screen projection helper
const scr = (xz, y) => {
  const v = new THREE.Vector3(xz[0], y, xz[1]).project(camera);
  return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
};

// ───────────────────────── Dynamic Mechanisms Kinematics ─────────────────────────
function getActuatorAngle(t) {
  // Realistic voice coil seek profile: rapid transients between tracks
  if (t < 25.5) return -0.15; // resting near middle track
  if (t < 37.5) {
    // Active seeking phase (rapid moves with 400 G acceleration profiles)
    const tRel = t - 26.5;
    const seek1 = ss(seg(tRel, 0.5, 1.2)) * 0.28;
    const seek2 = ss(seg(tRel, 2.0, 2.4)) * -0.42;
    const seek3 = ss(seg(tRel, 3.5, 3.9)) * 0.35;
    const seek4 = ss(seg(tRel, 5.0, 5.3)) * -0.22;
    const seek5 = ss(seg(tRel, 6.8, 7.2)) * 0.30;
    const seek6 = ss(seg(tRel, 8.5, 8.9)) * -0.18;
    return -0.15 + seek1 + seek2 + seek3 + seek4 + seek5 + seek6;
  }
  if (t < 54.0) {
    // Tracking fine alignment during macro bit flip
    return -0.10 + Math.sin(t * 1.5) * 0.01;
  }
  // Pullback return
  return -0.12;
}

// ───────────────────────── Outline Post-Process Pass ─────────────────────────
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);

// ───────────────────────── SVG Leaders & HTML Overlay ─────────────────────────
const svgLines = document.getElementById('lines');
const htmlOverlay = document.getElementById('html-overlay');

// Subtitles data from cues.json
const SUBTITLES = [
  { start: 1.80,  end: 13.71, text: "Mekanisme paling ekstrem: Piringan 120 km/jam & akselerasi 400 G." },
  { start: 15.21, end: 25.70, text: "Sistem 1: Piringan berputar 7.200 RPM menciptakan badai angin mikro." },
  { start: 27.20, end: 37.54, text: "Sistem 2: Voice coil magnetik menggerakkan lengan dalam milidetik." },
  { start: 39.04, end: 51.04, text: "Sistem 3: Head pembaca melayang 3 nanometer di atas bantalan udara." },
  { start: 52.54, end: 59.06, text: "Menyimpan triliunan data tanpa tabrakan. Sebentar, paham kan sekarang?" },
];

// Technical Callout Labels
const LABELS = [
  {
    id: 'spindle',
    name: 'SPINDLE MOTOR',
    spec: '7.200 RPM · 120 rev/s',
    note: 'Kecepatan piringan luar: 129 km/jam',
    col: PAL.power,
    tOn: 15.0,
    tOff: 26.0,
    getPos: () => SPINDLE,
    getY: () => 2.1,
    pin: [620, 520],
  },
  {
    id: 'vcm',
    name: 'VOICE COIL MOTOR',
    spec: 'AKSELERASI 400 G',
    note: 'Magnet Neodymium NdFeB · Seek < 8 ms',
    col: PAL.trans,
    tOn: 27.0,
    tOff: 38.0,
    getPos: () => STATOR,
    getY: () => 2.2,
    pin: [220, 680],
  },
  {
    id: 'slider',
    name: 'AIR BEARING SLIDER',
    spec: 'TINGGI TERBANG: 3.2 NM',
    note: 'Tekanan aerodinamis · Lebih tipis dari DNA',
    col: PAL.reg,
    tOn: 39.0,
    tOff: 52.0,
    getPos: () => [PIVOT[0] - 0.2, PIVOT[1] - 8.0],
    getY: () => 1.85,
    pin: [260, 540],
  },
  {
    id: 'bit',
    name: 'MAGNETIC BIT FLIP',
    spec: 'PMR FLIP: 0 → 1',
    note: 'Densitas: 1 Terabit / inch²',
    col: PAL.accent,
    tOn: 47.5,
    tOff: 53.5,
    getPos: () => [PIVOT[0], PIVOT[1] - 8.0],
    getY: () => 1.76,
    pin: [480, 480],
  },
];

function updateOverlay(t) {
  let svgContent = '';
  let htmlContent = '';

  // 1. Subtitle rendering (bottom left)
  const activeSub = SUBTITLES.find(s => t >= s.start && t <= s.end);
  if (activeSub && t < 53.5) {
    const fade = Math.min(ss(seg(t, activeSub.start, activeSub.start + 0.3)), 1 - ss(seg(t, activeSub.end - 0.3, activeSub.end)));
    htmlContent += `
      <div class="subs" style="opacity: ${fade}; left: 80px; bottom: 85px;">
        <div class="en" style="font-family:'Inter',sans-serif; font-size:24px; font-weight:600; color:#25282D; background:rgba(243,240,234,0.92); padding:10px 18px; border-left: 4px solid ${PAL.ink}; border-radius:2px;">
          ${activeSub.text}
        </div>
      </div>
    `;
  }

  // 2. Headings for each shot (Clean structured layout with NO overlapping)
  if (t >= 1.0 && t < 13.5) {
    const op = ss(seg(t, 1.2, 2.0)) * (1 - ss(seg(t, 12.5, 13.5)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:52px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">HARD DISK DRIVE</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:#6F6A62; margin-top:8px;">Tiga Sistem Mekanisme Presisi Tinggi</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">ARSITEKTUR FISIK & POTONGAN PENUTUP</div>
      </div>
    `;
  }

  if (t >= 14.5 && t < 26.0) {
    const op = ss(seg(t, 14.8, 15.5)) * (1 - ss(seg(t, 25.0, 26.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:52px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 01: ROTASI</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.power}; margin-top:8px;">Spindle Motor & Tiga Plat Kaca-Magnetik</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">DINAMIKA PUTARAN 7.200 RPM & ANGIN MIKRO</div>
      </div>
    `;
  }

  if (t >= 26.5 && t < 38.0) {
    const op = ss(seg(t, 26.8, 27.5)) * (1 - ss(seg(t, 37.0, 38.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:52px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 02: KINEMATIKA</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.trans}; margin-top:8px;">Voice Coil Actuator & Lengan E-Block</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">AKSELERASI 400 G & MAGNET NDFEB</div>
      </div>
    `;
  }

  if (t >= 38.5 && t < 47.0) {
    const op = ss(seg(t, 38.8, 39.5)) * (1 - ss(seg(t, 46.2, 47.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:52px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 03: SENSOR</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.reg}; margin-top:8px;">Slider Head & Bantalan Udara Aerodinamis</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">KETINGGIAN TERBANG: 3.2 NANOMETER</div>
      </div>
    `;
  }

  if (t >= 47.5 && t < 53.5) {
    const op = ss(seg(t, 47.8, 48.4)) * (1 - ss(seg(t, 52.8, 53.5)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:100px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:52px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">AKSI: REKAM DATA</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.accent}; margin-top:8px;">1/50× Slow-Motion · Polaritas Bit Flip</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">PERPENDICULAR MAGNETIC RECORDING (PMR)</div>
      </div>
    `;
  }

  // 3. Technical Labels & Leader Lines
  for (const lb of LABELS) {
    if (t >= lb.tOn && t < lb.tOff) {
      const u = ss(seg(t, lb.tOn, lb.tOn + 0.4)) * (1 - ss(seg(t, lb.tOff - 0.4, lb.tOff)));
      const p3D = scr(lb.getPos(), lb.getY());
      const tx = lb.pin[0], ty = lb.pin[1];

      // Draw SVG leader line with dot
      svgContent += `
        <line x1="${p3D[0]}" y1="${p3D[1]}" x2="${tx}" y2="${ty}" stroke="${lb.col}" stroke-width="2.0" opacity="${u * 0.85}" stroke-dasharray="4 2" />
        <circle cx="${p3D[0]}" cy="${p3D[1]}" r="4" fill="${lb.col}" opacity="${u}" />
        <circle cx="${tx}" cy="${ty}" r="3" fill="${PAL.ink}" opacity="${u}" />
      `;

      // HTML Callout Box
      htmlContent += `
        <div class="co" style="left: ${tx + 12}px; top: ${ty - 24}px; opacity: ${u};">
          <div class="nm" style="font-size:20px; font-weight:700; color:${PAL.ink};">
            <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${lb.col}; margin-right:8px;"></span>${lb.name}
          </div>
          <div class="d" style="font-size:16px; font-weight:600; color:${lb.col}; margin-top:4px;">${lb.spec}</div>
          <div class="d" style="font-size:13px; font-weight:400; color:${PAL.grey}; margin-top:2px;">${lb.note}</div>
        </div>
      `;
    }
  }

  // 4. Drawing Title Block (t=53.5s to 60.0s) with clean paper card backing
  if (t >= 53.5) {
    const op = ss(seg(t, 53.8, 55.0));
    htmlContent += `
      <div class="o tb" style="left: 70px; bottom: 80px; width: 880px; background: rgba(243, 240, 234, 0.96); padding: 22px 28px; border: 1.5px solid #25282D; border-radius: 4px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); opacity: ${op};">
        <div class="row"><i class="rule"></i><span class="k">JUDUL</span><span class="v v1">ANATOMI MEKANIK HARD DISK DRIVE</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 01</span><span class="v v2" style="color:${PAL.power}">SPINDLE ROTASI · 7.200 RPM (120 KM/JAM)</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 02</span><span class="v v2" style="color:${PAL.trans}">AKTUATOR VOICE COIL · AKSELERASI 400 G (NDFEB)</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 03</span><span class="v v2" style="color:${PAL.reg}">SLIDER HEAD MELAYANG · 3.2 NANOMETER (AIR BEARING)</span></div>
        <div class="row"><i class="rule"></i><span class="k">SPESIFIKASI</span><span class="v v3">1080×1920 VERTICAL · COLOR-CODED MECHANISM · ZERO HEAD CRASH</span></div>
        <i class="rule end"></i>
        <div style="font-family:'Inter',sans-serif; font-size:18px; font-weight:500; color:#6F6A62; margin-top:14px;">
          Menyimpan triliunan data digital tanpa tabrakan. Sebentar, paham kan sekarang?
        </div>
      </div>
    `;
  }

  svgLines.innerHTML = svgContent;
  htmlOverlay.innerHTML = htmlContent;
}

// ───────────────────────── Main Render Frame ─────────────────────────
function renderFull(t) {
  // 1. Camera update
  updateCamera(t);

  // 2. Spindle rotation: 7,200 RPM = 120 rev/s
  const spinSpeed = (t < 5.0) ? (t / 5.0) * 12.0 : 12.0;
  spindleGroup.rotation.y = (t * spinSpeed * TAU) % TAU;

  // 3. Actuator seek motions
  actuatorPivot.rotation.y = getActuatorAngle(t);

  // 4. Top cover wedge opening (cutaway)
  const cutAngle = (t < 3.0) ? 0.0 : deg(135) * ss(seg(t, 3.0, 7.5));
  setWedge(CUT.A, [0, -3.2], deg(120), cutAngle);

  // 5. Dye front propagation
  for (const dz of DYE_CONFIG) {
    const u = dyeU[dz.g];
    if (u) {
      if (t < dz.t0) {
        u.R.value = -1.0;
      } else {
        const k = seg(t, dz.t0, dz.t0 + dz.dur);
        u.R.value = (k >= 1.0) ? 1e3 : dz.maxR * eo(k) + 0.1;
      }
    }
  }

  // 6. Magnetic bit flip accent animation (t = 47.5 to 53.0s)
  if (t >= 47.5 && t < 53.0) {
    const pulse = ss(seg(t, 47.5, 48.5));
    // Bit 5 flips to crimson red
    if (bitCells[5]) {
      bitCells[5].material.uniforms.colB.value.copy(new THREE.Color(PAL.accent));
      bitCells[5].position.y = Math.sin(t * 12.0) * 0.005;
    }
  }

  // 7. Render 3D outline and cel shading pass
  post.render();

  // 8. Update overlays and subtitles
  updateOverlay(t);
}

// Window export hooks for still.mjs and video.mjs renderers
window.DUR = 60.0;
window.render = t => renderFull(t);
document.fonts.ready.then(() => {
  window.READY = true;
});
