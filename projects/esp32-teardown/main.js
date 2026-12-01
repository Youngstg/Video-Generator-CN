// main.js — Exploded Teardown Director for ESP32 (Vertical 1080×1920)
// Real-time PBR disassembly, 3D leaders, perspective dimensioning, and studio lighting.
import * as THREE from 'three';

export const W = 1080, H = 1920;
export const DUR = 69.0;

const stage = document.getElementById('stage');
const canvasOv = document.getElementById('ov');
const ctx = canvasOv.getContext('2d');

let CUES = [];

// ─────────────────────────────────────────────────────────────
// RENDERER & SCENE SETUP
// ─────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1.5);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, W / H, 1.0, 3000);

// Studio Radial Gradient Background
{
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 1080;
  bgCanvas.height = 1920;
  const bgCtx = bgCanvas.getContext('2d');
  const gr = bgCtx.createRadialGradient(540, 860, 80, 540, 960, 1100);
  gr.addColorStop(0, '#2c3038');
  gr.addColorStop(0.45, '#1b1d22');
  gr.addColorStop(1, '#090a0d');
  bgCtx.fillStyle = gr;
  bgCtx.fillRect(0, 0, 1080, 1920);

  const bgTex = new THREE.CanvasTexture(bgCanvas);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = bgTex;
}

// Lighting Rig
const keyLight = new THREE.DirectionalLight('#fff5eb', 2.4);
keyLight.position.set(60, 120, 80);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.05;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#a8c8ff', 3.2);
rimLight.position.set(-80, 90, -90);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight('#ffe8d6', 1.0);
fillLight.position.set(0, -50, 60);
scene.add(fillLight);

const hemiLight = new THREE.HemisphereLight('#dbe5f2', '#141518', 0.85);
scene.add(hemiLight);

// ─────────────────────────────────────────────────────────────
// MATERIALS
// ─────────────────────────────────────────────────────────────
const matCarrier = new THREE.MeshStandardMaterial({
  color: 0x111317,
  roughness: 0.7,
  metalness: 0.1
});

const matPCB = new THREE.MeshStandardMaterial({
  color: 0x0c2117, // Deep matte solder mask green
  roughness: 0.55,
  metalness: 0.15
});

const matGold = new THREE.MeshStandardMaterial({
  color: 0xdfb158,
  roughness: 0.3,
  metalness: 0.85
});

const matMetalCan = new THREE.MeshStandardMaterial({
  color: 0xd2d6dc,
  roughness: 0.28,
  metalness: 0.92
});

const matIC = new THREE.MeshStandardMaterial({
  color: 0x181818,
  roughness: 0.75,
  metalness: 0.05
});

const matSilver = new THREE.MeshStandardMaterial({
  color: 0xdde2ea,
  roughness: 0.22,
  metalness: 0.95
});

const matPin = new THREE.MeshStandardMaterial({
  color: 0xf0c040,
  roughness: 0.35,
  metalness: 0.9
});

// Stamped Shield Can Canvas Texture
function createCanTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext('2d');

  c.fillStyle = '#c8ccd2';
  c.fillRect(0, 0, 512, 512);

  c.strokeStyle = '#a6abb4';
  c.lineWidth = 10;
  c.strokeRect(16, 16, 480, 480);

  // Stamped Text
  c.fillStyle = '#686d76';
  c.textAlign = 'center';
  c.font = 'bold 36px "Inter", sans-serif';
  c.fillText('ESP-WROOM-32', 256, 160);

  c.font = 'bold 20px "JetBrains Mono", monospace';
  c.fillText('FCC ID: 2AC7Z-ESPWROOM32', 256, 215);
  c.fillText('CE 1313 · RoHS · Wi-Fi', 256, 255);

  c.font = '16px "JetBrains Mono", monospace';
  c.fillText('ESPRESSIF SYSTEMS', 256, 310);
  c.fillText('2.4 GHz WI-FI + BLE DUAL-CORE', 256, 345);

  // Pin 1 dot
  c.beginPath();
  c.arc(50, 460, 12, 0, Math.PI * 2);
  c.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const matCanStamped = new THREE.MeshStandardMaterial({
  map: createCanTexture(),
  roughness: 0.32,
  metalness: 0.88
});

