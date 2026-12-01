import * as THREE from 'three';
import { seg, clamp, snap, E, E_OUT, E_IN, BPM, BEAT, E8, BAR } from './ease.js';

export const DUR = 64.0;
const W = 1080;
const H = 1920;

let renderer, scene, camera;
let keyLight, rimLight, topLight, sweepLight, accentLight;
let productGroup;
let frontGlass, aluminumFrame, eyesightPlate;
let leftLensModule, rightLensModule, dualChipBoard, rearSeal;
let crownKnob, topCaptureButton, leftAudioPod, rightAudioPod;
let causticRings = [];
let uiCanvas, uiCtx, uiTexture;
let g2d, covCanvas;
let CUES = [];

// ─────────────────────────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────────────────────────
export async function initFilm(c3d, cov, overlayContext) {
  g2d = overlayContext;
  covCanvas = cov;

  // Load subtitle cues
  try {
    const res = await fetch('cues.json');
    CUES = await res.json();
  } catch (err) {
    console.warn('Failed to load cues.json:', err);
  }

  // 1. THREE.JS RENDERER & SCENE
  renderer = new THREE.WebGLRenderer({
    canvas: c3d,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(W, H);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060709);

  // 2. CAMERA SETUP (9:16 vertical field of view)
  camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 100);
  camera.position.set(0, 0, 8.8);
  camera.lookAt(0, -0.2, 0);

  // 3. PHYSICAL STUDIO STRIP LIGHTS
  keyLight = new THREE.DirectionalLight(0xffffff, 5.0);
  keyLight.position.set(-4, 3, 5);
  scene.add(keyLight);

  rimLight = new THREE.DirectionalLight(0xffffff, 4.0);
  rimLight.position.set(5, 2, -4);
  scene.add(rimLight);

  topLight = new THREE.DirectionalLight(0xeef4ff, 2.0);
  topLight.position.set(0, 7, 2);
  scene.add(topLight);

  // Orbiting sweep strip light
  sweepLight = new THREE.DirectionalLight(0xffffff, 5.0);
  sweepLight.position.set(0, 1, 6);
  scene.add(sweepLight);

  // Rim accent light grazing from side
  accentLight = new THREE.PointLight(0x62dcff, 2.8, 14);
  accentLight.position.set(3.2, -0.8, 2.5);
  scene.add(accentLight);

  // 4. DYNAMIC EYESIGHT & INTERNAL UI CANVAS TEXTURE
  uiCanvas = document.createElement('canvas');
  uiCanvas.width = 2048;
  uiCanvas.height = 1024;
  uiCtx = uiCanvas.getContext('2d');
  uiTexture = new THREE.CanvasTexture(uiCanvas);
  uiTexture.generateMipmaps = true;

  // 5. HERO OBJECT: APPLE VISION PRO VISOR GEOMETRY (Proportioned for 9:16 Vertical Framing)
  productGroup = new THREE.Group();
  scene.add(productGroup);

  const vw = 3.4;  // Visor width (compact for 9:16 portrait)
  const vh = 1.8;  // Visor height
  const vr = 0.78; // Visor corner radius (smooth organic pebble curve)

  // Geometric Helper: Smooth rounded rectangle shape for consistent visor contour
  function createRoundedShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function createRoundedPath(w, h, r) {
    const p = new THREE.Path();
    const x = -w / 2, y = -h / 2;
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y);
    p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r);
    p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h);
    p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r);
    p.quadraticCurveTo(x, y, x + r, y);
    return p;
  }

  function normalizeShapeGeometryUVs(geo) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const bw = bb.max.x - bb.min.x;
    const bh = bb.max.y - bb.min.y;
    const pos = geo.attributes.position;
    const uvs = [];
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      uvs.push((px - bb.min.x) / bw, (py - bb.min.y) / bh);
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.uvsNeedUpdate = true;
  }

  // A. Front 3D Formed Visor Glass
  const glassShape = createRoundedShape(vw, vh, vr);

  const glassExtrudeSettings = {
    steps: 2,
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 6
  };
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, glassExtrudeSettings);
  glassGeo.center();

  // Ultra-Clear Precision Optical Glass (Crystal center, reflective rim bevels)
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff),
    transparent: true,
    opacity: 0.14,
    roughness: 0.02,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 0.98,
    depthWrite: false
  });

  frontGlass = new THREE.Mesh(glassGeo, clearGlassMat);
  frontGlass.position.z = 0.22;
  frontGlass.renderOrder = 10;
  productGroup.add(frontGlass);

  // B. Satin Aerospace Aluminum Chassis (Hollow Bezel Midframe)
  const outerBandShape = createRoundedShape(vw + 0.08, vh + 0.08, vr + 0.04);
  const innerBandHole = createRoundedPath(vw - 0.06, vh - 0.06, vr - 0.02);
  outerBandShape.holes.push(innerBandHole);

  const bandExtrudeSettings = {
    steps: 1,
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4
  };
  const bandGeo = new THREE.ExtrudeGeometry(outerBandShape, bandExtrudeSettings);
  bandGeo.center();

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x98a0ab,
    roughness: 0.28,
    metalness: 0.88
  });
  aluminumFrame = new THREE.Mesh(bandGeo, aluminumMat);
  aluminumFrame.position.z = 0;
  aluminumFrame.renderOrder = 3;
  productGroup.add(aluminumFrame);

  // Digital Crown (Top Right)
  const crownGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.16, 32);
  crownGeo.rotateZ(Math.PI / 2);
  crownKnob = new THREE.Mesh(crownGeo, aluminumMat);
  crownKnob.position.set(1.15, vh / 2 + 0.05, 0.02);
  productGroup.add(crownKnob);

  // Top Capture Button (Top Left)
  const topBtnGeo = new THREE.BoxGeometry(0.32, 0.07, 0.12);
  topCaptureButton = new THREE.Mesh(topBtnGeo, aluminumMat);
  topCaptureButton.position.set(-1.15, vh / 2 + 0.04, 0.02);
  productGroup.add(topCaptureButton);

  // Audio Pod Stems (Left & Right)
  const audioStemGeo = new THREE.BoxGeometry(0.30, 0.20, 0.65);
  const audioPodMat = new THREE.MeshStandardMaterial({
    color: 0x828a95,
    roughness: 0.32,
    metalness: 0.82
  });
  leftAudioPod = new THREE.Mesh(audioStemGeo, audioPodMat);
  leftAudioPod.position.set(-vw / 2 - 0.12, -0.08, -0.2);
  productGroup.add(leftAudioPod);

  rightAudioPod = new THREE.Mesh(audioStemGeo, audioPodMat);
  rightAudioPod.position.set(vw / 2 + 0.12, -0.08, -0.2);
  productGroup.add(rightAudioPod);

  // C. Internal Layer: EyeSight Display Plate
  const plateShape = createRoundedShape(vw - 0.16, vh - 0.16, vr - 0.08);
  const plateGeo = new THREE.ShapeGeometry(plateShape);
  normalizeShapeGeometryUVs(plateGeo);
  const eyesightMat = new THREE.MeshBasicMaterial({
    map: uiTexture,
    side: THREE.DoubleSide,
    depthWrite: true
  });
  eyesightPlate = new THREE.Mesh(plateGeo, eyesightMat);
  eyesightPlate.position.z = 0.08;
  eyesightPlate.renderOrder = 5;
  productGroup.add(eyesightPlate);

  // D. Dual Catadioptric 3-Element Pancake Lens Modules (Left & Right)
  function createPancakeModule(isLeft) {
    const mod = new THREE.Group();
    // Lens Barrel Outer Ring (Facing backwards towards -Z / eye-side)
    const barrelGeo = new THREE.CylinderGeometry(0.50, 0.50, 0.14, 36);
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x14171d,
      roughness: 0.35,
      metalness: 0.75
    });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.position.z = -0.06;
    mod.add(barrel);

    // Precision Catadioptric Glass Lens Element (Thin optical disc)
    const lensGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.04, 32);
    lensGeo.rotateX(Math.PI / 2);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xa98bff,
      transparent: true,
      opacity: 0.55,
      roughness: 0.02,
      clearcoat: 1.0,
      reflectivity: 0.98
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.z = -0.04;
    mod.add(lens);

    // Concentric Optical Antireflective Ridge Ring
    const ridgeGeo = new THREE.TorusGeometry(0.32, 0.010, 16, 32);
    const ridgeMat = new THREE.MeshBasicMaterial({ color: 0x62dcff });
    const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
    ridge.position.z = -0.07;
    mod.add(ridge);

    // Stamp-Sized Micro-OLED Silicon Display (23 Million Pixels)
    const oledGeo = new THREE.PlaneGeometry(0.52, 0.52);
    const oledMat = new THREE.MeshBasicMaterial({
      color: 0x62dcff,
      side: THREE.DoubleSide
    });
    const oledScreen = new THREE.Mesh(oledGeo, oledMat);
    oledScreen.position.z = 0.02; // Inside the barrel behind the lens
    mod.add(oledScreen);

    // IR Eye-Tracking LED Ring
    const ringGeo = new THREE.TorusGeometry(0.45, 0.012, 16, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfa243c });
    const irRing = new THREE.Mesh(ringGeo, ringMat);
    irRing.position.z = -0.12;
    mod.add(irRing);

    return mod;
  }

  leftLensModule = createPancakeModule(true);
  leftLensModule.position.set(-0.80, 0, -0.22);
  leftLensModule.renderOrder = 4;
  productGroup.add(leftLensModule);

  rightLensModule = createPancakeModule(false);
  rightLensModule.position.set(0.80, 0, -0.22);
  rightLensModule.renderOrder = 4;
  productGroup.add(rightLensModule);

  // E. Dual-Chip Logic Board (Apple M2 + R1 Sensor Coprocessor)
  const boardShape = createRoundedShape(vw - 0.22, vh - 0.22, vr - 0.08);
  const boardGeo = new THREE.ShapeGeometry(boardShape);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x0a0c10,
    roughness: 0.25,
    metalness: 0.82,
    side: THREE.DoubleSide
  });
  dualChipBoard = new THREE.Mesh(boardGeo, boardMat);
  dualChipBoard.position.z = -0.16;
  dualChipBoard.renderOrder = 3;
  productGroup.add(dualChipBoard);

  // Apple M2 Chip
  const m2Geo = new THREE.BoxGeometry(0.65, 0.65, 0.04);
  const m2Mat = new THREE.MeshStandardMaterial({
    color: 0x151922,
    roughness: 0.2,
    metalness: 0.95
  });
  const m2Chip = new THREE.Mesh(m2Geo, m2Mat);
  m2Chip.position.set(-0.65, -0.15, 0.02);
  dualChipBoard.add(m2Chip);

  // Apple R1 Real-time Sensor Chip
  const r1Chip = new THREE.Mesh(m2Geo, m2Mat.clone());
  r1Chip.position.set(0.65, -0.15, 0.02);
  dualChipBoard.add(r1Chip);

  // Gold Interconnect Circuit Traces
  const traceGeo = new THREE.PlaneGeometry(0.035, 1.0);
  const traceMat = new THREE.MeshBasicMaterial({ color: 0xd4af37 });
  for (let i = -5; i <= 5; i++) {
    const trace = new THREE.Mesh(traceGeo, traceMat);
    trace.position.set(i * 0.26, -0.1, 0.015);
    dualChipBoard.add(trace);
  }

  // 12 Sensor Nodes (Pulsing LEDs for 12 cameras & LiDAR)
  const sensorGeo = new THREE.SphereGeometry(0.032, 16, 16);
  const sensorMat = new THREE.MeshBasicMaterial({ color: 0x00f2fe });
  for (let s = 0; s < 12; s++) {
    const sMesh = new THREE.Mesh(sensorGeo, sensorMat);
    const ang = (s / 12) * Math.PI * 2;
    sMesh.position.set(Math.cos(ang) * 1.3, Math.sin(ang) * 0.65, 0.025);
    dualChipBoard.add(sMesh);
  }

  // F. Rear Soft Knit Light Seal
  const sealShape = createRoundedShape(vw - 0.18, vh - 0.18, vr - 0.08);
  const sealExtrudeSettings = {
    steps: 1,
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3
  };
  const sealGeo = new THREE.ExtrudeGeometry(sealShape, sealExtrudeSettings);
  sealGeo.center();
  const sealMat = new THREE.MeshStandardMaterial({
    color: 0x22262d,
    roughness: 0.85,
    metalness: 0.1
  });
  rearSeal = new THREE.Mesh(sealGeo, sealMat);
  rearSeal.position.z = -0.32;
  rearSeal.renderOrder = 2;
  productGroup.add(rearSeal);

  // 6. PROCEDURAL CAUSTIC RINGS ON REFLECTIVE FLOOR
  const floorGeo = new THREE.PlaneGeometry(30, 30);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.12,
    metalness: 0.92
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.2;
  scene.add(floor);

  for (let i = 0; i < 4; i++) {
    const cGeo = new THREE.RingGeometry(0.8 + i * 0.4, 0.95 + i * 0.4, 64);
    const cMat = new THREE.MeshBasicMaterial({
      color: 0x62dcff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.4
    });
    const cRing = new THREE.Mesh(cGeo, cMat);
    cRing.rotation.x = -Math.PI / 2;
    cRing.position.y = -3.18;
    scene.add(cRing);
    causticRings.push(cRing);
  }
}

