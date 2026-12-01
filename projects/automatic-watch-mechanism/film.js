// Color-Coded Mechanism · Automatic Watch Anatomy (Jam Tangan Mekanik Otomatis)
// 60.0s vertical film (1080x1920 @ 24 fps).
// Follows the authentic Color-Coded Mechanism style:
//   - Warm paper ground #F3F0EA, neutral steel movement #DDD8CF, ink #25282D
//   - Three subsystem dyes:
//       1. Kinetic Rotor & Mainspring (Energy Harvest & Storage) -> Warm Amber/Gold #E6B94F
//       2. Going Gear Train (Transmission 5,400x Multiplier) -> Sage/Mint Green #79B09F
//       3. Swiss Lever Escapement & Balance (Regulator 21,600 bph) -> Periwinkle Violet #8A97D4
//   - Protagonist Accent:
//       4. Ruby Pallet Jewel Lock & Impulse -> Crimson Red-Orange #E8472A
//   - Two-tone soft cel shading, own-color outlines, section cut hatching, SVG leader lines.

import * as THREE from 'three';
import { makeOutline } from './film-outline.js';
import {
  involute, clubWheel, windows, circle, hull, slab, spiralStrip
} from './gears.js';

THREE.ColorManagement.enabled = false;

const W = 1080, H = 1920, PR = 2, TAU = Math.PI * 2;
const deg = d => d * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);

export const PAL = {
  paper: '#F3F0EA',
  neutral: '#DDD8CF',
  ink: '#25282D',
  grey: '#7A756D',
  mid: '#6F6A62',
  energy: '#E6B94F',    // System 1: Rotor & Mainspring (Gold/Amber)
  trans: '#79B09F',     // System 2: Gear Train (Sage Green)
  reg: '#8A97D4',       // System 3: Escapement & Balance (Violet)
  accent: '#E8472A',    // Protagonist: Ruby Pallet Lock & Impulse (Crimson Red)
  ruby: '#C8324B',      // Jewel Bearings
  steel: '#C2BBB0',
  brass: '#DFBF7A',
};

// ───────────────────────── Renderer & Scene ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR);
renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, W / H, 1, 500);

// ───────────────────────── Cel Shading + Dye Front + Section Hatching ─────────────────────────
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
    baseY: y,
    baseXZ: [...xz],
    baseRotY: rotY,
    nm: opt.clip ? CUT[opt.clip].nm : nMat,
  };
  m.material = createMaterial(m.userData.g, m.userData.hex, m.userData.clip);
  root.add(m);
  parts.push(m);
  return m;
}

// ───────────────────────── Watch Movement Geometry ─────────────────────────
// Scale: Case ~38mm diameter = 10.6 units in scene
const caseR = 5.3;
const plateR = 4.3;

// 1. Baseplate & Housing
const caseBand = slab(circle(caseR * 1.12, 96), [circle(caseR, 96)], 3.4, 0.08);
const baseplate = slab(circle(plateR, 96), [circle(0.3, 24, 0, 0)], 0.7, 0.04);
const dialPlate = slab(circle(caseR * 0.98, 96), [circle(0.3, 24, 0, 0)], 0.22, 0.02);

// Dial Markers (12 Hour Batons)
const markerShapes = [];
for (let i = 0; i < 12; i++) {
  const a = i * TAU / 12;
  const isCard = (i % 3 === 0);
  const w = isCard ? 0.18 : 0.10;
  const len = isCard ? 0.75 : 0.45;
  const r0 = caseR * 0.72;
  const r1 = r0 + len;
  const dx = -Math.sin(a), dy = Math.cos(a);
  const px = Math.cos(a), py = Math.sin(a);
  const b = slab([
    [px * r0 - dx * w, py * r0 - dy * w],
    [px * r1 - dx * w, py * r1 - dy * w],
    [px * r1 + dx * w, py * r1 + dy * w],
    [px * r0 + dx * w, py * r0 + dy * w]
  ], [], 0.12, 0.01);
  markerShapes.push(b);
}

