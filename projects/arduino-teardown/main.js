// main.js — Exploded Teardown Director for Arduino Uno Rev3 (Vertical 1080×1920)
// Photographic 3D PBR disassembly, physical PCB textures, 3D leaders, and dimension lines.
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
renderer.toneMappingExposure = 1.18;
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
  const gr = bgCtx.createRadialGradient(540, 880, 70, 540, 960, 1150);
  gr.addColorStop(0, '#2c313a');
  gr.addColorStop(0.45, '#191b20');
  gr.addColorStop(1, '#08090b');
  bgCtx.fillStyle = gr;
  bgCtx.fillRect(0, 0, 1080, 1920);

  const bgTex = new THREE.CanvasTexture(bgCanvas);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = bgTex;
}

// Studio Lighting Rig
const keyLight = new THREE.DirectionalLight('#fff8f0', 2.1);
keyLight.position.set(70, 140, 90);
keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 2048;
keyLight.shadow.mapSize.height = 2048;
keyLight.shadow.camera.near = 10;
keyLight.shadow.camera.far = 400;
keyLight.shadow.camera.left = -60;
keyLight.shadow.camera.right = 60;
keyLight.shadow.camera.top = 60;
keyLight.shadow.camera.bottom = -60;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#8eb2f5', 2.0);
rimLight.position.set(-80, 80, -90);
scene.add(rimLight);

const softTop = new THREE.DirectionalLight('#e6ecf8', 0.55);
softTop.position.set(0, 150, 0);
scene.add(softTop);

const ambientLight = new THREE.AmbientLight('#28303d', 0.85);
scene.add(ambientLight);