// ─────────────────────────────────────────────────────────────
// 3D MODEL HIERARCHY
// ─────────────────────────────────────────────────────────────
const root = new THREE.Group();
scene.add(root);

// 1. DevKit Carrier Board (Host Base)
const carrierGroup = new THREE.Group();
root.add(carrierGroup);

{
  // Main Carrier PCB (28mm x 55mm x 1.6mm)
  const carrierGeo = new THREE.BoxGeometry(28, 1.6, 55);
  const carrierMesh = new THREE.Mesh(carrierGeo, matCarrier);
  carrierMesh.position.y = -0.8;
  carrierMesh.receiveShadow = true;
  carrierGroup.add(carrierMesh);

  // Micro-USB Port
  const usbGeo = new THREE.BoxGeometry(7.5, 3.0, 6.0);
  const usbMesh = new THREE.Mesh(usbGeo, matSilver);
  usbMesh.position.set(0, 1.5, 26);
  carrierGroup.add(usbMesh);

  // AMS1117 LDO Regulator
  const ldoGeo = new THREE.BoxGeometry(6.5, 1.8, 3.5);
  const ldoMesh = new THREE.Mesh(ldoGeo, matIC);
  ldoMesh.position.set(-6, 0.9, 18);
  carrierGroup.add(ldoMesh);

  // CP2102 USB Bridge IC
  const cpGeo = new THREE.BoxGeometry(5.0, 0.8, 5.0);
  const cpMesh = new THREE.Mesh(cpGeo, matIC);
  cpMesh.position.set(0, 0.4, 15);
  carrierGroup.add(cpMesh);

  // Dual Row 2.54mm Header Pins (2 x 19 pins)
  for (let i = 0; i < 19; i++) {
    const z = -23 + i * 2.54;
    // Left pin
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.64, 8.5, 0.64), matPin);
    p1.position.set(-13, -3.0, z);
    carrierGroup.add(p1);
    // Right pin
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.64, 8.5, 0.64), matPin);
    p2.position.set(13, -3.0, z);
    carrierGroup.add(p2);
  }
}

// 2. ESP-WROOM-32 Module Substrate (FR-4 PCB)
const moduleGroup = new THREE.Group();
moduleGroup.position.set(0, 0.8, -10);
root.add(moduleGroup);

{
  // FR-4 Substrate (18mm x 25.5mm x 1.0mm)
  const pcbGeo = new THREE.BoxGeometry(18.0, 1.0, 25.5);
  const pcbMesh = new THREE.Mesh(pcbGeo, matPCB);
  pcbMesh.receiveShadow = true;
  pcbMesh.castShadow = true;
  moduleGroup.add(pcbMesh);

  // MIFA Antenna (Gold meandered copper trace on upper edge)
  const antGeo = new THREE.BoxGeometry(16.0, 0.08, 5.5);
  const antMesh = new THREE.Mesh(antGeo, matGold);
  antMesh.position.set(0, 0.54, -9.5);
  moduleGroup.add(antMesh);

  // 38 Castellated Edge Pads (1.27mm pitch)
  for (let i = 0; i < 14; i++) {
    const z = -4.5 + i * 1.27;
    // Left pads
    const padL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.04, 0.8), matGold);
    padL.position.set(-9.0, 0, z);
    moduleGroup.add(padL);
    // Right pads
    const padR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.04, 0.8), matGold);
    padR.position.set(9.0, 0, z);
    moduleGroup.add(padR);
  }
  // Bottom pads (9 pads)
  for (let i = 0; i < 9; i++) {
    const x = -5.0 + i * 1.27;
    const padB = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.04, 1.2), matGold);
    padB.position.set(x, 0, 12.7);
    moduleGroup.add(padB);
  }
}

// 3. Component Deck (Silicon Core inside the shield)
const compGroup = new THREE.Group();
moduleGroup.add(compGroup);