// Watch Hands
const hourHandGeo = slab([[-0.14, -0.4], [0.14, -0.4], [0.09, 2.4], [0, 2.7], [-0.09, 2.4]], [circle(0.15, 16)], 0.14, 0.02);
const minHandGeo = slab([[-0.10, -0.6], [0.10, -0.6], [0.07, 3.6], [0, 3.9], [-0.07, 3.6]], [circle(0.14, 16)], 0.12, 0.02);
const secHandGeo = slab([[-0.04, -1.2], [0.04, -1.2], [0.02, 4.1], [0, 4.4], [-0.02, 4.1]], [circle(0.10, 16)], 0.10, 0.01);

// 2. Horological Gear Train Coordinates & Tooth Geometries
const POS = {
  center: [0, 0],
  barrel: [-2.4, 0.6],
  third: [1.6, -1.3],
  fourth: [0, -2.3],
  escape: [-1.7, -2.6],
  balance: [-1.3, -1.0],
  pallet: [-1.5, -1.8]
};

// Barrel (72 teeth, solid brass drum with teeth ring)
const barrelGear = involute(72, 0.062);
const barrelCover = slab(barrelGear.pts, [circle(0.55, 32)], 0.95, 0.04);
// Nivaflex Mainspring spiral inside barrel
const mainspring = spiralStrip(th => 0.65 + 1.25 * (th / (12 * TAU)), 5.0, 0.045, 0.75);

// Center Wheel (64 teeth, 4 spokes with rounded windows)
const centerGear = involute(64, 0.048);
const centerHoles = windows(4, 0.45, 1.3, 0.12);
const centerWheel = slab(centerGear.pts, centerHoles, 0.22, 0.02);
const centerPinion = slab(involute(12, 0.062).pts, [], 0.65, 0.02);

// Third Wheel (60 teeth, 4 spokes)
const thirdGear = involute(60, 0.039);
const thirdHoles = windows(4, 0.38, 1.0, 0.10);
const thirdWheel = slab(thirdGear.pts, thirdHoles, 0.18, 0.02);
const thirdPinion = slab(involute(8, 0.048).pts, [], 0.55, 0.02);

// Fourth Wheel (72 teeth, 5 slender spokes)
const fourthGear = involute(72, 0.034);
const fourthHoles = windows(5, 0.32, 1.1, 0.08);
const fourthWheel = slab(fourthGear.pts, fourthHoles, 0.16, 0.015);
const fourthPinion = slab(involute(8, 0.039).pts, [], 0.50, 0.02);

// Escape Wheel (15 club teeth, forward raked)
const escapePts = clubWheel(15, 1.05, 0.64);
const escapeWheel = slab(escapePts, windows(3, 0.25, 0.58, 0.09), 0.14, 0.015);
const escapePinion = slab(involute(6, 0.034).pts, [], 0.42, 0.02);

// Swiss Lever Pallet Fork & Synthetic Ruby Stones
const forkBody = slab([
  [-0.10, -0.45], [0.10, -0.45], [0.16, 0.15], [0.70, 0.60], [0.80, 0.48],
  [0.62, 0.85], [0.18, 0.48], [0.09, 0.90], [-0.09, 0.90], [-0.18, 0.48],
  [-0.62, 0.85], [-0.80, 0.48], [-0.70, 0.60], [-0.16, 0.15]
], [circle(0.11, 16)], 0.15, 0.015);

// Pallet Rubies
const rubyEntry = slab([[-0.08, -0.11], [0.08, -0.11], [0.09, 0.11], [-0.09, 0.11]], [], 0.18, 0.01);
const rubyExit = slab([[-0.08, -0.11], [0.08, -0.11], [0.09, 0.11], [-0.09, 0.11]], [], 0.18, 0.01);