// Contact Shadow Floor
const floorGeo = new THREE.PlaneGeometry(350, 350);
const floorMat = new THREE.ShadowMaterial({ opacity: 0.42 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.2;
floor.receiveShadow = true;
scene.add(floor);

// ─────────────────────────────────────────────────────────────
// PROCEDURAL ARDUINO UNO REV3 PCB TEXTURE GENERATION
// ─────────────────────────────────────────────────────────────
function createArduinoPcbTextures() {
  const tw = 2048, th = 1594; // Aspect ratio ~68.6 x 53.4
  const c = document.createElement('canvas');
  c.width = tw;
  c.height = th;
  const cx = c.getContext('2d');

  // Arduino signature Teal base
  cx.fillStyle = '#008184';
  cx.fillRect(0, 0, tw, th);

  // Copper pour darker traces / ground planes
  cx.fillStyle = '#007275';
  cx.fillRect(120, 100, tw - 240, th - 200);

  // Trace patterns
  cx.strokeStyle = '#006669';
  cx.lineWidth = 8;
  for (let i = 0; i < 28; i++) {
    cx.beginPath();
    cx.moveTo(350 + i * 45, 200);
    cx.lineTo(400 + i * 45, 350);
    cx.lineTo(380 + i * 45, 900);
    cx.stroke();
  }

  // Silver / Gold Solder Pads & Vias
  cx.fillStyle = '#d4af37';
  for (let x = 200; x < tw - 200; x += 110) {
    for (let y = 180; y < th - 180; y += 140) {
      cx.beginPath();
      cx.arc(x, y, 7, 0, Math.PI * 2);
      cx.fill();
    }
  }

  // White Silkscreen Layer
  cx.fillStyle = '#FFFFFF';
  cx.strokeStyle = '#FFFFFF';
  cx.lineWidth = 6;

  // Board outline silkscreen
  cx.strokeRect(40, 40, tw - 80, th - 80);

  // Arduino Infinity Logo
  cx.lineWidth = 14;
  cx.beginPath();
  // Left circle of infinity
  cx.arc(tw / 2 - 120, th / 2 - 180, 55, 0, Math.PI * 2);
  // Right circle of infinity
  cx.arc(tw / 2 + 10, th / 2 - 180, 55, 0, Math.PI * 2);
  cx.stroke();

  // Plus and minus inside infinity
  cx.font = 'bold 36px "Inter", sans-serif';
  cx.textAlign = 'center';
  cx.fillText('−', tw / 2 - 120, th / 2 - 168);
  cx.fillText('+', tw / 2 + 10, th / 2 - 168);

  // Brand text
  cx.font = '800 64px "Inter", sans-serif';
  cx.fillText('ARDUINO', tw / 2 + 230, th / 2 - 160);

  cx.font = '900 80px "Inter", sans-serif';
  cx.fillText('UNO', tw / 2 + 450, th / 2 - 160);

  cx.font = '700 28px "JetBrains Mono", monospace';
  cx.fillText('ITALIAN DESIGN · MADE IN ITALY', tw / 2 - 80, th / 2 - 80);
  cx.fillText('OPEN-SOURCE HARDWARE · REV 3', tw / 2 - 80, th / 2 - 40);

  // Pin Labels - Top Headers (Digital)
  cx.font = '600 24px "JetBrains Mono", monospace';
  cx.textAlign = 'left';
  cx.fillText('DIGITAL (PWM~)', 520, 120);
  cx.fillText('AREF  GND  13  12 ~11 ~10  ~9   8     7  ~6  ~5   4  ~3   2  TX>1 RX<0', 480, 80);

  // Pin Labels - Bottom Headers (Power & Analog)
  cx.fillText('IOREF RESET 3.3V  5V  GND GND VIN', 420, th - 80);
  cx.fillText('ANALOG IN:  A0  A1  A2  A3  A4  A5', 1280, th - 80);

  // Italian Map Graphic Silhouette (Stylized)
  cx.beginPath();
  cx.moveTo(tw / 2 - 280, th / 2 + 40);
  cx.lineTo(tw / 2 - 250, th / 2 + 90);
  cx.lineTo(tw / 2 - 220, th / 2 + 160);
  cx.lineTo(tw / 2 - 260, th / 2 + 200);
  cx.lineTo(tw / 2 - 290, th / 2 + 140);
  cx.closePath();
  cx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────
// 3D MODEL ARCHITECTURE: ARDUINO UNO REV3
// ─────────────────────────────────────────────────────────────
const boardGroup = new THREE.Group();
scene.add(boardGroup);

// 1. PCB FR-4 Board (68.6mm x 53.4mm x 1.6mm)
const pcbTex = createArduinoPcbTextures();
const pcbMat = new THREE.MeshPhysicalMaterial({
  color: '#008184',
  map: pcbTex,
  roughness: 0.38,
  metalness: 0.1,
  clearcoat: 0.25,
  clearcoatRoughness: 0.2
});
const pcbGeo = new THREE.BoxGeometry(68.6, 1.6, 53.4);
const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
pcbMesh.castShadow = true;
pcbMesh.receiveShadow = true;
boardGroup.add(pcbMesh);

// 4 Mounting Holes (brass plated ring pads)
const holeCoords = [
  [-34.3 + 14.0, -26.7 + 2.5],
  [-34.3 + 15.2, -26.7 + 50.8],
  [-34.3 + 66.0, -26.7 + 35.6],
  [-34.3 + 66.0, -26.7 + 7.6]
];
const ringMat = new THREE.MeshStandardMaterial({ color: '#c0a040', metalness: 0.85, roughness: 0.3 });
holeCoords.forEach(([hx, hz]) => {
  const ringGeo = new THREE.RingGeometry(1.6, 2.8, 24);
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.set(hx, 0.82, hz);
  boardGroup.add(ringMesh);
});

// 2. LAYER 01: ATmega328P DIP-28 Socket & Microcontroller Chip
const dipGroup = new THREE.Group();
boardGroup.add(dipGroup);

// Socket Base (Stays on PCB)
const socketMat = new THREE.MeshStandardMaterial({ color: '#161719', roughness: 0.7 });
const socketGeo = new THREE.BoxGeometry(35.5, 3.2, 9.8);
const socketMesh = new THREE.Mesh(socketGeo, socketMat);
socketMesh.position.set(13.0, 0.8 + 1.6, 6.0);
socketMesh.castShadow = true;
boardGroup.add(socketMesh);

// Socket Holes
const holeMat = new THREE.MeshBasicMaterial({ color: '#090a0b' });
for (let p = 0; p < 14; p++) {
  const hx = 13.0 - 16.5 + p * 2.54;
  // Top row
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.2), holeMat);
  h1.position.set(hx, 0.8 + 3.25, 6.0 - 3.81);
  boardGroup.add(h1);
  // Bottom row
  const h2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.2), holeMat);
  h2.position.set(hx, 0.8 + 3.25, 6.0 + 3.81);
  boardGroup.add(h2);
}

// ATmega328P Chip Group (Explodes vertically)
const chipMcuGroup = new THREE.Group();
chipMcuGroup.position.set(13.0, 0.8 + 3.6, 6.0);
boardGroup.add(chipMcuGroup);

