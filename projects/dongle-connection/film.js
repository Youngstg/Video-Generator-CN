// Color-Coded Mechanism (Precise Mechanism) · 2.4 GHz USB Wireless Nano Dongle Connection
// 60.0s vertical film (1080x1920 @ 24 fps).
// Follows the rigorous Color-Coded Mechanism style:
//   - Warm paper ground #F3F0EA, neutral metallic base #DDD8CF, ink lines #25282D
//   - Three subsystem dyes:
//       1. USB Host Interface & 5V Power Bus (Energy / Bus) -> Warm Gold #E6B94F
//       2. RF Transceiver SoC & Quartz Crystal (Demodulation / Logic) -> Mint #79B09F
//       3. 50-Ohm Matching & Meandered PCB Antenna (Radiant EM) -> Grey-Violet / Blue #8A97D4
//   - Accent Protagonist Action:
//       4. 2.4 GHz RF Packet Burst & CRC16 OK Handshake -> Crimson Red-Orange #E8472A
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
  power: '#E6B94F',     // System 1: USB 5V Bus & Gold Contacts (Gold)
  trans: '#79B09F',     // System 2: Transceiver SoC & Quartz (Mint)
  reg: '#8A97D4',       // System 3: Meandered Antenna & Matching (Violet/Blue)
  accent: '#E8472A',    // Accent: 2.4 GHz Packet Burst & Handshake (Crimson)
  floor: '#E7E2D9',
  copper: '#D97746',
  pcb: '#3E5C49',
  metal: '#5C646B',
};

// ───────────────────────── Renderer & Scene ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR);
renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26, W / H, 1, 500);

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
  uniform vec4 P1;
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
        // Section cut hatching at 45 degrees
        float u = vW.x + vW.z;
        float f = abs(fract(u / 0.40) - 0.5);
        float line = 1.0 - smoothstep(0.12, 0.22, f);
        vec3 base = mix(col, vec3(1.0), 0.18);
        gl_FragColor = vec4(mix(base, col * 0.55, line * 0.85), 1.0);
        return;
      }
      n = -n;
    }
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.0);
  }