// ─────────────────────────────────────────────────────────────
// DYNAMIC EYESIGHT & INTERNAL SPATIAL UI TEXTURE
// ─────────────────────────────────────────────────────────────
function updateDynamicUITexture(t) {
  const ctx = uiCtx;
  const cw = uiCanvas.width;
  const ch = uiCanvas.height;

  ctx.clearRect(0, 0, cw, ch);

  // 1. Deep Midnight & Iridescent Spatial Gradient
  const grad = ctx.createLinearGradient(0, 0, cw, ch);
  grad.addColorStop(0, '#060814');
  grad.addColorStop(0.3, '#101b38');
  grad.addColorStop(0.55, '#1e1b4b');
  grad.addColorStop(0.8, '#13112c');
  grad.addColorStop(1, '#05070e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);

  // Flowing organic chromatic light clouds (EyeSight Aura)
  const auraX1 = cw * 0.35 + Math.sin(t * 1.6) * 120;
  const auraY1 = ch * 0.5 + Math.cos(t * 1.3) * 60;
  const radGrad1 = ctx.createRadialGradient(auraX1, auraY1, 40, auraX1, auraY1, 550);
  radGrad1.addColorStop(0, 'rgba(98, 220, 255, 0.45)');
  radGrad1.addColorStop(0.5, 'rgba(169, 139, 255, 0.25)');
  radGrad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radGrad1;
  ctx.fillRect(0, 0, cw, ch);

  const auraX2 = cw * 0.65 - Math.sin(t * 1.4) * 120;
  const auraY2 = ch * 0.5 - Math.cos(t * 1.5) * 60;
  const radGrad2 = ctx.createRadialGradient(auraX2, auraY2, 40, auraX2, auraY2, 550);
  radGrad2.addColorStop(0, 'rgba(250, 36, 60, 0.35)');
  radGrad2.addColorStop(0.5, 'rgba(169, 139, 255, 0.25)');
  radGrad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radGrad2;
  ctx.fillRect(0, 0, cw, ch);

  // 2. EyeSight 3D Holographic Gaze Aura (Two Glowing Ellipses)
  const eyePulse = 0.85 + 0.15 * Math.sin(t * 3.5);
  const leftEyeX = cw * 0.36 + Math.sin(t * 0.8) * 30;
  const rightEyeX = cw * 0.64 + Math.sin(t * 0.8) * 30;
  const eyeY = ch * 0.50 + Math.cos(t * 0.6) * 15;

  function drawEyeAura(ex, ey) {
    const eg = ctx.createRadialGradient(ex, ey, 20, ex, ey, 280);
    eg.addColorStop(0, `rgba(98, 220, 255, ${0.75 * eyePulse})`);
    eg.addColorStop(0.4, `rgba(169, 139, 255, ${0.45 * eyePulse})`);
    eg.addColorStop(0.8, `rgba(250, 36, 60, ${0.15 * eyePulse})`);
    eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 260, 160, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEyeAura(leftEyeX, eyeY);
  drawEyeAura(rightEyeX, eyeY);

  // 3. Top System Telemetry Bar
  ctx.save();
  ctx.font = '700 24px "JetBrains Mono"';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.textAlign = 'left';
  ctx.fillText('VISIONOS 2.0  //  SPATIAL COMPUTING ENGINE', 80, 85);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#62DCFF';
  ctx.fillText('DUAL MIKRO-OLED  •  23M PIXELS 4K PER EYE', cw - 80, 85);

  // Thin separator
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, 110);
  ctx.lineTo(cw - 80, 110);
  ctx.stroke();
  ctx.restore();

  // 4. Center Technical Reticles & LiDAR Spatial Mesh
  ctx.save();
  ctx.strokeStyle = 'rgba(98, 220, 255, 0.25)';
  ctx.lineWidth = 1;
  const gridStep = 75;
  for (let gx = 120; gx < cw - 120; gx += gridStep) {
    for (let gy = 160; gy < ch - 160; gy += gridStep) {
      const dCenter = Math.hypot(gx - cw / 2, gy - ch / 2);
      if (dCenter > 250 && dCenter < 750) {
        ctx.strokeRect(gx - 3, gy - 3, 6, 6);
      }
    }
  }

  // Camera tracking reticle
  const reticleX = cw / 2 + Math.sin(t * 1.5) * 80;
  const reticleY = ch / 2 + Math.cos(t * 1.2) * 40;
  ctx.strokeStyle = '#62DCFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(reticleX, reticleY, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(reticleX - 70, reticleY); ctx.lineTo(reticleX + 70, reticleY);
  ctx.moveTo(reticleX, reticleY - 70); ctx.lineTo(reticleX, reticleY + 70);
  ctx.stroke();
  ctx.restore();

  // 5. Bottom Acoustic & Sensor Frequency Stream
  const eqY = ch - 140;
  ctx.save();
  ctx.font = '700 20px "JetBrains Mono"';
  ctx.fillStyle = '#A98BFF';
  ctx.textAlign = 'left';
  ctx.fillText('AUDIO RAY TRACING  //  ACOUSTIC ROOM MAPPING BUFFER', 80, eqY - 15);

  const numBars = 48;
  const barWidth = (cw - 160) / numBars - 5;
  for (let b = 0; b < numBars; b++) {
    const bx = 80 + b * (barWidth + 5);
    const bHeight = 12 + Math.abs(Math.sin(b * 0.35 + t * 8.5)) * 95 * Math.sin(b * 0.12 + t * 3.5);
    ctx.fillStyle = b % 2 === 0 ? '#62DCFF' : '#FA243C';
    roundRect(ctx, bx, eqY + (95 - bHeight), barWidth, bHeight, 3);
    ctx.fill();
  }
  ctx.restore();

  uiTexture.needsUpdate = true;
}

// ─────────────────────────────────────────────────────────────
// 2D OVERLAY: TITLES, SUBTITLES & FROSTED GLASS BAR
// ─────────────────────────────────────────────────────────────
function drawOverlay(t) {
  g2d.clearRect(0, 0, W, H);

  // 1. TOP KICKER & CLEAN HERO TITLE (Intro & Outro)
  g2d.save();
  if (t < 11.0 || t >= 51.5) {
    let titleAlpha = 1.0;
    if (t < 11.0) {
      titleAlpha = clamp(t / 1.5) * (1.0 - seg(t, 9.5, 11.0));
    } else {
      titleAlpha = clamp((t - 51.5) / 1.5);
    }
    g2d.globalAlpha = titleAlpha;

    g2d.font = '600 15px "JetBrains Mono"';
    g2d.fillStyle = 'rgba(255, 255, 255, 0.6)';
    g2d.textAlign = 'center';
    g2d.fillText('A GLASS PRODUCT FILM  //  APPLE VISION PRO', W / 2, 70);

    // Main Hero Title: APPLE VISION PRO (ultra-thin wide tracking)
    g2d.font = '200 82px "Inter Tight"';
    g2d.fillStyle = '#FFFFFF';
    g2d.letterSpacing = '18px';
    g2d.fillText('APPLE VISION PRO', W / 2 + 9, 145);

    // Subtitle / Tagline kicker under title
    g2d.letterSpacing = '0px';
    g2d.font = '300 22px "Inter"';
    g2d.fillStyle = 'rgba(169, 139, 255, 0.85)';
    g2d.fillText('The Era of Spatial Computing  •  Apple M2 & R1 Architecture', W / 2, 185);
  }
  g2d.restore();

  // 2. LIVE FROSTED GLASS SUBTITLE BAR AT BOTTOM
  drawFrostedSubtitles(t);

  // 3. PERSISTENT AUDIO SPECS & LIVE TIME-INDICATOR FOOTER
  drawFooter(t);
}

function drawFrostedSubtitles(t) {
  if (!CUES || CUES.length === 0) return;
  const current = CUES.find(c => t >= c.t0 - 0.1 && t <= c.t1 + 0.5);
  if (!current) return;

  const M = 80;
  const barW = W - M * 2;
  const barH = 195;
  const barY = 1600;
  const r = 24;

  const pEnter = snap(t, current.t0, 0.2);
  const pExit = snap(t, current.t1 + 0.5, 0.25);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g2d.save();
  g2d.globalAlpha = alpha;

  // Frosted Glass Bar Backdrop
  g2d.fillStyle = 'rgba(18, 20, 28, 0.86)';
  roundRect(g2d, M, barY, barW, barH, r);
  g2d.fill();

  // Outer border with subtle glass stroke
  g2d.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  g2d.lineWidth = 1.5;
  roundRect(g2d, M, barY, barW, barH, r);
  g2d.stroke();

  // Top Accent Gradient Line (Coral -> Violet -> Cyan)
  const topGrad = g2d.createLinearGradient(M, barY, M + barW, barY);
  topGrad.addColorStop(0, '#FA243C');
  topGrad.addColorStop(0.5, '#A98BFF');
  topGrad.addColorStop(1, '#62DCFF');
  g2d.strokeStyle = topGrad;
  g2d.lineWidth = 2.5;
  g2d.beginPath();
  g2d.moveTo(M + r, barY);
  g2d.lineTo(M + barW - r, barY);
  g2d.stroke();

  // Lead tag
  g2d.font = '700 15px "JetBrains Mono"';
  g2d.fillStyle = '#62DCFF';
  g2d.textAlign = 'left';
  g2d.fillText(current.lead || 'SPATIAL ARCHITECTURE', M + 32, barY + 36);

  // Full subtitle text wrapped cleanly
  g2d.font = '400 23px "Inter"';
  g2d.fillStyle = '#FFFFFF';

  const words = current.sub.split(' ');
  const maxW = barW - 64;
  const lines = [];
  let curLine = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = curLine ? (curLine + ' ' + words[i]) : words[i];
    if (g2d.measureText(testLine).width > maxW && curLine) {
      lines.push(curLine);
      curLine = words[i];
    } else {
      curLine = testLine;
    }
  }
  if (curLine) lines.push(curLine);

  lines.slice(0, 3).forEach((line, idx) => {
    g2d.fillText(line, M + 32, barY + 78 + idx * 34);
  });

  g2d.restore();
}