let chipSoCPos = new THREE.Vector3();
let chipFlashPos = new THREE.Vector3();
let chipXtalPos = new THREE.Vector3();

{
  // ESP32-D0WD-V3 SoC (5mm x 5mm x 0.85mm QFN-48)
  const socGeo = new THREE.BoxGeometry(5.0, 0.85, 5.0);
  const socMesh = new THREE.Mesh(socGeo, matIC);
  socMesh.position.set(-2.5, 0.92, 1.5);
  socMesh.castShadow = true;
  compGroup.add(socMesh);
  socMesh.getWorldPosition(chipSoCPos);

  // Winbond 25Q32 4MB SPI Flash (5.3mm x 6.0mm x 1.6mm SOP-8)
  const flashGeo = new THREE.BoxGeometry(4.8, 1.4, 5.4);
  const flashMesh = new THREE.Mesh(flashGeo, matIC);
  flashMesh.position.set(3.8, 1.2, 2.0);
  flashMesh.castShadow = true;
  compGroup.add(flashMesh);

  // 40.000 MHz Crystal Oscillator (3.2mm x 2.5mm x 0.8mm SMD 3225)
  const xtalGeo = new THREE.BoxGeometry(3.2, 0.75, 2.5);
  const xtalMesh = new THREE.Mesh(xtalGeo, matSilver);
  xtalMesh.position.set(-2.5, 0.87, 8.0);
  xtalMesh.castShadow = true;
  compGroup.add(xtalMesh);

  // 0402 Matching Passives
  for (let i = 0; i < 8; i++) {
    const smd = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.6), matSilver);
    smd.position.set(1.5 + (i % 3) * 1.4, 0.75, 7.5 + Math.floor(i / 3) * 1.2);
    compGroup.add(smd);
  }
}

// 4. RF Shielding Can (Nickel-Plated Steel stamped top)
const canGroup = new THREE.Group();
moduleGroup.add(canGroup);

{
  const canGeo = new THREE.BoxGeometry(17.2, 2.2, 18.8);
  // Multi-material: top has stamped label, sides are nickel metal
  const canMaterials = [
    matMetalCan, matMetalCan,
    matCanStamped, // Top face (+Y)
    matMetalCan, matMetalCan, matMetalCan
  ];
  const canMesh = new THREE.Mesh(canGeo, canMaterials);
  canMesh.position.set(0, 1.6, 2.8);
  canMesh.castShadow = true;
  canGroup.add(canMesh);
}

// ─────────────────────────────────────────────────────────────
// INIT & CUES
// ─────────────────────────────────────────────────────────────
export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : [];
  } catch (e) {
    console.warn('Could not load cues.json:', e);
  }
}

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ─────────────────────────────────────────────────────────────
// 2D OVERLAY: LEADERS, DIMENSIONS & SUBTITLES
// ─────────────────────────────────────────────────────────────
const toScreen = (v3) => {
  const v = v3.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * W,
    y: (-v.y * 0.5 + 0.5) * H,
    visible: v.z < 1.0
  };
};

function drawLeader(c, p3D, index, name, spec, alpha, side = 'right') {
  if (alpha <= 0) return;
  const p = toScreen(p3D);
  if (!p.visible) return;

  c.save();
  c.globalAlpha = alpha;

  // Anchor dot
  c.fillStyle = '#FF6B3D'; // Safety Orange
  c.beginPath();
  c.arc(p.x, p.y, 5, 0, Math.PI * 2);
  c.fill();

  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 1.5;
  c.stroke();

  // Leader lines
  const dx = (side === 'right') ? 90 : -90;
  const dy = -60;
  const x1 = p.x + dx;
  const y1 = p.y + dy;
  const shelfW = (side === 'right') ? 340 : -340;
  const x2 = x1 + shelfW;

  c.strokeStyle = '#FF6B3D';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(p.x, p.y);
  c.lineTo(x1, y1);
  c.lineTo(x2, y1);
  c.stroke();

  // Text plate & labels
  const textX = (side === 'right') ? x1 + 10 : x2 + 10;
  c.textAlign = 'left';

  // Index badge
  c.font = '700 16px "JetBrains Mono"';
  c.fillStyle = '#FF6B3D';
  c.fillText(`[${index}]`, textX, y1 - 24);

  // Component Name
  c.font = '700 24px "Inter"';
  c.fillStyle = '#F1EFE9';
  c.fillText(name, textX + 44, y1 - 24);

  // Specification
  c.font = '500 16px "JetBrains Mono"';
  c.fillStyle = '#A0A4AE';
  c.fillText(spec, textX, y1 - 6);

  c.restore();
}