// IC Body
const icBodyMat = new THREE.MeshPhysicalMaterial({
  color: '#222326',
  roughness: 0.6,
  metalness: 0.15,
  clearcoat: 0.1
});
const icBodyGeo = new THREE.BoxGeometry(35.0, 3.5, 8.5);
const icBodyMesh = new THREE.Mesh(icBodyGeo, icBodyMat);
icBodyMesh.castShadow = true;
chipMcuGroup.add(icBodyMesh);

// Laser engraved text on ATmega328P
{
  const icCanvas = document.createElement('canvas');
  icCanvas.width = 512;
  icCanvas.height = 128;
  const icx = icCanvas.getContext('2d');
  icx.fillStyle = '#222326';
  icx.fillRect(0, 0, 512, 128);
  icx.fillStyle = '#b0b5be';
  icx.font = 'bold 36px "JetBrains Mono", monospace';
  icx.textAlign = 'center';
  icx.fillText('ATMEGA328P-PU', 256, 50);
  icx.font = '24px "JetBrains Mono", monospace';
  icx.fillText('2320 PH · THAILAND', 256, 90);

  // Left notch circle
  icx.beginPath();
  icx.arc(15, 64, 18, 0, Math.PI * 2);
  icx.fillStyle = '#161719';
  icx.fill();

  const icTex = new THREE.CanvasTexture(icCanvas);
  const icLabelMat = new THREE.MeshBasicMaterial({ map: icTex });
  const icLabel = new THREE.Mesh(new THREE.PlaneGeometry(34.0, 8.0), icLabelMat);
  icLabel.rotation.x = -Math.PI / 2;
  icLabel.position.y = 1.76;
  chipMcuGroup.add(icLabel);
}

// 28 Silver Pins (14 on each side, extending downwards)
const pinMat = new THREE.MeshStandardMaterial({ color: '#d8dee9', metalness: 0.95, roughness: 0.25 });
for (let p = 0; p < 14; p++) {
  const px = -16.5 + p * 2.54;
  // Side A
  const pA = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.0, 0.4), pinMat);
  pA.position.set(px, -1.2, -4.2);
  chipMcuGroup.add(pA);
  // Side B
  const pB = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.0, 0.4), pinMat);
  pB.position.set(px, -1.2, 4.2);
  chipMcuGroup.add(pB);
}

// 3. LAYER 02: USB TYPE-B CONNECTOR & ATMEGA16U2
const usbGroup = new THREE.Group();
usbGroup.position.set(-25.5, 0.8 + 5.5, -16.0);
boardGroup.add(usbGroup);

// USB Shell (Nickel-plated stainless steel)
const usbMetalMat = new THREE.MeshPhysicalMaterial({
  color: '#6e757d',
  metalness: 0.85,
  roughness: 0.36,
  clearcoat: 0.15
});
const usbGeo = new THREE.BoxGeometry(12.0, 11.0, 16.0);
const usbMesh = new THREE.Mesh(usbGeo, usbMetalMat);
usbMesh.castShadow = true;
usbGroup.add(usbMesh);

// USB Inside Cavity
const usbInnerMat = new THREE.MeshBasicMaterial({ color: '#090a0c' });
const usbCavity = new THREE.Mesh(new THREE.BoxGeometry(10.0, 9.0, 1.0), usbInnerMat);
usbCavity.position.set(-6.01, 0, 0);
usbCavity.rotation.y = Math.PI / 2;
usbGroup.add(usbCavity);

// ATmega16U2 USB Serial Controller Chip (SMD QFN-32)
const u2Mat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.5, metalness: 0.3 });
const u2Geo = new THREE.BoxGeometry(5.0, 0.9, 5.0);
const u2Mesh = new THREE.Mesh(u2Geo, u2Mat);
u2Mesh.position.set(-10.0, 0.8 + 0.45, -12.0);
u2Mesh.rotation.y = Math.PI / 4; // Angled 45 deg
u2Mesh.castShadow = true;
boardGroup.add(u2Mesh);

// 16 MHz Ceramic Resonator near 16U2
const resGeo = new THREE.BoxGeometry(3.2, 1.2, 1.6);
const resMat = new THREE.MeshStandardMaterial({ color: '#c49a45', roughness: 0.4, metalness: 0.6 });
const resMesh = new THREE.Mesh(resGeo, resMat);
resMesh.position.set(-6.0, 0.8 + 0.6, -17.0);
boardGroup.add(resMesh);