// Balance Wheel with 4 Spokes & Peripheral Timing Screws
const balRimPts = circle(1.85, 96);
const balHoles = windows(4, 0.42, 1.62, 0.12);
const balanceWheel = slab(balRimPts, balHoles, 0.20, 0.015);
// Hairspring spiral (oscillating resonator)
const hairspring = spiralStrip(th => 0.32 + 0.92 * (th / (14 * TAU)), 7.0, 0.026, 0.32, 200);

// Balance Bridge (Cock)
const cockHull = hull([[POS.balance[0], POS.balance[1], 0.9], [-2.8, -0.6, 0.65], [-1.8, 0.4, 0.5]]);
const balanceCock = slab(cockHull, [circle(0.3, 24, POS.balance[0], POS.balance[1])], 0.48, 0.03);

// 3. The Automatic Semicircular Weighted Rotor
const rotorOuter = [];
const R_ROTOR = plateR * 0.96;
const R_INNER_CUT = 1.0;
for (let i = 0; i <= 64; i++) {
  const a = i * Math.PI / 64;
  rotorOuter.push([R_ROTOR * Math.cos(a), R_ROTOR * Math.sin(a)]);
}
rotorOuter.push([-R_ROTOR * 0.85, -0.12]);
rotorOuter.push([-R_INNER_CUT, -0.12]);
for (let i = 0; i <= 32; i++) {
  const a = Math.PI - i * Math.PI / 32;
  rotorOuter.push([R_INNER_CUT * Math.cos(a), R_INNER_CUT * Math.sin(a)]);
}
rotorOuter.push([R_INNER_CUT, -0.12]);
rotorOuter.push([R_ROTOR * 0.85, -0.12]);

const rotorWindows = [
  circle(0.78, 32, -2.3, 1.8),
  circle(0.92, 32, 0.0, 2.7),
  circle(0.78, 32, 2.3, 1.8)
];
const rotorGeo = slab(rotorOuter, rotorWindows, 0.48, 0.04);
const hubRing = slab(circle(0.85, 48), [circle(0.35, 32)], 0.55, 0.02);

// ───────────────────────── Instantiating Scene Objects ─────────────────────────
const mCase = addPart(caseBand, 'neutral', 0.5, [0, 0], 0, 'case', { clip: 'A', hex: PAL.neutral });
const mBase = addPart(baseplate, 'neutral', 0.15, [0, 0], 0, 'base', { clip: 'A', hex: PAL.neutral });
// Dial and markers placed cleanly above movement
const mDial = addPart(dialPlate, 'neutral', 3.00, [0, 0], 0, 'dial', { clip: 'A', hex: '#FAF8F3' });

// Chapter ring dots (60 minute dots around dial edge)
const minuteDots = [];
for (let i = 0; i < 60; i++) {
  if (i % 5 !== 0) { // skip on hour marks
    const a = i * TAU / 60;
    const r = caseR * 0.88;
    const dotGeo = slab(circle(0.045, 12, Math.cos(a) * r, Math.sin(a) * r), [], 0.08, 0.005);
    minuteDots.push(addPart(dotGeo, 'neutral', 3.24, [0, 0], 0, `minDot_${i}`, { clip: 'A', hex: PAL.grey }));
  }
}

const mMarkers = markerShapes.map((geo, idx) => {
  return addPart(geo, 'neutral', 3.26, [0, 0], 0, `marker_${idx}`, { clip: 'A', hex: PAL.ink });
});

// Watch Hands
const mHourHand = addPart(hourHandGeo, 'neutral', 3.45, [0, 0], 0, 'hourHand', { hex: PAL.ink });
const mMinHand = addPart(minHandGeo, 'neutral', 3.60, [0, 0], 0, 'minHand', { hex: PAL.ink });
const mSecHand = addPart(secHandGeo, 'accent', 3.75, [0, 0], 0, 'secHand', { hex: PAL.accent });