function drawDimension(c, pA3D, pB3D, label, offsetPx = 40, alpha = 1.0) {
  if (alpha <= 0) return;
  const pA = toScreen(pA3D);
  const pB = toScreen(pB3D);
  if (!pA.visible || !pB.visible) return;

  c.save();
  c.globalAlpha = alpha;

  const dx = pB.x - pA.x;
  const dy = pB.y - pA.y;
  const len = Math.hypot(dx, dy);
  if (len < 5) { c.restore(); return; }

  const nx = -dy / len * offsetPx;
  const ny = dx / len * offsetPx;

  const aX = pA.x + nx;
  const aY = pA.y + ny;
  const bX = pB.x + nx;
  const bY = pB.y + ny;

  // Extension ticks
  c.strokeStyle = '#FF6B3D';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(pA.x, pA.y);
  c.lineTo(aX + nx * 0.2, aY + ny * 0.2);
  c.moveTo(pB.x, pB.y);
  c.lineTo(bX + nx * 0.2, bY + ny * 0.2);
  c.stroke();

  // Main dimension line
  c.beginPath();
  c.moveTo(aX, aY);
  c.lineTo(bX, bY);
  c.stroke();

  // Centered label plate
  const midX = (aX + bX) / 2;
  const midY = (aY + bY) / 2;

  c.fillStyle = '#101215';
  c.fillRect(midX - 55, midY - 14, 110, 28);
  c.strokeStyle = '#FF6B3D';
  c.lineWidth = 1;
  c.strokeRect(midX - 55, midY - 14, 110, 28);

  c.font = '700 15px "JetBrains Mono"';
  c.fillStyle = '#F1EFE9';
  c.textAlign = 'center';
  c.fillText(label, midX, midY + 5);

  c.restore();
}

function drawSubtitles(c, t) {
  const cue = CUES.find(item => t >= item.start && t < item.end + 0.5);
  if (!cue) return;

  c.save();
  const ySub = 1710;

  // Lead-in category
  c.font = '700 18px "JetBrains Mono"';
  c.fillStyle = '#FF6B3D';
  c.textAlign = 'center';
  c.fillText(cue.lead, W / 2, ySub - 38);

  // Subtitle statement with soft backdrop shadow
  c.font = '700 32px "Inter"';
  c.fillStyle = '#FFFFFF';
  c.shadowColor = 'rgba(0, 0, 0, 0.85)';
  c.shadowBlur = 12;

  // Word-wrap if too long
  const maxW = 920;
  const words = cue.text.split(' ');
  let line = '';
  let yText = ySub;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (c.measureText(testLine).width > maxW) {
      c.fillText(line, W / 2, yText);
      line = words[i];
      yText += 42;
    } else {
      line = testLine;
    }
  }
  if (line) {
    c.fillText(line, W / 2, yText);
  }

  c.restore();
}

function drawTelemetryHeader(c, t) {
  c.save();
  c.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(64, 130);
  c.lineTo(W - 64, 130);
  c.stroke();

  c.font = '700 16px "JetBrains Mono"';
  c.fillStyle = '#FF6B3D';
  c.textAlign = 'left';
  c.fillText('HARDWARE TEARDOWN // ESP-WROOM-32', 64, 110);

  c.textAlign = 'right';
  c.fillStyle = '#8F94A0';
  c.fillText(`T = ${t.toFixed(2)}s · SCALE 1:1`, W - 64, 110);
  c.restore();
}