// 4. LAYER 03: POWER SECTION & REGULATORS
const pwrGroup = new THREE.Group();
boardGroup.add(pwrGroup);

// DC Barrel Jack (Explodes)
const barrelGroup = new THREE.Group();
barrelGroup.position.set(-24.5, 0.8 + 5.5, 17.0);
boardGroup.add(barrelGroup);

const barrelMat = new THREE.MeshStandardMaterial({ color: '#141517', roughness: 0.65 });
const barrelMesh = new THREE.Mesh(new THREE.BoxGeometry(9.0, 11.0, 14.5), barrelMat);
barrelMesh.castShadow = true;
barrelGroup.add(barrelMesh);

// Barrel Jack Front Receptacle & Center Pin
const barrelRing = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.0, 24), pinMat);
barrelRing.rotation.z = Math.PI / 2;
barrelRing.position.set(-4.51, 0, 0);
barrelGroup.add(barrelRing);

const barrelPin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 5.0, 16), pinMat);
barrelPin.rotation.z = Math.PI / 2;
barrelPin.position.set(-2.5, 0, 0);
barrelGroup.add(barrelPin);

// 5V LDO Voltage Regulator (NCP1117 / AMS1117 SOT-223)
const ldo5Group = new THREE.Group();
ldo5Group.position.set(-15.0, 0.8 + 0.9, 6.0);
boardGroup.add(ldo5Group);

const ldoBody = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.8, 3.5), socketMat);
ldoBody.castShadow = true;
ldo5Group.add(ldoBody);
// Copper tab
const ldoTab = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.4, 2.0), pinMat);
ldoTab.position.set(0, 0.2, -2.5);
ldo5Group.add(ldoTab);

// 3.3V Regulator (LP2985 SOT-23-5)
const ldo33 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.2, 2.8), socketMat);
ldo33.position.set(-11.0, 0.8 + 0.6, 15.0);
boardGroup.add(ldo33);

// 500mA PTC Resettable Polyfuse (Gold-green rectangle)
const fuseMat = new THREE.MeshStandardMaterial({ color: '#557a2b', metalness: 0.4, roughness: 0.5 });
const fuseMesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 3.2), fuseMat);
fuseMesh.position.set(-19.5, 0.8 + 0.6, -6.0);
boardGroup.add(fuseMesh);

// 2x Electrolytic Capacitors (Silver cylinders with black band)
const capMat = new THREE.MeshPhysicalMaterial({ color: '#d0d4da', metalness: 0.9, roughness: 0.2 });
[-8.0, -18.0].forEach((cx, idx) => {
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 7.5, 24), capMat);
  cap.position.set(cx, 0.8 + 3.75, 12.0 - idx * 6.0);
  cap.castShadow = true;
  boardGroup.add(cap);
});

// 5. FEMALE PIN HEADERS (I/O & Power)
const hdrMat = new THREE.MeshStandardMaterial({ color: '#121316', roughness: 0.65 });
function createHeader(numPins, xStart, zPos) {
  const len = numPins * 2.54;
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(len, 8.5, 2.5), hdrMat);
  hdr.position.set(xStart + len / 2, 0.8 + 4.25, zPos);
  hdr.castShadow = true;
  boardGroup.add(hdr);

  // Pin holes
  for (let i = 0; i < numPins; i++) {
    const hole = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.2), holeMat);
    hole.position.set(xStart + (i + 0.5) * 2.54, 0.8 + 8.51, zPos);
    boardGroup.add(hole);
  }
}
// Top Headers: 10-pin and 8-pin with 0.16" gap
createHeader(10, 7.0, -24.5);
createHeader(8, -15.5, -24.5);
// Bottom Headers: 8-pin Power and 6-pin Analog
createHeader(8, -14.0, 24.5);
createHeader(6, 8.5, 24.5);

// 16 MHz Quartz Crystal (HC-49/US metal can for ATmega328P)
const xtalMat = new THREE.MeshPhysicalMaterial({ color: '#ccd1d9', metalness: 0.95, roughness: 0.18 });
const xtalMesh = new THREE.Mesh(new THREE.BoxGeometry(11.0, 3.5, 4.5), xtalMat);
xtalMesh.position.set(-2.0, 0.8 + 1.75, 6.0);
xtalMesh.castShadow = true;
boardGroup.add(xtalMesh);