function drawFooter(t) {
  const M = 80;
  const yBot = 1860;

  g2d.save();
  // Thin footer separator
  g2d.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  g2d.lineWidth = 1;
  g2d.beginPath();
  g2d.moveTo(M, yBot - 20);
  g2d.lineTo(W - M, yBot - 20);
  g2d.stroke();

  // Audio & system spec
  g2d.font = '600 13px "JetBrains Mono"';
  g2d.fillStyle = 'rgba(255, 255, 255, 0.45)';
  g2d.textAlign = 'left';
  g2d.fillText('VISIONOS ENGINE  //  DUAL M2 & R1 SILICON  //  23M PIXELS 4K MIKRO-OLED', M, yBot);

  // Timecode
  const secs = Math.floor(t);
  const frames = Math.floor((t % 1) * 24);
  const tc = `00:00:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  g2d.textAlign = 'right';
  g2d.fillText(tc, W - M, yBot);

  // Live pulsing cyan LED in footer
  const ledPulse = 0.5 + 0.5 * Math.sin(t * 8.0);
  g2d.fillStyle = `rgba(98, 220, 255, ${0.4 + 0.6 * ledPulse})`;
  g2d.beginPath();
  g2d.arc(W - M - 95, yBot - 5, 4, 0, Math.PI * 2);
  g2d.fill();

  g2d.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ─────────────────────────────────────────────────────────────
// 3D ANIMATION DISPATCHER (PER SCENE TIMELINE)
// ─────────────────────────────────────────────────────────────
export function renderFilm(t) {
  // Update internal EyeSight canvas texture dynamically
  updateDynamicUITexture(t);

  // Rotate digital crown continuously
  crownKnob.rotation.x = t * 2.5;

  // Camera continuous smooth orbit
  const orbitSpeed = 0.08;
  const baseCamX = Math.sin(t * orbitSpeed) * 0.8;
  const baseCamY = Math.cos(t * orbitSpeed * 0.7) * 0.3;

  // Orbiting sweep strip around object
  const sweepAngle = t * 1.2;
  sweepLight.position.set(Math.cos(sweepAngle) * 5, 2, Math.sin(sweepAngle) * 5);

  // SCENE 0: SILHOUETTE & OPTICAL AWAKENING (0.0s – 12.0s)
  if (t < 12.0) {
    const pIntro = seg(t, 0, 10.0);
    camera.position.set(baseCamX * 0.4, 0.2 + pIntro * 0.1, 9.4 - pIntro * 0.6);
    camera.lookAt(0, -0.15, 0);

    productGroup.rotation.y = -0.42 + pIntro * 0.35;
    productGroup.rotation.x = 0.10 - pIntro * 0.06;
    productGroup.position.set(0, -0.65, 0);

    // Keep parts unified
    frontGlass.position.z = 0.22;
    frontGlass.rotation.y = 0;
    eyesightPlate.position.z = 0.08;
    eyesightPlate.rotation.y = 0;
    aluminumFrame.position.z = 0;
    dualChipBoard.position.z = -0.16;
    dualChipBoard.rotation.y = 0;
    leftLensModule.position.z = -0.22;
    leftLensModule.rotation.y = 0;
    rightLensModule.position.z = -0.22;
    rightLensModule.rotation.y = 0;
    rearSeal.position.z = -0.32;
  }
  // SCENE 1: CATADIOPTRIC PANCAKE OPTICS (12.0s – 26.0s)
  else if (t < 26.0) {
    const pS1 = seg(t, 12.0, 26.0);
    // 3/4 macro push-in rack focus to internal pancake lens and micro-OLED
    camera.position.set(0.5 + Math.sin(t * 0.3) * 0.12, 0.22, 6.8 - pS1 * 0.6);
    camera.lookAt(0.15, 0.05, 0);

    productGroup.rotation.y = -0.52 + pS1 * 0.22;
    productGroup.rotation.x = 0.16 + Math.cos(t * 0.3) * 0.05;
    productGroup.position.set(0, -0.28, 0);

    // Subtle floating displacement between layers
    frontGlass.position.z = 0.25 + Math.sin(t * 2.0) * 0.02;
    eyesightPlate.position.z = 0.08;
    aluminumFrame.position.z = 0;
    dualChipBoard.position.z = -0.16;
    leftLensModule.position.z = -0.22;
    rightLensModule.position.z = -0.22;
    rearSeal.position.z = -0.32;
  }
  // SCENE 2: EXPLODED VIEW & THE DUAL-ENGINE SNAP (26.0s – 40.0s)
  else if (t < 40.0) {
    // Explode parts along Z axis, hover, and SNAP shut on downbeat t = 38.0s!
    const tSnap = 38.0;
    let explodeFactor;

    if (t < 36.8) {
      // Long ease-out separation
      explodeFactor = seg(t, 26.0, 31.0);
    } else if (t < tSnap) {
      // Hovering in suspense during reverse whoosh
      explodeFactor = 1.0;
    } else {
      // Very short ease-in snap shut on the beat!
      explodeFactor = 1.0 - clamp((t - tSnap) / 0.18);
    }

    // Dynamic 3/4 exploded camera view looking through the separated layers
    camera.position.set(3.8 + baseCamX * 0.4, 0.6, 8.2);
    camera.lookAt(0, -0.2, 0);

    // 40° dynamic exploded view angle
    productGroup.rotation.y = 0.82 + (1 - explodeFactor) * 0.08;
    productGroup.rotation.x = 0.22;
    productGroup.position.set(-0.35, -0.35, 0);

    // Exploded layers displacement along Z axis
    frontGlass.position.z = 0.22 + explodeFactor * 1.8;
    eyesightPlate.position.z = 0.08 + explodeFactor * 0.9;
    aluminumFrame.position.z = 0;
    dualChipBoard.position.z = -0.16 - explodeFactor * 0.9;
    leftLensModule.position.z = -0.22 - explodeFactor * 1.7;
    rightLensModule.position.z = -0.22 - explodeFactor * 1.7;
    rearSeal.position.z = -0.32 - explodeFactor * 2.5;

    // Subtle individual tilt during explosion
    frontGlass.rotation.y = explodeFactor * 0.14;
    dualChipBoard.rotation.y = -explodeFactor * 0.16;
    leftLensModule.rotation.y = explodeFactor * 0.18;
    rightLensModule.rotation.y = -explodeFactor * 0.18;

    // Flash light on snap impact
    if (t >= 38.0 && t <= 38.35) {
      accentLight.intensity = 5.0;
      topLight.intensity = 5.0;
    } else {
      accentLight.intensity = 2.8;
      topLight.intensity = 2.0;
    }
  }
  // SCENE 3: SPATIAL AUDIO & RAY TRACING CAUSTICS (40.0s – 52.0s)
  else if (t < 52.0) {
    const pS3 = seg(t, 40.0, 52.0);
    // Top-down 40 deg view showing caustics on floor
    camera.position.set(0, 2.2, 7.8);
    camera.lookAt(0, -0.7, 0);

    productGroup.rotation.y = -0.2 + pS3 * 0.35;
    productGroup.rotation.x = 0.32;
    productGroup.position.set(0, -0.55, 0);

    // Unified visor
    frontGlass.position.z = 0.22;
    frontGlass.rotation.y = 0;
    eyesightPlate.position.z = 0.08;
    aluminumFrame.position.z = 0;
    dualChipBoard.position.z = -0.16;
    dualChipBoard.rotation.y = 0;
    leftLensModule.position.z = -0.22;
    leftLensModule.rotation.y = 0;
    rightLensModule.position.z = -0.22;
    rightLensModule.rotation.y = 0;
    rearSeal.position.z = -0.32;

    // Caustics expanding on floor
    causticRings.forEach((ring, idx) => {
      const ringT = (t * 1.2 + idx * 0.3) % 2.0;
      const rScale = 0.6 + ringT * 4.0;
      ring.scale.set(rScale, rScale, 1);
      ring.material.opacity = (1.0 - ringT / 2.0) * 0.8;
    });
  }
  // SCENE 4: HERO VISOR & THE SPATIAL ERA (52.0s – 64.0s)
  else {
    const pEnd = seg(t, 52.0, 64.0);
    // Majestic slow pull-back revealing full glowing product
    camera.position.set(baseCamX * 0.4, 0.3, 9.2 + pEnd * 1.5);
    camera.lookAt(0, -0.15, 0);

    productGroup.rotation.y = 0.15 + pEnd * 0.25;
    productGroup.rotation.x = 0.05;
    productGroup.position.set(0, -0.65, 0);

    frontGlass.position.z = 0.22;
    frontGlass.rotation.y = 0;
    eyesightPlate.position.z = 0.08;
    eyesightPlate.rotation.y = 0;
    aluminumFrame.position.z = 0;
    dualChipBoard.position.z = -0.16;
    dualChipBoard.rotation.y = 0;
    leftLensModule.position.z = -0.22;
    leftLensModule.rotation.y = 0;
    rightLensModule.position.z = -0.22;
    rightLensModule.rotation.y = 0;
    rearSeal.position.z = -0.32;

    // Fade to black in last 0.8s
    if (t > 63.2) {
      const fadeAlpha = clamp((t - 63.2) / 0.8);
      g2d.fillStyle = `rgba(6, 7, 9, ${fadeAlpha})`;
      g2d.fillRect(0, 0, W, H);
    }
  }

  // Render 3D Scene
  renderer.render(scene, camera);

  // Render 2D Overlays (Titles, Subtitles, Telemetry)
  drawOverlay(t);
}