// System 1: Rotor & Mainspring
const mRotor = addPart(rotorGeo, 'energy', 2.1, [0, 0], 0, 'rotor', { hex: PAL.energy });
const mHub = addPart(hubRing, 'energy', 2.15, [0, 0], 0, 'hub', { hex: PAL.steel });
const mBarrel = addPart(barrelCover, 'energy', 0.8, POS.barrel, 0, 'barrel', { hex: PAL.energy });
const mSpring = addPart(mainspring, 'energy', 0.92, POS.barrel, 0, 'mainspring', { hex: PAL.accent });

// System 2: Going Gear Train
const mCenter = addPart(centerWheel, 'trans', 1.35, POS.center, 0, 'centerWheel', { hex: PAL.trans });
const mCenterPin = addPart(centerPinion, 'trans', 1.05, POS.center, 0, 'centerPinion', { hex: PAL.steel });
const mThird = addPart(thirdWheel, 'trans', 1.15, POS.third, 0, 'thirdWheel', { hex: PAL.trans });
const mThirdPin = addPart(thirdPinion, 'trans', 0.90, POS.third, 0, 'thirdPinion', { hex: PAL.steel });
const mFourth = addPart(fourthWheel, 'trans', 1.45, POS.fourth, 0, 'fourthWheel', { hex: PAL.trans });
const mFourthPin = addPart(fourthPinion, 'trans', 1.15, POS.fourth, 0, 'fourthPinion', { hex: PAL.steel });

// System 3: Escapement & Balance
const mEscape = addPart(escapeWheel, 'reg', 1.25, POS.escape, 0, 'escapeWheel', { hex: PAL.reg });
const mEscapePin = addPart(escapePinion, 'reg', 1.0, POS.escape, 0, 'escapePinion', { hex: PAL.steel });
const mPallet = addPart(forkBody, 'reg', 1.30, POS.pallet, 0, 'palletFork', { hex: PAL.reg });
const mRubyEnt = addPart(rubyEntry, 'reg', 1.38, [POS.pallet[0] - 0.55, POS.pallet[1] + 0.6], 0.3, 'rubyEnt', { hex: PAL.ruby });
const mRubyExit = addPart(rubyExit, 'reg', 1.38, [POS.pallet[0] + 0.55, POS.pallet[1] + 0.6], -0.3, 'rubyExit', { hex: PAL.ruby });
const mBalance = addPart(balanceWheel, 'reg', 1.60, POS.balance, 0, 'balanceWheel', { hex: PAL.reg });
const mHairspring = addPart(hairspring, 'reg', 1.75, POS.balance, 0, 'hairspring', { hex: PAL.reg });
const mCock = addPart(balanceCock, 'neutral', 1.90, [0, 0], 0, 'cock', { hex: PAL.neutral });

// Initialize outline renderer
const outline = makeOutline(renderer, scene, camera, W, H, PAL, parts);