// Reset Tactile Pushbutton (6x6mm)
const btnBase = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.5, 6.0), pinMat);
btnBase.position.set(-30.0, 0.8 + 1.75, -23.0);
boardGroup.add(btnBase);
const btnAct = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.5, 16), new THREE.MeshStandardMaterial({ color: '#cc2929', roughness: 0.5 }));
btnAct.position.set(-30.0, 0.8 + 4.2, -23.0);
boardGroup.add(btnAct);

// ICSP Headers (2 sets of 2x3 male gold pins)
function createIcsp(x, z) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.5, 5.0), hdrMat);
  base.position.set(x, 0.8 + 1.25, z);
  boardGroup.add(base);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.64, 6.0, 0.64), ringMat);
      pin.position.set(x - 2.54 + c * 2.54, 0.8 + 4.0, z - 1.27 + r * 2.54);
      boardGroup.add(pin);
    }
  }
}
createIcsp(30.0, 1.0);  // ATmega328P ICSP
createIcsp(-12.0, -21.0); // ATmega16U2 ICSP

// SMD Status LEDs (ON, L, TX, RX)
const ledOnMat = new THREE.MeshStandardMaterial({ color: '#2ecc71', emissive: '#2ecc71', emissiveIntensity: 1.2 });
const ledLMat = new THREE.MeshStandardMaterial({ color: '#f39c12', emissive: '#f39c12', emissiveIntensity: 1.4 });
const ledOn = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.8), ledOnMat);
ledOn.position.set(18.0, 0.8 + 0.3, -12.0);
boardGroup.add(ledOn);
const ledL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.8), ledLMat);
ledL.position.set(14.0, 0.8 + 0.3, -12.0);
boardGroup.add(ledL);

// ─────────────────────────────────────────────────────────────
// LEADER LINES & 3D HUD OVERLAY SYSTEM
// ─────────────────────────────────────────────────────────────
function toScreen(vec3) {
  const v = vec3.clone();
  v.project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * W,
    y: (-(v.y * 0.5) + 0.5) * H,
    visible: v.z < 1.0
  };
}

function seg(t, a, b) {
  if (t <= a) return 0;
  if (t >= b) return 1;
  const p = (t - a) / (b - a);
  return p * p * (3 - 2 * p);
}