// ─────────────────────────────────────────────────────────────
// MAIN RENDER FUNCTION
// ─────────────────────────────────────────────────────────────
export function renderFilm(t) {
  // 1. Separation Kinematics
  // RF Shield Can lifts between t = 13.2s and 14.8s
  const canLiftP = eio(seg(t, 13.2, 14.8));
  // Module lifts off carrier slightly between t = 14.0s and 15.5s
  const modLiftP = eio(seg(t, 14.0, 15.5));

  // Snap back closing between t = 49.5s and 50.3s
  const closeP = eio(seg(t, 49.5, 50.3));

  const canHeight = lerp(0, 60, canLiftP) * (1 - closeP);
  const modHeight = lerp(0, 18, modLiftP) * (1 - closeP);

  canGroup.position.y = canHeight;
  moduleGroup.position.y = 0.8 + modHeight;

  // 2. Camera Choreography (Continuous Trajectory)
  let eye = new THREE.Vector3();
  let target = new THREE.Vector3(0, 5, 0);

  if (t < 13.0) {
    // Act 0: Touch & Orbit around closed packshot
    const p = seg(t, 0.0, 13.0);
    const angle = lerp(-0.4, 0.6, eio(p));
    const dist = lerp(95, 82, eio(p));
    eye.set(Math.sin(angle) * dist, 65, Math.cos(angle) * dist);
    target.set(0, 4, 0);
  } else if (t < 25.0) {
    // Act 1: Shield Can Separation Overview
    const p = seg(t, 13.0, 25.0);
    const angle = lerp(0.6, 1.2, eio(p));
    eye.set(Math.sin(angle) * 88, 75, Math.cos(angle) * 88);
    target.set(0, 20, 0);
  } else if (t < 39.5) {
    // Act 2: Macro Dive into Silicon Deck (Xtensa SoC + Flash)
    const p = seg(t, 25.0, 39.5);
    const angle = lerp(1.2, 1.5, eio(p));
    const dist = lerp(88, 42, eio(p)); // Deep macro push
    eye.set(Math.sin(angle) * dist, lerp(75, 34, eio(p)), Math.cos(angle) * dist);
    target.set(-1.0, 10, 2.0);
  } else if (t < 49.5) {
    // Act 3: Rise to MIFA Antenna
    const p = seg(t, 39.5, 49.5);
    eye.set(lerp(42, 18, eio(p)), lerp(34, 48, eio(p)), lerp(20, -18, eio(p)));
    target.set(0, 10, -8);
  } else if (t < 61.0) {
    // Act 4: Fast Pull Back & Dimension Display
    const p = seg(t, 49.5, 61.0);
    const angle = lerp(0.5, 0.85, eio(p));
    const dist = lerp(50, 92, eio(p));
    eye.set(Math.sin(angle) * dist, lerp(50, 72, eio(p)), Math.cos(angle) * dist);
    target.set(0, 4, -2);
  } else {
    // Act 5: Outro Slow Hero Drift
    const p = seg(t, 61.0, 69.0);
    const angle = lerp(0.85, 1.1, p);
    eye.set(Math.sin(angle) * 96, 70, Math.cos(angle) * 96);
    target.set(0, 4, -2);
  }

  camera.position.copy(eye);
  camera.lookAt(target);

  // Render 3D Scene
  renderer.render(scene, camera);

  // 3. Render 2D Overlay (Canvas 2D)
  ctx.clearRect(0, 0, W, H);

  // Telemetry Header
  drawTelemetryHeader(ctx, t);

  // Subtitles
  drawSubtitles(ctx, t);

  // Component Leaders
  // Leader 01: RF Shielding Can (t = 14.5s to 24.5s)
  {
    const canAnchor = new THREE.Vector3();
    canGroup.getWorldPosition(canAnchor);
    canAnchor.y += 2.0;
    const canAlpha = seg(t, 14.5, 15.5) * (1 - seg(t, 24.0, 25.0));
    drawLeader(ctx, canAnchor, '01', 'RF SHIELDING CAN', '0.2 mm Nickel-Plated Steel · 2.4 GHz EMI Isolation', canAlpha, 'right');
  }

  // Leader 02: ESP32-D0WD-V3 SoC (t = 26.5s to 38.5s)
  {
    const socAnchor = chipSoCPos.clone();
    socAnchor.y += modHeight + 1.2;
    const socAlpha = seg(t, 26.5, 27.5) * (1 - seg(t, 38.0, 39.0));
    drawLeader(ctx, socAnchor, '02', 'ESP32-D0WD-V3', 'Dual-Core Xtensa LX6 @ 240 MHz · 600 DMIPS · Wi-Fi & BLE', socAlpha, 'left');
  }

  // Leader 03: Winbond 25Q32 SPI Flash (t = 30.0s to 38.5s)
  {
    const flashAnchor = chipFlashPos.clone();
    flashAnchor.y += modHeight + 1.5;
    const flashAlpha = seg(t, 30.0, 31.0) * (1 - seg(t, 38.0, 39.0));
    drawLeader(ctx, flashAnchor, '03', 'WINBOND 25Q32JV', '4 MB Quad SPI Flash Memory @ 80 MHz', flashAlpha, 'right');
  }

  // Leader 04: 40 MHz Crystal Oscillator (t = 34.0s to 38.5s)
  {
    const xtalAnchor = chipXtalPos.clone();
    xtalAnchor.y += modHeight + 1.2;
    const xtalAlpha = seg(t, 34.0, 35.0) * (1 - seg(t, 38.0, 39.0));
    drawLeader(ctx, xtalAnchor, '04', '40.000 MHz XTAL', 'Precision Tuning Crystal Oscillator · ±10 ppm Clock', xtalAlpha, 'left');
  }

  // Leader 05: MIFA Antenna (t = 41.5s to 48.5s)
  {
    const antAnchor = new THREE.Vector3(0, 0.8 + modHeight + 0.6, -19.5);
    const antAlpha = seg(t, 41.5, 42.5) * (1 - seg(t, 48.0, 49.0));
    drawLeader(ctx, antAnchor, '05', 'MIFA PCB ANTENNA', 'Meandered Inverted-F Antenna · 2.4 GHz Resonant Trace', antAlpha, 'right');
  }

  // Dimension Lines on Closed Object (t = 51.5s to 60.5s)
  if (t >= 51.0 && t <= 60.5) {
    const dimAlpha = seg(t, 51.0, 52.0) * (1 - seg(t, 59.8, 60.5));
    // Length Dimension: 25.5 mm (Z axis)
    const pLenA = new THREE.Vector3(-9.0, 0.8, -22.75);
    const pLenB = new THREE.Vector3(-9.0, 0.8, 2.75);
    drawDimension(ctx, pLenA, pLenB, '25.5 mm', 45, dimAlpha);

    // Width Dimension: 18.0 mm (X axis)
    const pWidA = new THREE.Vector3(-9.0, 0.8, 2.75);
    const pWidB = new THREE.Vector3(9.0, 0.8, 2.75);
    drawDimension(ctx, pWidA, pWidB, '18.0 mm', 45, dimAlpha);

    // Thickness Dimension: 3.1 mm (Y axis)
    const pThkA = new THREE.Vector3(9.0, 0.3, 2.75);
    const pThkB = new THREE.Vector3(9.0, 3.4, 2.75);
    drawDimension(ctx, pThkA, pThkB, '3.1 mm', 35, dimAlpha);
  }

  // End Card Signature (t >= 62.0s)
  if (t >= 61.5) {
    const endAlpha = seg(t, 61.5, 62.5);
    ctx.save();
    ctx.globalAlpha = endAlpha;

    ctx.font = '800 36px "Inter"';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('Sebentar, Paham.', W / 2, 1540);

    ctx.font = '500 18px "JetBrains Mono"';
    ctx.fillStyle = '#FF6B3D';
    ctx.fillText('ESPRESSIF SYSTEMS // ESP-WROOM-32', W / 2, 1580);
    ctx.restore();
  }
}

await initFilm();
window.DUR = DUR;
window.render = (t) => renderFilm(t);
window.READY = true;