// ───────────────────────── Kinematic Motion & Ratios ─────────────────────────
function updatePhysics(t) {
  // Master integral of time for gear train
  const intT = t < 43.5 ? t : (43.5 + (t - 43.5) * 0.02);

  // 1. Fourth Wheel & Second Hand (1 turn / 60s)
  const fourthAngle = -intT * (TAU / 60.0);
  mFourth.rotation.y = fourthAngle;
  mFourthPin.rotation.y = fourthAngle;
  mSecHand.rotation.y = -t * (TAU / 60.0);

  // Center Wheel & Minute Hand
  const centerAngle = -intT * (TAU / 120.0);
  mCenter.rotation.y = centerAngle;
  mCenterPin.rotation.y = centerAngle;
  mMinHand.rotation.y = -t * (TAU / 120.0);
  mHourHand.rotation.y = -t * (TAU / 1440.0);

  // Third Wheel
  const thirdAngle = intT * (TAU / 120.0) * 8.0;
  mThird.rotation.y = thirdAngle;
  mThirdPin.rotation.y = thirdAngle;

  // Escape Wheel
  const escapeAngle = intT * (TAU / 5.0);
  mEscape.rotation.y = escapeAngle;
  mEscapePin.rotation.y = escapeAngle;

  // 2. Harmonic Oscillator: Balance Wheel & Hairspring (3.0 Hz / 6 beats/sec)
  const oscFreq = 3.0;
  const balAngle = Math.sin(intT * TAU * oscFreq) * deg(135);
  mBalance.rotation.y = balAngle;
  const breath = 1.0 + 0.06 * Math.sin(intT * TAU * oscFreq);
  mHairspring.scale.set(breath, 1.0, breath);

  // Pallet Fork
  const palletAngle = Math.sign(Math.sin(intT * TAU * oscFreq)) * deg(6.2) * ss(Math.abs(Math.sin(intT * TAU * oscFreq)));
  mPallet.rotation.y = palletAngle;

  // 3. Automatic Rotor Kinematic Swing
  let rotorSwing = 1.6 * Math.sin(t * 1.8) + 0.9 * Math.sin(t * 0.7) + 0.4 * Math.cos(t * 3.1);
  if (t >= 43.5 && t <= 51.5) {
    // During Climax: rotor swings to the north half so Escapement is 100% visible
    const pHold = ss(seg(t, 43.5, 44.5));
    rotorSwing = (1 - pHold) * rotorSwing + pHold * deg(180);
  }
  mRotor.rotation.y = rotorSwing;
  mHub.rotation.y = rotorSwing;

  mBarrel.rotation.y = -t * 0.015;
}

// ───────────────────────── Camera Path & Directing Shots ─────────────────────────
function updateCamera(t) {
  let target = new THREE.Vector3(0, 1.2, 0);
  let pos = new THREE.Vector3(0, 24, 18);

  // Section cut on Dial and Case: opens from 7.0s to 9.0s and stays open
  const cutOpen = t < 7.0 ? 0.0 : (t < 9.0 ? ss(seg(t, 7.0, 9.0)) * deg(150) : deg(150));
  setWedge(CUT.A, [0, 0], deg(110), cutOpen);

  // Dial plate lift: lifts up at 8.5s - 10.0s to reveal movement, returns at 52.0s
  const dialLift = t < 8.5 ? 0.0 : (t < 10.0 ? ss(seg(t, 8.5, 10.0)) * 22.0 : (t < 52.0 ? 22.0 : (1.0 - ss(seg(t, 52.0, 54.0))) * 22.0));
  mDial.position.y = mDial.userData.baseY + dialLift;
  mMarkers.forEach(mk => mk.position.y = mk.userData.baseY + dialLift);
  minuteDots.forEach(md => md.position.y = md.userData.baseY + dialLift);
  mHourHand.position.y = mHourHand.userData.baseY + dialLift;
  mMinHand.position.y = mMinHand.userData.baseY + dialLift;

  if (t < 10.0) {
    // Shot 1: Smooth 3D orbit around closed watch
    const u = ss(seg(t, 0.0, 9.5));
    const rad = 28.0 - 4.0 * u;
    const ang = deg(26 - 16 * u);
    pos.set(Math.sin(ang) * rad, 22.0 - 4.0 * u, Math.cos(ang) * rad);
    target.set(0, 1.2, 0);
  }
  else if (t < 22.0) {
    // Shot 2: Push-in on the swinging Rotor and Barrel
    const u = ss(seg(t, 10.0, 21.0));
    pos.set(-3.2 + 1.2 * u, 16.0 - 3.0 * u, 13.0 - 2.0 * u);
    target.set(POS.barrel[0] * 0.7, 1.2, POS.barrel[1] * 0.7);
  }
  else if (t < 33.0) {
    // Shot 3: Low tracking shot along gear train
    const u = ss(seg(t, 22.0, 32.5));
    pos.set(2.2 - 2.8 * u, 10.5, 11.0 - 2.0 * u);
    target.set(POS.center[0] * (1 - u) + POS.fourth[0] * u, 1.2, POS.center[1] * (1 - u) + POS.fourth[1] * u);
  }
  else if (t < 43.5) {
    // Shot 4: High macro angle over Escapement & Balance Wheel
    const u = ss(seg(t, 33.0, 43.0));
    pos.set(POS.balance[0] + 0.8 * Math.cos(u * 2.0), 9.0 - 1.2 * u, POS.balance[1] + 7.2);
    target.set(POS.balance[0], 1.4, POS.balance[1]);
  }
  else if (t < 51.5) {
    // Shot 5: CLIMAX · Locked macro on Pallet Fork Ruby & Escape Wheel teeth
    const u = ss(seg(t, 43.5, 51.0));
    pos.set(POS.escape[0] + 0.4, 3.2 - 0.2 * u, POS.escape[1] - 3.2);
    target.set(POS.escape[0], 1.35, POS.escape[1] + 0.4);
  }
  else {
    // Shot 6: Monumental Pull-out to Whole Object, still cut open
    const u = ss(seg(t, 51.5, 58.0));
    pos.set(Math.sin(deg(15)) * (20 + 8 * u), 18.0 + 8.0 * u, Math.cos(deg(15)) * (20 + 8 * u));
    target.set(0, 1.2, 0);
  }

  camera.position.copy(pos);
  camera.lookAt(target);
}