function drawLeader(ctx, worldPos, indexStr, title, spec, alpha, side = 'right') {
  if (alpha <= 0.005) return;
  const s = toScreen(worldPos);
  if (!s.visible) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Anchor dot
  ctx.fillStyle = '#FF6B3D';
  ctx.beginPath();
  ctx.arc(s.x, s.y, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(s.x, s.y, 7.5, 0, Math.PI * 2);
  ctx.stroke();

  // Leader lines (45 deg dogleg)
  const isRight = side === 'right';
  const dx = isRight ? 85 : -85;
  const dy = s.y < 360 ? 55 : -45;
  const elbowX = s.x + dx;
  const elbowY = s.y + dy;
  const endX = elbowX + (isRight ? 160 : -160);

  ctx.strokeStyle = '#FF6B3D';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(endX, elbowY);
  ctx.stroke();

  // Typography
  const textX = elbowX + (isRight ? 12 : -12);
  ctx.textAlign = isRight ? 'left' : 'right';

  // Dark backing plate for label text
  const titleW = ctx.measureText(title).width + 50;
  const specW = ctx.measureText(spec).width;
  const boxW = Math.max(titleW, specW) + 24;
  const boxH = 44;
  const boxX = isRight ? textX - 8 : textX - boxW + 8;
  const boxY = elbowY - 26;

  ctx.fillStyle = 'rgba(10, 12, 16, 0.85)';
  ctx.strokeStyle = '#2d3340';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();

  // Two-digit index badge
  ctx.font = '700 13px "JetBrains Mono"';
  ctx.fillStyle = '#FF6B3D';
  ctx.fillText(`[${indexStr}]`, textX, elbowY - 10);

  // Component Name
  ctx.font = '700 16px "Inter"';
  ctx.fillStyle = '#F0F2F5';
  ctx.fillText(title, textX + (isRight ? 42 : -42), elbowY - 10);

  // Spec description
  ctx.font = '400 12px "JetBrains Mono"';
  ctx.fillStyle = '#A0A6B2';
  ctx.fillText(spec, textX, elbowY + 10);

  ctx.restore();
}

function drawDimension(ctx, pA, pB, label, offsetPx, alpha) {
  if (alpha <= 0.005) return;
  const sA = toScreen(pA);
  const sB = toScreen(pB);
  if (!sA.visible || !sB.visible) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  const dx = sB.x - sA.x;
  const dy = sB.y - sA.y;
  const len = Math.hypot(dx, dy);
  if (len < 5) { ctx.restore(); return; }

  const nx = -dy / len;
  const ny = dx / len;

  const aX = sA.x + nx * offsetPx;
  const aY = sA.y + ny * offsetPx;
  const bX = sB.x + nx * offsetPx;
  const bY = sB.y + ny * offsetPx;

  // Extension ticks
  ctx.strokeStyle = '#5a6270';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sA.x, sA.y);
  ctx.lineTo(aX + nx * 6, aY + ny * 6);
  ctx.moveTo(sB.x, sB.y);
  ctx.lineTo(bX + nx * 6, bY + ny * 6);
  ctx.stroke();

  // Dimension main bar
  ctx.strokeStyle = '#FF6B3D';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(aX, aY);
  ctx.lineTo(bX, bY);
  ctx.stroke();

  // Arrowhead ticks
  const tickLen = 6;
  ctx.beginPath();
  ctx.moveTo(aX + nx * tickLen, aY + ny * tickLen);
  ctx.lineTo(aX - nx * tickLen, aY - ny * tickLen);
  ctx.moveTo(bX + nx * tickLen, bY + ny * tickLen);
  ctx.lineTo(bX - nx * tickLen, bY - ny * tickLen);
  ctx.stroke();

  // Label badge plate
  const midX = (aX + bX) / 2;
  const midY = (aY + bY) / 2;
  const ang = Math.atan2(bY - aY, bX - aX);
  const rot = (ang > Math.PI / 2 || ang < -Math.PI / 2) ? ang + Math.PI : ang;

  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(rot);

  ctx.fillStyle = '#08090bcc';
  ctx.fillRect(-45, -13, 90, 24);
  ctx.strokeStyle = '#FF6B3D';
  ctx.lineWidth = 1;
  ctx.strokeRect(-45, -13, 90, 24);

  ctx.font = '700 13px "JetBrains Mono"';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 0);

  ctx.restore();
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────
// ANIMATION & CAMERA DIRECTOR
// ─────────────────────────────────────────────────────────────
async function initFilm() {
  try {
    const res = await fetch('cues.json');
    if (res.ok) CUES = await res.json();
  } catch (e) {
    console.warn('cues.json fallback', e);
  }
}