`;

// Dynamic horizontal cutting plane (removes top half of enclosure)
const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10.0);
const cutUniforms = {
  P1: { value: new THREE.Vector4(0, -1, 0, 10.0) },
};
const cutNormalMat = new THREE.MeshNormalMaterial({
  side: THREE.DoubleSide,
  clippingPlanes: [cutPlane],
  clipIntersection: false
});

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

function createMaterial(g, hexB, isCuttable, hexA) {
  const u = dyeGroup(g, hexB, hexA);
  return new THREE.ShaderMaterial({
    uniforms: { ...u, Ld: lightView, cut: { value: isCuttable ? 1 : 0 }, ...cutUniforms },
    vertexShader: VS,
    fragmentShader: FS,
    side: THREE.DoubleSide,
    clipping: !!isCuttable,
    clippingPlanes: isCuttable ? [cutPlane] : null,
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
    clip: !!opt.cut,
    hex: opt.hex || null,
  };
  root.add(m);
  parts.push(m);
  return m;
}

// ───────────────────────── Geometry Helpers ─────────────────────────
const boxGeo = (w, h, d) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return g;
};

const cylGeo = (r, h, n = 32) => {
  const g = new THREE.CylinderGeometry(r, r, h, n);
  g.translate(0, h / 2, 0);
  return g;
};

// ───────────────────────── 3D Model Construction ─────────────────────────

// 1. Laptop Chassis & USB Receptacle Socket (on -Z side)
{
  // Laptop side panel slab
  const laptopPanel = boxGeo(28.0, 4.5, 12.0);
  addPart(laptopPanel, 'frame', -2.25, [0, -14.0], 0, 'laptop_panel', { g: 'frame', hex: PAL.neutral });

  // USB Female Port Receptacle outer metal housing
  const portShell = boxGeo(10.5, 4.0, 9.0);
  addPart(portShell, 'frame', -2.0, [0, -6.5], 0, 'usb_port_shell', { g: 'frame', hex: PAL.neutral });

  // Port internal insulating tongue (black plastic tongue)
  const portTongue = boxGeo(8.8, 0.7, 7.5);
  addPart(portTongue, 'frame', -0.35, [0, -7.0], 0, 'port_tongue', { g: 'frame', hex: PAL.metal });
}

// 2. USB Nano Dongle Metal Shield (with top cutaway opening)
const shieldGroup = new THREE.Group();
root.add(shieldGroup);
{
  // Metal Shield Outer Sleeve (surrounds the front section of the PCB)
  const shieldGeo = boxGeo(9.8, 3.4, 10.0);
  const mShield = addPart(shieldGeo, 'frame', -1.7, [0, -4.5], 0, 'dongle_shield', { g: 'frame', hex: PAL.neutral, cut: true });
  root.remove(mShield);
  shieldGroup.add(mShield);

  // USB Locking Spring Tabs on metal sleeve
  for (const sx of [-3.2, 3.2]) {
    const tabGeo = boxGeo(1.0, 0.25, 2.0);
    const mTab = addPart(tabGeo, 'frame', 1.72, [sx, -4.5], 0, 'shield_spring_tab', { g: 'frame', hex: PAL.grey, cut: true });
    root.remove(mTab);
    shieldGroup.add(mTab);
  }
}

// 3. Ergonomic Rear Plastic Grip / Cap
const capGroup = new THREE.Group();
root.add(capGroup);
{
  const capGeo = boxGeo(10.4, 4.2, 5.0);
  const mCap = addPart(capGeo, 'frame', -2.1, [0, 4.5], 0, 'plastic_grip_cap', { g: 'frame', hex: PAL.metal, cut: true });
  root.remove(mCap);
  capGroup.add(mCap);

  // Lanyard eyelet / slot
  const eyeletGeo = boxGeo(3.0, 0.8, 0.8);
  addPart(eyeletGeo, 'frame', -0.4, [0, 7.2], 0, 'lanyard_eyelet', { g: 'frame', hex: PAL.grey });
}

// 4. Internal FR-4 Multi-Layer PCB Substrate (Full horizontal board)
{
  const pcbGeo = boxGeo(8.6, 1.0, 15.5);
  addPart(pcbGeo, 'frame', -0.5, [0, -0.5], 0, 'pcb_board', { g: 'frame', hex: PAL.pcb });
}

// 5. System 1: USB Host Interface & Power Bus (Gold #E6B94F)
const usbFingers = [];
const powerTraces = [];
{
  // 4 Gold-plated USB Type-A Contact Fingers
  // Layout: VBUS (1), D- (2), D+ (3), GND (4)
  const pinX = [-2.7, -0.9, 0.9, 2.7];
  const pinNames = ['pin_vbus', 'pin_dm', 'pin_dp', 'pin_gnd'];

  for (let i = 0; i < 4; i++) {
    const fGeo = boxGeo(1.1, 0.12, 4.8);
    const mFinger = addPart(fGeo, 'power', 0.52, [pinX[i], -5.6], 0, pinNames[i], { g: 'power' });
    usbFingers.push(mFinger);

    // Connecting Gold PCB Bus Traces
    const tGeo = boxGeo(0.35, 0.05, 3.8);
    const mTrace = addPart(tGeo, 'power', 0.52, [pinX[i], -1.5], 0, `trace_${pinNames[i]}`, { g: 'power' });
    powerTraces.push(mTrace);
  }

  // On-chip Low Dropout (LDO) Voltage Regulator IC (5V to 3.3V)
  const ldoGeo = boxGeo(1.8, 0.6, 1.8);
  addPart(ldoGeo, 'power', 0.52, [-2.7, 0.8], 0, 'ldo_regulator', { g: 'power' });

  // Input & Output Power Decoupling Capacitors (0402 SMD)
  const c1Geo = boxGeo(0.8, 0.45, 0.5);
  addPart(c1Geo, 'power', 0.52, [-2.7, -0.4], 0, 'cap_vbus_in', { g: 'power' });
  const c2Geo = boxGeo(0.8, 0.45, 0.5);
  addPart(c2Geo, 'power', 0.52, [-2.7, 2.0], 0, 'cap_ldo_out', { g: 'power' });
}

// 6. System 2: RF Transceiver SoC & 16 MHz Quartz Crystal (Mint #79B09F)
const socChips = [];
{
  // Central QFN-24 2.4 GHz RF SoC Package
  const socGeo = boxGeo(4.6, 0.75, 4.6);
  const mSoC = addPart(socGeo, 'trans', 0.52, [0.6, 0.8], 0, 'soc_chip', { g: 'trans' });
  socChips.push(mSoC);

  // Silicon Die Pad (visible in center of package)
  const dieGeo = boxGeo(2.0, 0.08, 2.0);
  addPart(dieGeo, 'trans', 1.28, [0.6, 0.8], 0, 'silicon_die', { g: 'trans' });

  // Perimeter solder pads around QFN
  for (let k = 0; k < 6; k++) {
    const pz = -1.2 + k * 0.48;
    const padL = boxGeo(0.4, 0.08, 0.32);
    addPart(padL, 'trans', 0.52, [-1.9, pz], 0, `qfn_pad_l_${k}`, { g: 'trans' });
    const padR = boxGeo(0.4, 0.08, 0.32);
    addPart(padR, 'trans', 0.52, [3.1, pz], 0, `qfn_pad_r_${k}`, { g: 'trans' });
  }

  // 16.000 MHz Quartz Crystal Resonator (metal can)
  const xtalGeo = boxGeo(2.6, 0.8, 1.8);
  addPart(xtalGeo, 'trans', 0.52, [0.6, -1.8], 0, 'quartz_crystal', { g: 'trans' });

  // Crystal load capacitors (SMD 0402)
  const cX1 = boxGeo(0.65, 0.45, 0.45);
  addPart(cX1, 'trans', 0.52, [-1.2, -1.8], 0, 'xtal_cap_1', { g: 'trans' });
  const cX2 = boxGeo(0.65, 0.45, 0.45);
  addPart(cX2, 'trans', 0.52, [2.4, -1.8], 0, 'xtal_cap_2', { g: 'trans' });
}

// 7. System 3: 50 Ω Matching Network & Meandered Inverted-F Antenna (Violet/Blue #8A97D4)
const antennaTraces = [];
const rfRings = [];
{
  // 50-Ohm Matching Network (0402 Chip Inductor & Capacitors)
  const lMatch = boxGeo(0.8, 0.45, 0.5);
  addPart(lMatch, 'reg', 0.52, [0.6, 3.6], 0, 'match_inductor', { g: 'antenna' });

  const cMatch = boxGeo(0.8, 0.45, 0.5);
  addPart(cMatch, 'reg', 0.52, [-0.5, 3.6], 0, 'match_capacitor', { g: 'antenna' });

  // Meandered Inverted-F Antenna (MIFA) Serpentine Copper Trace
  // Folded zigzag trace on the rear PCB area extending past the metal shield
  const mifaSegments = [
    // feed stem
    { xz: [0.6, 4.3],  w: 0.5, d: 1.0 },
    // horizontal segment 1
    { xz: [-0.8, 4.8], w: 3.2, d: 0.45 },
    // fold down 1
    { xz: [-2.4, 5.4], w: 0.45, d: 1.2 },
    // horizontal segment 2
    { xz: [-0.6, 6.0], w: 3.6, d: 0.45 },
    // fold up 2
    { xz: [1.2, 6.6],  w: 0.45, d: 1.2 },
    // horizontal segment 3 (tip)
    { xz: [-0.8, 7.2], w: 4.0, d: 0.45 },
  ];

  for (let idx = 0; idx < mifaSegments.length; idx++) {
    const segm = mifaSegments[idx];
    const sGeo = boxGeo(segm.w, 0.08, segm.d);
    const mSeg = addPart(sGeo, 'reg', 0.52, segm.xz, 0, `mifa_seg_${idx}`, { g: 'antenna' });
    antennaTraces.push(mSeg);
  }

  // Radiating RF Spherical Wavefront Rings (concentric circular arcs expanding into space)
  for (let r = 0; r < 4; r++) {
    const ringRadius = 2.2 + r * 1.8;
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, ringRadius + 0.16, deg(-45), deg(225), false);
    const rHole = new THREE.Path();
    rHole.absarc(0, 0, ringRadius, deg(-45), deg(225), false);
    ringShape.holes.push(rHole);

    const rGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.05, bevelEnabled: false, curveSegments: 32 });
    rGeo.rotateX(-Math.PI / 2);
    const mRing = addPart(rGeo, 'reg', 0.56, [-0.8, 6.0], 0, `rf_wave_ring_${r}`, { g: 'antenna' });
    rfRings.push(mRing);
  }
}

// 8. Protagonist Accent Action: 2.4 GHz RF Packet Burst & CRC16 Handshake (Crimson Red #E8472A)
const packetBurstMesh = [];
{
  // Glowing energy packet cylinder that sweeps along the antenna to the SoC and USB pins
  const pktGeo = cylGeo(1.2, 0.5, 32);
  const mPkt = addPart(pktGeo, 'accent', 0.85, [-0.8, 6.0], 0, 'rf_packet_pulse', { g: 'accent' });
  packetBurstMesh.push(mPkt);

  // Twin differential pulses on D+ and D- lines
  const pulseDp = boxGeo(0.8, 0.35, 1.6);
  const mPulseDp = addPart(pulseDp, 'accent', 0.65, [0.9, -2.5], 0, 'differential_pulse_dp', { g: 'accent' });
  packetBurstMesh.push(mPulseDp);

  const pulseDm = boxGeo(0.8, 0.35, 1.6);
  const mPulseDm = addPart(pulseDm, 'accent', 0.65, [-0.9, -2.5], 0, 'differential_pulse_dm', { g: 'accent' });
  packetBurstMesh.push(mPulseDm);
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
  m.userData.nm = clip ? cutNormalMat : nMat;
}

// ───────────────────────── Dye Propagation Setup ─────────────────────────
const ORIGINS = {
  power: new THREE.Vector3(0.0, 0.5, -5.6),      // USB gold contact insertion point
  trans: new THREE.Vector3(0.6, 0.5, 0.8),       // Central RF SoC chip
  antenna: new THREE.Vector3(-0.8, 0.5, 5.5),    // Meandered antenna feed point
  accent: new THREE.Vector3(-0.8, 0.5, 6.0),     // RF packet arrival point
};

const DYE_CONFIG = [
  { g: 'power', t0: 14.5, dur: 3.5, maxR: 9.5 },
  { g: 'trans', t0: 26.5, dur: 3.5, maxR: 8.5 },
  { g: 'antenna', t0: 38.5, dur: 2.5, maxR: 7.5 },
  { g: 'accent', t0: 47.5, dur: 2.0, maxR: 6.5 },
];

for (const dz of DYE_CONFIG) {
  if (dyeU[dz.g]) {
    dyeU[dz.g].O.value.copy(ORIGINS[dz.g]);
  }
}

// ───────────────────────── Camera Path (Vertical 9:16) ─────────────────────────
// Hermite Spline camera keyframes across the 60.0s timeline
const CAM_KEYS = [
  // Scene 1: Overview & Metal Shield Cutaway
  { t: 0.0,  el: 48, az: -25, d: 42, x: 0.0, y: 0.0, z: -0.5, ox: 0, oy: -100 },
  { t: 7.0,  el: 42, az: -30, d: 36, x: 0.0, y: 0.2, z: -1.0, ox: 0, oy: -80 },
  { t: 13.0, el: 38, az: -32, d: 32, x: 0.0, y: 0.4, z: -1.5, ox: 0, oy: -60 },

  // Scene 2: Subsystem 1: USB Host Interface & 5V Power (Gold #E6B94F)
  { t: 15.0, el: 34, az: -36, d: 20, x: 0.0, y: 0.5, z: -4.5, ox: 0, oy: -40 },
  { t: 20.0, el: 28, az: -24, d: 17, x: 0.0, y: 0.5, z: -4.2, ox: 0, oy: -20 },
  { t: 25.5, el: 32, az: -16, d: 19, x: 0.0, y: 0.5, z: -3.8, ox: 0, oy: -30 },

  // Scene 3: Subsystem 2: RF Transceiver SoC & 16 MHz Quartz (Mint #79B09F)
  { t: 27.0, el: 38, az: 20, d: 18, x: 0.6, y: 0.6, z: 0.5, ox: 0, oy: -40 },
  { t: 32.0, el: 30, az: 32, d: 15, x: 0.6, y: 0.6, z: 0.5, ox: 0, oy: -20 },
  { t: 37.5, el: 26, az: 18, d: 16, x: 0.4, y: 0.6, z: 1.2, ox: 0, oy: -10 },

  // Scene 4: Subsystem 3: Matching Network & Meandered Antenna (Violet #8A97D4)
  { t: 39.0, el: 26, az: -32, d: 16.0, x: -0.6, y: 0.6, z: 5.5, ox: 0, oy: 10 },
  { t: 43.5, el: 20, az: -18, d: 12.5, x: -0.6, y: 0.6, z: 5.5, ox: 0, oy: 20 },
  { t: 47.0, el: 16, az: -6,  d: 10.0, x: -0.6, y: 0.6, z: 5.5, ox: 0, oy: 30 },

  // Scene 5: Climax: 1/50x Slow-Motion RF Packet Burst & Handshake (Accent Red)
  { t: 48.0, el: 35, az: 14, d: 14.0, x: 0.0, y: 0.6, z: 1.0, ox: 0, oy: -30 },
  { t: 51.5, el: 30, az: 24, d: 15.0, x: 0.0, y: 0.6, z: 0.0, ox: 0, oy: -30 },
  { t: 53.5, el: 36, az: -10, d: 20.0, x: 0.0, y: 0.5, z: -1.0, ox: 0, oy: -40 },

  // Scene 6: Full Pullback & Technical Title Block
  { t: 55.0, el: 48, az: -25, d: 38, x: 0.0, y: 0.3, z: 0.0, ox: 0, oy: -170 },
  { t: 60.0, el: 52, az: -26, d: 44, x: 0.0, y: 0.3, z: 0.0, ox: 0, oy: -180 },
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

// ───────────────────────── Outline Post-Process Pass ─────────────────────────
const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);

// ───────────────────────── SVG Leaders & HTML Overlay ─────────────────────────
const svgLines = document.getElementById('lines');
const htmlOverlay = document.getElementById('html-overlay');

// Subtitles data from cues.json
const SUBTITLES = [
  { start: 1.50,  end: 12.96, text: "Di balik bodi sekecil ujung jari: Komunikasi radio super cepat berlatensi di bawah 1 ms." },
  { start: 14.46, end: 24.86, text: "Sistem 1: Empat pin USB berlapis emas menyalurkan daya 5V dan jabat tangan 12 Mbps." },
  { start: 26.36, end: 39.22, text: "Sistem 2: SoC radio memproses paket, mengunci kristal kuarsa, dan melompat di kanal 2.4 GHz." },
  { start: 40.72, end: 52.41, text: "Sistem 3: Antena mikro tembaga mengubah gelombang radio menjadi sinyal berkecepatan cahaya." },
  { start: 53.61, end: 59.81, text: "Setiap klik tiba seketika tanpa kabel yang terlihat. Sebentar, paham kan sekarang?" },
];

// Technical Callout Labels
const LABELS = [
  {
    id: 'usb_bus',
    name: 'USB 2.0 HOST INTERFACE',
    spec: 'VBUS 5V · FULL-SPEED 12 MBPS',
    note: 'Kontak emas 30 μin · Polling 1.000 Hz (1 ms)',
    col: PAL.power,
    tOn: 15.0,
    tOff: 25.5,
    getPos: () => [0.0, -5.6],
    getY: () => 0.6,
    pin: [620, 520],
  },
  {
    id: 'soc_engine',
    name: '2.4 GHz TRANSCEIVER SOC',
    spec: '79 KANAL FHSS · KRISTAL 16 MHZ',
    note: 'Modulasi GFSK 2 Mbps · Dekripsi Hardware AES-128',
    col: PAL.trans,
    tOn: 27.0,
    tOff: 38.0,
    getPos: () => [0.6, 0.8],
    getY: () => 1.0,
    pin: [220, 680],
  },
  {
    id: 'antenna_mifa',
    name: 'MEANDERED PCB ANTENNA',
    spec: 'RESONANSI λ/4 · 50 Ω MATCH',
    note: 'Trace tembaga terlipat · Radiasi c = 300.000 km/s',
    col: PAL.reg,
    tOn: 39.0,
    tOff: 52.0,
    getPos: () => [-0.8, 6.0],
    getY: () => 0.7,
    pin: [260, 540],
  },
  {
    id: 'packet_burst',
    name: 'RF PACKET & CRC16 OK',
    spec: 'PAKET HID 24-BYTE · LATENSI < 1 MS',
    note: 'Zero packet drop · NRZI differential trigger',
    col: PAL.accent,
    tOn: 47.5,
    tOff: 53.5,
    getPos: () => [0.0, -1.0],
    getY: () => 0.7,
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

  // 2. Headings for each shot
  if (t >= 1.0 && t < 13.5) {
    const op = ss(seg(t, 1.2, 2.0)) * (1 - ss(seg(t, 12.5, 13.5)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:50px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">USB WIRELESS DONGLE</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:#6F6A62; margin-top:8px;">Arsitektur Komunikasi Radio 2.4 GHz</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">ARSITEKTUR NANO TRANSCEIVER & POTONGAN PELINDUNG</div>
      </div>
    `;
  }

  if (t >= 14.5 && t < 26.0) {
    const op = ss(seg(t, 14.8, 15.5)) * (1 - ss(seg(t, 25.0, 26.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:50px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 01: ANTARMUKA</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.power}; margin-top:8px;">Bus USB 5V & Empat Pin Kontak Emas</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">REGULASI DAYA LDO & ENUMERASI FULL-SPEED 12 MBPS</div>
      </div>
    `;
  }

  if (t >= 26.5 && t < 38.0) {
    const op = ss(seg(t, 26.8, 27.5)) * (1 - ss(seg(t, 37.0, 38.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:50px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 02: PENGOLAH</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.trans}; margin-top:8px;">SoC Radio Transceiver & Kristal Kuarsa 16 MHz</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">79 KANAL FREQUENCY HOPPING & DEMODULASI GFSK</div>
      </div>
    `;
  }

  if (t >= 38.5 && t < 47.0) {
    const op = ss(seg(t, 38.8, 39.5)) * (1 - ss(seg(t, 46.2, 47.0)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:120px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:50px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">SISTEM 03: RADIASI EM</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.reg}; margin-top:8px;">Antena Meandered Inverted-F (MIFA) & 50 Ω Match</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">RESONANSI SEPEREMPAT GELOMBANG (λ/4) 2.4 GHZ</div>
      </div>
    `;
  }

  if (t >= 47.5 && t < 53.5) {
    const op = ss(seg(t, 47.8, 48.4)) * (1 - ss(seg(t, 52.8, 53.5)));
    htmlContent += `
      <div style="position:absolute; left:80px; top:100px; opacity:${op};">
        <div style="font-family:'Inter',sans-serif; font-size:50px; font-weight:700; color:#25282D; line-height:1.05; letter-spacing:-0.03em;">AKSI: PAKET RF TIBA</div>
        <div style="font-family:'Inter',sans-serif; font-size:26px; font-weight:500; color:${PAL.accent}; margin-top:8px;">1/50× Slow-Motion · Verifikasi CRC16 & Pulsa USB</div>
        <div style="font-family:'Plex Mono',monospace; font-size:15px; font-weight:500; color:#8C867D; letter-spacing:0.08em; margin-top:12px;">TRANSFER DIFFERENTIAL D+/D- DENGAN LATENSI SUB-1 MS</div>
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

  // 4. Drawing Title Block (t=53.5s to 60.0s)
  if (t >= 53.5) {
    const op = ss(seg(t, 53.8, 55.0));
    htmlContent += `
      <div class="o tb" style="left: 70px; bottom: 80px; width: 880px; background: rgba(243, 240, 234, 0.96); padding: 22px 28px; border: 1.5px solid #25282D; border-radius: 4px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); opacity: ${op};">
        <div class="row"><i class="rule"></i><span class="k">JUDUL</span><span class="v v1">ANATOMI KONEKSI USB WIRELESS NANO DONGLE</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 01</span><span class="v v2" style="color:${PAL.power}">ANTARMUKA USB · BUS 5V & ENUMERASI 12 MBPS</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 02</span><span class="v v2" style="color:${PAL.trans}">SOC TRANSCEIVER · 79 KANAL FHSS & KRISTAL 16 MHZ</span></div>
        <div class="row"><i class="rule"></i><span class="k">SISTEM 03</span><span class="v v2" style="color:${PAL.reg}">ANTENA MIKRO MEANDERED · RESONANSI 2.4 GHZ (λ/4)</span></div>
        <div class="row"><i class="rule"></i><span class="k">SPESIFIKASI</span><span class="v v3">1080×1920 VERTICAL · COLOR-CODED MECHANISM · LATENSI &lt; 1 MS</span></div>
        <i class="rule end"></i>
        <div style="font-family:'Inter',sans-serif; font-size:18px; font-weight:500; color:#6F6A62; margin-top:14px;">
          Setiap klik tiba seketika tanpa kabel yang terlihat. Sebentar, paham kan sekarang?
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

  // 2. Shield section opening (the top half of metal shield and plastic cap lifts away between t=3s and t=7.5s)
  const cutY = (t < 3.0) ? 10.0 : 10.0 - 10.1 * ss(seg(t, 3.0, 7.5));
  cutPlane.constant = cutY;
  cutUniforms.P1.value.set(0, -1, 0, cutY);

  // 3. Dye front propagation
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

  // 4. RF Wavefront rings expansion (System 3 visual radiation)
  for (let r = 0; r < rfRings.length; r++) {
    const ring = rfRings[r];
    const cycle = (t * 1.5 + r * 0.25) % 1.0;
    ring.scale.set(1.0 + cycle * 0.7, 1.0, 1.0 + cycle * 0.7);
    if (t < 38.5) {
      ring.visible = false;
    } else {
      ring.visible = true;
      ring.material.opacity = (1.0 - cycle) * ss(seg(t, 38.5, 40.0));
    }
  }

  // 5. Climax Packet Pulse & Differential Wave (t = 47.5s to 53.5s)
  if (t >= 47.5 && t < 53.5) {
    const pPhase = seg(t, 47.5, 52.5);
    // Packet pulse travels from antenna (z=7.0) to SoC (z=0.8) to USB pins (z=-5.6)
    const curZ = 7.0 - pPhase * 12.6;
    packetBurstMesh[0].position.z = curZ;
    packetBurstMesh[0].position.x = (curZ > 2.0) ? -0.8 : (curZ > -1.0) ? 0.6 : 0.0;
    packetBurstMesh[0].scale.set(1.0 + Math.sin(t * 22.0) * 0.35, 1.0, 1.0 + Math.sin(t * 22.0) * 0.35);

    // Differential pulses oscillate along D+ and D-
    const diffZ = -2.0 - ((t * 10.0) % 3.6);
    packetBurstMesh[1].position.z = diffZ;
    packetBurstMesh[2].position.z = diffZ;
  } else {
    // Hide packet pulse outside climax
    packetBurstMesh[0].position.z = 100.0;
    packetBurstMesh[1].position.z = 100.0;
    packetBurstMesh[2].position.z = 100.0;
  }

  // 6. Render 3D outline and cel shading pass
  post.render();

  // 7. Update overlays and subtitles
  updateOverlay(t);
}

// Window export hooks for still.mjs and video.mjs renderers
window.DUR = 60.0;
window.render = t => renderFull(t);
document.fonts.ready.then(() => {
  window.READY = true;
});