// ───────────────────────── Dye Propagation & Colors ─────────────────────────
function updateDyes(t) {
  // System 1 takes dye at 10.0s - 13.0s
  const pSys1 = ss(seg(t, 10.0, 13.0));
  const d1 = dyeGroup('energy', PAL.energy);
  d1.O.value.set(POS.barrel[0], 0.8, POS.barrel[1]);
  d1.R.value = pSys1 * 10.0;

  // System 2 takes dye at 22.0s - 25.0s
  const pSys2 = ss(seg(t, 22.0, 25.0));
  const d2 = dyeGroup('trans', PAL.trans);
  d2.O.value.set(POS.center[0], 1.2, POS.center[1]);
  d2.R.value = pSys2 * 8.0;

  // System 3 takes dye at 33.0s - 36.0s
  const pSys3 = ss(seg(t, 33.0, 36.0));
  const d3 = dyeGroup('reg', PAL.reg);
  d3.O.value.set(POS.balance[0], 1.5, POS.balance[1]);
  d3.R.value = pSys3 * 7.0;

  // Ruby Pallet Stone turns vivid Crimson Accent at 44.0s - 51.0s
  if (t >= 44.0 && t <= 51.0) {
    mRubyEnt.material.uniforms.colB.value.setStyle(PAL.accent);
    mRubyExit.material.uniforms.colB.value.setStyle(PAL.accent);
  }
}

// ───────────────────────── 2D HTML/SVG Overlay & Subtitles ─────────────────────────
const svgLines = document.getElementById('lines');
const htmlOverlay = document.getElementById('html-overlay');

const DEFAULT_CUES = [
  { id: "v1", text: "Tanpa baterai dan tanpa listrik, bagaimana jam tangan otomatis ini terus berdetak akurat di pergelangan tangan Anda?", start: 1.8, end: 9.16 },
  { id: "v2", text: "Sistem pertama: rotor pemberat berayun bebas memanfaatkan gerak tangan untuk menggulung pegas utama, terlindungi dari putus oleh pegas gesek.", start: 11.5, end: 21.26 },
  { id: "v3", text: "Sistem kedua: roda gigi involute melipatgandakan putaran lima ribu empat ratus kali lipat langsung menuju jarum detik.", start: 23.5, end: 32.7 },
  { id: "v4", text: "Sistem ketiga: roda keseimbangan dan pegas rambut, berdenyut presisi enam detak per detik sebagai jantung pengatur waktu.", start: 34.0, end: 43.24 },
  { id: "v5", text: "Detak abadi tanpa baterai. Sebentar, paham kan sekarang?", start: 51.5, end: 56.27 }
];
let CUES = DEFAULT_CUES;