function renderFilm(t) {
  ctx.clearRect(0, 0, W, H);

  // 1. LAYER SEPARATIONS (EXPLODED MOTIONS)
  // Layer 01: ATmega328P Chip lifts +24mm out of socket (t = 11.5 to 23.5)
  const mcuLiftProg = seg(t, 11.5, 13.5) * (1 - seg(t, 49.5, 51.5));
  chipMcuGroup.position.y = 0.8 + 3.6 + mcuLiftProg * 24.0;

  // Layer 02: USB Type-B lifts +18mm (t = 23.5 to 35.5)
  const usbLiftProg = seg(t, 23.5, 25.5) * (1 - seg(t, 49.8, 51.5));
  usbGroup.position.y = 0.8 + 5.5 + usbLiftProg * 18.0;

  // Layer 03: DC Barrel Jack lifts +15mm (t = 35.5 to 48.0)
  const barrelLiftProg = seg(t, 35.5, 37.5) * (1 - seg(t, 50.2, 51.8));
  barrelGroup.position.y = 0.8 + 5.5 + barrelLiftProg * 15.0;

  // Layer 04: 5V LDO Regulator lifts +12mm (t = 36.5 to 48.0)
  const ldoLiftProg = seg(t, 36.5, 38.5) * (1 - seg(t, 50.5, 51.8));
  ldo5Group.position.y = 0.8 + 0.9 + ldoLiftProg * 12.0;

  // 2. CAMERA CHOREOGRAPHY (Continuous Spline)
  let camPos = new THREE.Vector3();
  let lookAt = new THREE.Vector3();

  if (t < 11.5) {
    // 00:00 - 11:5: High 3/4 Orbit Overview (Broad framing)
    const p = t / 11.5;
    const ang = -0.55 + p * 0.45;
    const rad = 155;
    camPos.set(Math.sin(ang) * rad, 130, Math.cos(ang) * rad);
    lookAt.set(0, 2, 0);
  } else if (t < 23.5) {
    // 11:5 - 23:5: Macro push-in on lifted ATmega328P DIP Socket
    const p = seg(t, 11.5, 14.0);
    const startCam = new THREE.Vector3(Math.sin(-0.1) * 155, 130, Math.cos(-0.1) * 155);
    const targetCam = new THREE.Vector3(50, 95, 75);
    camPos.lerpVectors(startCam, targetCam, p);
    lookAt.lerpVectors(new THREE.Vector3(0, 2, 0), new THREE.Vector3(13.0, 20.0, 6.0), p);
  } else if (t < 35.5) {
    // 23:5 - 35:5: Pan to USB Type-B and ATmega16U2
    const p = seg(t, 23.5, 26.0);
    const startCam = new THREE.Vector3(50, 95, 75);
    const targetCam = new THREE.Vector3(-65, 88, -45);
    camPos.lerpVectors(startCam, targetCam, p);
    lookAt.lerpVectors(new THREE.Vector3(13.0, 20.0, 6.0), new THREE.Vector3(-18.0, 14.0, -14.0), p);
  } else if (t < 48.0) {
    // 35:5 - 48:0: Drift to Power Section (Barrel Jack & Regulators)
    const p = seg(t, 35.5, 38.0);
    const startCam = new THREE.Vector3(-65, 88, -45);
    const targetCam = new THREE.Vector3(-65, 95, 55);
    camPos.lerpVectors(startCam, targetCam, p);
    lookAt.lerpVectors(new THREE.Vector3(-18.0, 14.0, -14.0), new THREE.Vector3(-18.0, 12.0, 12.0), p);
  } else if (t < 60.5) {
    // 48:0 - 60:5: Pull back for closed dimensioning callout
    const p = seg(t, 48.0, 51.5);
    const startCam = new THREE.Vector3(-65, 95, 55);
    const targetCam = new THREE.Vector3(-25, 155, 140);
    camPos.lerpVectors(startCam, targetCam, p);
    lookAt.lerpVectors(new THREE.Vector3(-18.0, 12.0, 12.0), new THREE.Vector3(0, 0, 0), p);
  } else {
    // 60:5 - 69:0: Final Hero Orbit
    const p = (t - 60.5) / 8.5;
    const ang = 2.6 + p * 0.9;
    const rad = 155;
    camPos.set(Math.sin(ang) * rad, 125, Math.cos(ang) * rad);
    lookAt.set(0, 2, 0);
  }

  camera.position.copy(camPos);
  camera.lookAt(lookAt);

  // Rim light follows camera opposite
  rimLight.position.set(-camPos.x * 0.8, camPos.y * 0.7, -camPos.z * 0.8);

  renderer.render(scene, camera);

  // 3. 2D HUD OVERLAY & LABELS
  // Header Bar
  ctx.save();
  ctx.font = '700 13px "JetBrains Mono"';
  ctx.fillStyle = '#FF6B3D';
  ctx.textAlign = 'left';
  ctx.fillText('HARDWARE TEARDOWN // ARDUINO UNO REV3', 48, 72);

  ctx.font = '500 13px "JetBrains Mono"';
  ctx.fillStyle = '#8A909E';
  ctx.textAlign = 'right';
  ctx.fillText(`T = ${t.toFixed(2)}s · SCALE 1:1`, W - 48, 72);
  ctx.restore();

  // Subtitles
  const curCue = CUES.find(c => t >= c.start && t <= c.end);
  if (curCue) {
    const fadeIn = seg(t, curCue.start, curCue.start + 0.35);
    const fadeOut = 1 - seg(t, curCue.end - 0.35, curCue.end);
    const cueAlpha = fadeIn * fadeOut;

    ctx.save();
    ctx.globalAlpha = cueAlpha;

    const subText = curCue.sub || curCue.text;
    ctx.font = '600 22px "Inter"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxW = 920;
    const words = subText.split(' ');
    const lines = [];
    let curLine = '';

    for (const w of words) {
      const test = curLine ? curLine + ' ' + w : w;
      if (ctx.measureText(test).width > maxW) {
        if (curLine) lines.push(curLine);
        curLine = w;
      } else {
        curLine = test;
      }
    }
    if (curLine) lines.push(curLine);

    const pillH = lines.length === 1 ? 58 : 92;
    const maxLineWidth = Math.max(...lines.map(l => ctx.measureText(l).width));
    const pillW = Math.min(W - 80, maxLineWidth + 56);
    const pillX = (W - pillW) / 2;
    const pillY = 1710 - (lines.length - 1) * 20;

    ctx.fillStyle = 'rgba(10, 11, 14, 0.88)';
    ctx.strokeStyle = '#353b47';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    if (lines.length === 1) {
      ctx.fillText(lines[0], W / 2, pillY + pillH / 2);
    } else {
      ctx.fillText(lines[0], W / 2, pillY + 28);
      ctx.fillText(lines[1], W / 2, pillY + 62);
    }
    ctx.restore();
  }

  // 4. LEADER CALLOUTS
  // Leader 01: Board Outline (t = 2.0s to 10.5s)
  {
    const anchor = new THREE.Vector3(0, 0.8, -12.0);
    const alpha = seg(t, 2.0, 3.0) * (1 - seg(t, 10.0, 11.0));
    drawLeader(ctx, anchor, '01', 'ARDUINO UNO REV3', 'Open-Source ATmega328P Prototyping Platform · Ivrea Italy', alpha, 'right');
  }

  // Leader 02: ATmega328P DIP-28 MCU (t = 12.5s to 22.8s)
  {
    const anchor = new THREE.Vector3(13.0, 0.8 + 2.5, 6.0 + 4.5);
    const alpha = seg(t, 12.5, 13.5) * (1 - seg(t, 22.0, 23.0));
    drawLeader(ctx, anchor, '02', 'ATMEGA328P-PU', '8-bit AVR RISC MCU @ 16 MHz · 32 KB Flash · 28-pin DIP', alpha, 'right');
  }

  // Leader 03: USB Type-B & ATmega16U2 (t = 24.5s to 34.5s)
  {
    const anchor = new THREE.Vector3(-10.0, 1.8, -12.0);
    const alpha = seg(t, 24.5, 25.5) * (1 - seg(t, 33.8, 34.8));
    drawLeader(ctx, anchor, '03', 'ATMEGA16U2 & USB TYPE-B', 'USB-to-Serial Bridge IC · Stainless Steel Receptacle', alpha, 'left');
  }

  // Leader 04: DC Barrel Jack & Power Management (t = 36.5s to 47.0s)
  {
    const anchor = new THREE.Vector3(-15.0, 2.8, 6.0);
    const alpha = seg(t, 36.5, 37.5) * (1 - seg(t, 46.5, 47.5));
    drawLeader(ctx, anchor, '04', 'DUAL LDO & DC POWER', 'NCP1117 5V / 3.3V Regulators · 2.1mm Jack · 500mA PTC', alpha, 'right');
  }

  // 5. DIMENSION LINES ON RE-ASSEMBLED BOARD (t = 51.5s to 60.5s)
  if (t >= 51.0 && t <= 60.8) {
    const dimAlpha = seg(t, 51.0, 52.2) * (1 - seg(t, 59.8, 60.8));

    // Length: 68.6 mm (X axis)
    const pLenA = new THREE.Vector3(-34.3, 0.8, -26.7);
    const pLenB = new THREE.Vector3(34.3, 0.8, -26.7);
    drawDimension(ctx, pLenA, pLenB, '68.6 mm', 48, dimAlpha);

    // Width: 53.4 mm (Z axis)
    const pWidA = new THREE.Vector3(34.3, 0.8, -26.7);
    const pWidB = new THREE.Vector3(34.3, 0.8, 26.7);
    drawDimension(ctx, pWidA, pWidB, '53.4 mm', 48, dimAlpha);

    // Thickness: 1.6 mm (Y axis)
    const pThkA = new THREE.Vector3(34.3, -0.8, 26.7);
    const pThkB = new THREE.Vector3(34.3, 0.8, 26.7);
    drawDimension(ctx, pThkA, pThkB, '1.6 mm', 38, dimAlpha);
  }

  // 6. END CARD SIGNATURE (t >= 61.5s)
  if (t >= 61.2) {
    const endAlpha = seg(t, 61.2, 62.5);
    ctx.save();
    ctx.globalAlpha = endAlpha;

    ctx.font = '800 36px "Inter"';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('Sebentar, Paham.', W / 2, 1540);

    ctx.font = '500 18px "JetBrains Mono"';
    ctx.fillStyle = '#FF6B3D';
    ctx.fillText('ARDUINO LLC // ARDUINO UNO REV3', W / 2, 1580);
    ctx.restore();
  }
}

await initFilm();
window.DUR = DUR;
window.render = (t) => renderFilm(t);
window.READY = true;