function toScreen(pt3D) {
  const v = new THREE.Vector3(...pt3D);
  v.project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * W,
    y: (-(v.y * 0.5) + 0.5) * H,
    vis: v.z < 1.0
  };
}

function updateOverlay(t) {
  let svg = '';
  let dom = '';

  // System 1 Callouts (11.0s - 21.0s)
  if (t >= 11.0 && t <= 21.0) {
    const alpha = ss(seg(t, 11.0, 11.8)) * (1.0 - ss(seg(t, 20.2, 21.0)));
    const ptRotor = toScreen([0, 2.3, 1.8]);
    const ptBarrel = toScreen([POS.barrel[0], 1.0, POS.barrel[1]]);

    if (ptRotor.vis) {
      const lx = Math.min(W - 440, Math.max(70, ptRotor.x - 140));
      const ly = Math.max(160, Math.min(H - 260, ptRotor.y - 70));
      svg += `<circle cx="${ptRotor.x}" cy="${ptRotor.y}" r="4" fill="${PAL.energy}"/>`;
      svg += `<path d="M ${ptRotor.x} ${ptRotor.y} L ${lx + 10} ${ly} L ${lx + 200} ${ly}" stroke="${PAL.energy}" stroke-width="1.5" fill="none"/>`;
      dom += `
        <div class="callout" style="left:${lx}px;top:${ly - 32}px;opacity:${alpha}">
          <div class="tag-pill" style="border-color:${PAL.energy};color:${PAL.energy}">SISTEM 1 · ENERGI KINETIK</div>
          <div class="title">Rotor Pemberat 360°</div>
          <div class="desc">Mengubah ayunan tangan menjadi torsi pegas</div>
        </div>
      `;
    }

    if (ptBarrel.vis && t >= 14.5) {
      const aB = ss(seg(t, 14.5, 15.2)) * (1.0 - ss(seg(t, 20.2, 21.0)));
      const bx = Math.min(W - 440, Math.max(70, ptBarrel.x - 180));
      const by = Math.max(160, Math.min(H - 260, ptBarrel.y + 40));
      svg += `<circle cx="${ptBarrel.x}" cy="${ptBarrel.y}" r="4" fill="${PAL.energy}"/>`;
      svg += `<path d="M ${ptBarrel.x} ${ptBarrel.y} L ${bx + 180} ${by} L ${bx} ${by}" stroke="${PAL.energy}" stroke-width="1.5" fill="none"/>`;
      dom += `
        <div class="callout" style="left:${bx}px;top:${by - 32}px;opacity:${aB}">
          <div class="tag-pill" style="border-color:${PAL.energy};color:${PAL.energy}">MAINSPRING BARREL</div>
          <div class="title">Slipping Bridle (Anti-Putus)</div>
          <div class="desc">Daya simpan 41 jam tanpa risiko overwind</div>
        </div>
      `;
    }
  }

  // System 2 Callouts & Monumental Multiplier (23.0s - 32.5s)
  if (t >= 23.0 && t <= 32.5) {
    const alpha = ss(seg(t, 23.0, 23.8)) * (1.0 - ss(seg(t, 31.8, 32.5)));
    dom += `
      <div class="stat-banner" style="top:220px;left:70px;width:940px;opacity:${alpha}">
        <div class="stat-number" style="color:${PAL.trans}">5.400×</div>
        <div class="stat-label">PENGALI KECEPATAN GEAR TRAIN</div>
        <div class="stat-sub">Dari 1 putaran per 7,5 jam pada Barrel menuju 1 putaran per 60 detik pada Jarum Detik</div>
      </div>
    `;
  }

  // System 3 Callouts (34.5s - 43.0s)
  if (t >= 34.5 && t <= 43.0) {
    const alpha = ss(seg(t, 34.5, 35.3)) * (1.0 - ss(seg(t, 42.2, 43.0)));
    const ptBal = toScreen([POS.balance[0], 1.8, POS.balance[1]]);
    if (ptBal.vis) {
      const lx = Math.min(W - 440, Math.max(70, ptBal.x - 140));
      const ly = Math.max(160, Math.min(H - 260, ptBal.y - 80));
      svg += `<circle cx="${ptBal.x}" cy="${ptBal.y}" r="4" fill="${PAL.reg}"/>`;
      svg += `<path d="M ${ptBal.x} ${ptBal.y} L ${lx + 10} ${ly} L ${lx + 200} ${ly}" stroke="${PAL.reg}" stroke-width="1.5" fill="none"/>`;
      dom += `
        <div class="callout" style="left:${lx}px;top:${ly - 32}px;opacity:${alpha}">
          <div class="tag-pill" style="border-color:${PAL.reg};color:${PAL.reg}">SISTEM 3 · PENGATUR HARMONIK</div>
          <div class="title">Roda Keseimbangan & Hairspring</div>
          <div class="desc">21.600 Detak / Jam (Tepat 6 detak per detik)</div>
        </div>
      `;
    }
  }

  // Shot 5 Climax Callout (44.0s - 51.0s)
  if (t >= 44.0 && t <= 51.0) {
    const alpha = ss(seg(t, 44.0, 44.8)) * (1.0 - ss(seg(t, 50.2, 51.0)));
    dom += `
      <div class="climax-box" style="top:260px;left:70px;width:940px;opacity:${alpha}">
        <div class="slowmo-tag" style="color:${PAL.accent};border:1.5px solid ${PAL.accent}">SLOW MOTION 1/50×</div>
        <div class="climax-title">Palet Ruby Mengunci Gigi Escapement</div>
        <div class="climax-desc">Melepaskan energi pegas hanya setengah gigi per detak dengan presisi mikron</div>
      </div>
    `;
  }

  // Shot 6: Title Block (52.0s - 60.0s)
  if (t >= 52.0) {
    const alpha = ss(seg(t, 52.0, 53.0));
    dom += `
      <div class="title-block" style="left:70px;bottom:160px;opacity:${alpha}">
        <div class="tb-row"><span class="tb-label">JUDUL</span> <span class="tb-val">Mekanisme Jam Tangan Otomatis</span></div>
        <div class="tb-row"><span class="tb-label">GAYA</span> <span class="tb-val">Color-Coded Mechanism (Lemo-Opuscar)</span></div>
        <div class="tb-row"><span class="tb-label">FREKUENSI</span> <span class="tb-val">21.600 BPH · 5.400× Speed Multiplier</span></div>
        <div class="tb-row"><span class="tb-label">SUMBER DAYA</span> <span class="tb-val">Kinetic Rotor + Nivaflex Mainspring</span></div>
      </div>
    `;
  }

  // Active Subtitle
  const activeCue = CUES.find(c => t >= c.start && t <= c.end + 0.4);
  if (activeCue) {
    dom += `
      <div class="sub-toast">
        <span class="sub-dot"></span>
        <span class="sub-text">${activeCue.text}</span>
      </div>
    `;
  }

  svgLines.innerHTML = svg;
  htmlOverlay.innerHTML = dom;
}

// ───────────────────────── Main Render Function ─────────────────────────
export function render(t) {
  lightView.value.copy(LIGHT).applyMatrix3(camera.matrixWorldInverse);
  updatePhysics(t);
  updateCamera(t);
  updateDyes(t);
  outline.render();
  updateOverlay(t);
}

// Expose render function and duration hooks for still.mjs and video.mjs renderers
window.DUR = 60.0;
window.render = render;

document.fonts.ready.then(() => {
  window.READY = true;
});
