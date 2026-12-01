import * as THREE from 'three';
import { seg, clamp, snap, E, E_OUT, E_IN, BPM, BEAT, E8, BAR } from './ease.js';

export const DUR = 64.0;
const W = 1080;
const H = 1920;

let renderer, scene, camera;
let keyLight, rimLight, topLight, sweepLight, accentLight;
let productGroup;
let frontGlass, innerShield, aluminumFrame;
let leftLensModule, rightLensModule, dualChipBoard, rearSeal;
let crownKnob, topCaptureButton;
let leftAudioStrap, rightAudioStrap, headbandGroup;
let causticRings = [];
let g2d, covCanvas;
let CUES = [];

// ─────────────────────────────────────────────────────────────
// GEOMETRY HELPERS FOR AUTHENTIC APPLE VISION PRO CONTOUR
// ─────────────────────────────────────────────────────────────

// Evaluates point on Vision Pro ski-goggle perimeter for angle theta
function evalVisorPoint(theta, scaleX = 1.0, scaleY = 1.0) {
  const rx = 1.66 * scaleX;
  const ry = 0.84 * scaleY;
  const ct = Math.cos(theta);
  const st = Math.sin(theta);

  const x = rx * Math.sign(ct) * Math.pow(Math.abs(ct), 0.64);
  let y = ry * Math.sign(st) * Math.pow(Math.abs(st), 0.64);

  if (st > 0) {
    y += 0.04 * scaleY * Math.exp(-Math.pow(x / (0.85 * scaleX), 2)) * st;
  }
  if (st < 0) {
    const noseArch = 0.36 * scaleY * Math.exp(-Math.pow(x / (0.56 * scaleX), 2)) * Math.pow(-st, 0.85);
    y += noseArch;
  }
  return [x, y];
}

// Smooth Z surface curvature (wraps horizontally around face + gentle vertical dome)
function visorWrapZ(x, y, wrapX = 0.16, wrapY = 0.045) {
  return -wrapX * (x * x) - wrapY * (y * y);
}

// Builds a dense, artifact-free curved 3D shell mesh (zero long cap triangles!)
function createSmoothCurvedVisorShell({
  scaleX = 1.0,
  scaleY = 1.0,
  radialSteps = 22,
  angularSteps = 128,
  domeHeight = 0.18,
  wrapX = 0.16,
  wrapY = 0.045,
  rimThickness = 0.0
}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  // Center vertex (r = 0) placed cleanly at optical center above nose bridge
  const centerY = 0.10 * scaleY;
  positions.push(0, centerY, domeHeight);
  uvs.push(0.5, 0.5);

  // Concentric rings from inner to outer perimeter
  for (let rIdx = 1; rIdx <= radialSteps; rIdx++) {
    const r = rIdx / radialSteps; // 0 -> 1
    const dome = domeHeight * Math.cos(r * Math.PI * 0.5);
    const rimDrop = rIdx === radialSteps && rimThickness > 0 ? -rimThickness : 0;

    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const theta = (aIdx / angularSteps) * Math.PI * 2;
      const [px, py] = evalVisorPoint(theta, scaleX * r, scaleY * r);
      const yOffset = (1 - r) * centerY;
      const fy = py + yOffset;
      const fz = visorWrapZ(px, fy, wrapX, wrapY) + dome + rimDrop;

      positions.push(px, fy, fz);
      uvs.push(0.5 + (px / (3.4 * scaleX)), 0.5 + (fy / (1.8 * scaleY)));
    }
  }

  // First fan around center vertex
  for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
    const nextA = (aIdx + 1) % angularSteps;
    indices.push(0, 1 + aIdx, 1 + nextA);
  }

  // Quad strips between concentric rings
  for (let rIdx = 1; rIdx < radialSteps; rIdx++) {
    const ringStart = 1 + (rIdx - 1) * angularSteps;
    const nextRingStart = 1 + rIdx * angularSteps;

    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const nextA = (aIdx + 1) % angularSteps;
      const a = ringStart + aIdx;
      const b = nextRingStart + aIdx;
      const c = nextRingStart + nextA;
      const d = ringStart + nextA;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  // Optional crisp rounded outer edge lip (so glass has visible crystal bevel edge in exploded view)
  if (rimThickness > 0) {
    const outerStart = 1 + (radialSteps - 1) * angularSteps;
    const backStart = positions.length / 3;
    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const theta = (aIdx / angularSteps) * Math.PI * 2;
      const [px, py] = evalVisorPoint(theta, scaleX * 0.99, scaleY * 0.99);
      const fz = visorWrapZ(px, py, wrapX, wrapY) - rimThickness * 1.4;
      positions.push(px, py, fz);
      uvs.push(aIdx / angularSteps, 0);
    }
    for (let aIdx = 0; aIdx < angularSteps; aIdx++) {
      const nextA = (aIdx + 1) % angularSteps;
      const a = outerStart + aIdx;
      const b = backStart + aIdx;
      const c = backStart + nextA;
      const d = outerStart + nextA;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createVisionProShape(scaleX = 1.0, scaleY = 1.0, segments = 128) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const [x, y] = evalVisorPoint(theta, scaleX, scaleY);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createVisionProHolePath(scaleX = 1.0, scaleY = 1.0, segments = 128) {
  const path = new THREE.Path();
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const [x, y] = evalVisorPoint(theta, scaleX, scaleY);
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return path;
}

function bendVisorGeometry(geo, wrapX = 0.16, wrapY = 0.045) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + visorWrapZ(x, y, wrapX, wrapY));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// Procedural dark-field softbox studio environment for crisp curved glass reflections
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040508);

  // Overhead wide arched studio softbox (creates signature Apple Vision Pro top brow sheen)
  const topSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4.2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topSoftbox.position.set(0, 6.4, 3.8);
  topSoftbox.rotation.x = Math.PI * 0.34;
  envScene.add(topSoftbox);

  // Secondary upper-left vertical strip softbox
  const leftKeyStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 11),
    new THREE.MeshBasicMaterial({ color: 0xe6eeff, side: THREE.DoubleSide })
  );
  leftKeyStrip.position.set(-6.5, 2.2, 4.5);
  leftKeyStrip.lookAt(0, 0, 0);
  envScene.add(leftKeyStrip);

  // Right vertical crisp rim strip
  const rightRimStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 10),
    new THREE.MeshBasicMaterial({ color: 0xd4e2ff, side: THREE.DoubleSide })
  );
  rightRimStrip.position.set(6.8, 1.5, 3.0);
  rightRimStrip.lookAt(0, 0, 0);
  envScene.add(rightRimStrip);

  // Subtle soft bottom fill so curved bottom glass bezel stays clearly defined
  const lowBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3),
    new THREE.MeshBasicMaterial({ color: 0x353e52, side: THREE.DoubleSide })
  );
  lowBounce.position.set(0, -5.5, 3.5);
  lowBounce.lookAt(0, 0, 0);
  envScene.add(lowBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

// ─────────────────────────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────────────────────────
export async function initFilm(c3d, cov, overlayContext) {
  g2d = overlayContext;
  covCanvas = cov;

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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060709);
  scene.environment = buildStudioEnvironment(renderer);

  // 2. CAMERA SETUP (9:16 vertical field of view)
  camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 100);
  camera.position.set(0, 0.2, 11.2);
  camera.lookAt(0, -0.1, -0.8);

  // 3. STUDIO LIGHTS
  keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(-4.5, 4.2, 5.5);
  scene.add(keyLight);

  rimLight = new THREE.DirectionalLight(0xdde8ff, 2.2);
  rimLight.position.set(5.0, 2.5, -4.0);
  scene.add(rimLight);

  topLight = new THREE.DirectionalLight(0xf5f8ff, 2.2);
  topLight.position.set(0, 7.5, 2.5);
  scene.add(topLight);

  sweepLight = new THREE.DirectionalLight(0xffffff, 3.0);
  sweepLight.position.set(0, 2.5, 6.0);
  scene.add(sweepLight);

  accentLight = new THREE.PointLight(0x88b4ff, 1.2, 9);
  accentLight.position.set(2.8, 0.6, 3.2);
  scene.add(accentLight);

  // 4. HERO OBJECT: AUTHENTIC APPLE VISION PRO
  productGroup = new THREE.Group();
  scene.add(productGroup);

  // A. Front 3D Formed Smoked Laminated Optical Glass (Smooth radial dome mesh, zero facet artifacts!)
  const glassGeo = createSmoothCurvedVisorShell({
    scaleX: 0.99,
    scaleY: 0.99,
    radialSteps: 24,
    angularSteps: 140,
    domeHeight: 0.20,
    wrapX: 0.16,
    wrapY: 0.045,
    rimThickness: 0.04
  });

  const smokedGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x090b10),
    transparent: true,
    opacity: 0.68,
    roughness: 0.02,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    reflectivity: 1.0,
    envMapIntensity: 2.3,
    depthWrite: false
  });
  frontGlass = new THREE.Mesh(glassGeo, smokedGlassMat);
  frontGlass.position.z = 0.18;
  frontGlass.renderOrder = 10;
  productGroup.add(frontGlass);

  // B. Internal Glossy Jet-Black Optical Shield (Smooth radial curved backing — hides internal PCB when closed!)
  const shieldGeo = createSmoothCurvedVisorShell({
    scaleX: 0.955,
    scaleY: 0.945,
    radialSteps: 20,
    angularSteps: 128,
    domeHeight: 0.10,
    wrapX: 0.16,
    wrapY: 0.045,
    rimThickness: 0.0
  });

  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x030406),
    roughness: 0.08,
    metalness: 0.28,
    clearcoat: 0.95,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.25
  });
  innerShield = new THREE.Mesh(shieldGeo, shieldMat);
  innerShield.position.z = 0.06;
  innerShield.renderOrder = 6;
  productGroup.add(innerShield);

  // Subtle lower optical tracking sensor ports (authentic dark glass rim sensors)
  const camDotGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20);
  camDotGeo.rotateX(Math.PI / 2);
  const camDotMat = new THREE.MeshStandardMaterial({
    color: 0x0a0d14,
    roughness: 0.15,
    metalness: 0.9
  });
  [
    [-0.90, -0.45, -0.09],
    [-0.46, -0.39, 0.01],
    [0.46, -0.39, 0.01],
    [0.90, -0.45, -0.09]
  ].forEach(([cx, cy, czOff]) => {
    const camDot = new THREE.Mesh(camDotGeo, camDotMat);
    camDot.position.set(cx, cy, 0.06 + czOff);
    innerShield.add(camDot);
  });

  // C. CNC Aerospace Aluminum Midframe (Curved Brushed Silver Alloy Bezel)
  const outerBezelShape = createVisionProShape(1.035, 1.04, 140);
  const innerBezelHole = createVisionProHolePath(0.955, 0.94, 140);
  outerBezelShape.holes.push(innerBezelHole);

  const bezelGeo = new THREE.ExtrudeGeometry(outerBezelShape, {
    steps: 1,
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 5
  });
  bezelGeo.center();
  bendVisorGeometry(bezelGeo, 0.16, 0.045);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xc2cad4,
    roughness: 0.24,
    metalness: 0.88,
    envMapIntensity: 1.5
  });
  aluminumFrame = new THREE.Mesh(bezelGeo, aluminumMat);
  aluminumFrame.position.z = -0.04;
  aluminumFrame.renderOrder = 4;
  productGroup.add(aluminumFrame);

  // Digital Crown (Top Right Brow)
  const crownGroup = new THREE.Group();
  const crownBodyGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 32);
  crownBodyGeo.rotateZ(Math.PI / 2);
  crownGroup.add(new THREE.Mesh(crownBodyGeo, aluminumMat));
  const knurlGeo = new THREE.TorusGeometry(0.108, 0.008, 8, 28);
  knurlGeo.rotateY(Math.PI / 2);
  for (let k = -0.04; k <= 0.04; k += 0.02) {
    const knurl = new THREE.Mesh(knurlGeo, new THREE.MeshStandardMaterial({ color: 0x7c848f, metalness: 0.8, roughness: 0.35 }));
    knurl.position.x = k;
    crownGroup.add(knurl);
  }
  crownKnob = crownGroup;
  crownKnob.position.set(1.02, 0.77, -0.18);
  crownKnob.rotation.z = -0.24;
  productGroup.add(crownKnob);

  // Top Capture Button (Top Left Brow)
  const topBtnGeo = new THREE.CapsuleGeometry(0.042, 0.20, 8, 16);
  topBtnGeo.rotateZ(Math.PI / 2);
  topCaptureButton = new THREE.Mesh(topBtnGeo, aluminumMat);
  topCaptureButton.position.set(-1.02, 0.78, -0.18);
  topCaptureButton.rotation.z = 0.24;
  productGroup.add(topCaptureButton);

  // D. Dual-Silicon Logic Board (Apple M2 + R1 Coprocessor — visible only when separated in Exploded View)
  const boardGeo = createSmoothCurvedVisorShell({
    scaleX: 0.86,
    scaleY: 0.82,
    radialSteps: 14,
    angularSteps: 96,
    domeHeight: 0.02,
    wrapX: 0.16,
    wrapY: 0.045
  });
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x0e1219,
    roughness: 0.30,
    metalness: 0.82,
    side: THREE.DoubleSide
  });
  dualChipBoard = new THREE.Mesh(boardGeo, boardMat);
  dualChipBoard.position.z = -0.14;
  dualChipBoard.renderOrder = 3;
  productGroup.add(dualChipBoard);

  // Apple M2 & R1 Silicon Packages on curved PCB
  const chipGeo = new THREE.BoxGeometry(0.56, 0.56, 0.045);
  const chipMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.18,
    metalness: 0.94,
    envMapIntensity: 1.6
  });
  const m2Chip = new THREE.Mesh(chipGeo, chipMat);
  m2Chip.position.set(-0.62, -0.02, -0.04);
  m2Chip.rotation.y = 0.18;
  dualChipBoard.add(m2Chip);

  const r1Chip = new THREE.Mesh(chipGeo, chipMat);
  r1Chip.position.set(0.62, -0.02, -0.04);
  r1Chip.rotation.y = -0.18;
  dualChipBoard.add(r1Chip);

  const traceMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.95, roughness: 0.2 });
  for (let i = -4; i <= 4; i++) {
    const trace = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.68, 0.01), traceMat);
    const tx = i * 0.22;
    trace.position.set(tx, -0.02, 0.01 - 0.16 * tx * tx);
    dualChipBoard.add(trace);
  }

  // E. Dual Catadioptric 3-Element Pancake Lens Modules (Facing backwards into Light Seal)
  function createPancakeModule() {
    const mod = new THREE.Group();

    const barrelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.16, 40);
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x15181f,
      roughness: 0.35,
      metalness: 0.78
    });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.position.z = -0.05;
    mod.add(barrel);

    const lensGeo = new THREE.CylinderGeometry(0.40, 0.40, 0.035, 36);
    lensGeo.rotateX(Math.PI / 2);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x89a8ff,
      transparent: true,
      opacity: 0.55,
      roughness: 0.02,
      clearcoat: 1.0,
      reflectivity: 0.98
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.z = -0.12;
    mod.add(lens);

    const ridgeGeo = new THREE.TorusGeometry(0.28, 0.008, 12, 36);
    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x62dcff, emissive: 0x184866, emissiveIntensity: 0.7 });
    const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
    ridge.position.z = -0.14;
    mod.add(ridge);

    const oledGeo = new THREE.PlaneGeometry(0.48, 0.48);
    const oledMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide });
    const oledScreen = new THREE.Mesh(oledGeo, oledMat);
    oledScreen.position.z = 0.02;
    mod.add(oledScreen);

    return mod;
  }

  leftLensModule = createPancakeModule();
  leftLensModule.position.set(-0.74, -0.02, -0.24);
  leftLensModule.rotation.y = 0.14;
  leftLensModule.renderOrder = 4;
  productGroup.add(leftLensModule);

  rightLensModule = createPancakeModule();
  rightLensModule.position.set(0.74, -0.02, -0.24);
  rightLensModule.rotation.y = -0.14;
  rightLensModule.renderOrder = 4;
  productGroup.add(rightLensModule);

  // F. Contoured Grey Woven Fabric Light Seal (Deep cushioned rear enclosure matching photo)
  const outerSealShape = createVisionProShape(1.015, 1.015, 120);
  const innerSealHole = createVisionProHolePath(0.84, 0.80, 120);
  outerSealShape.holes.push(innerSealHole);

  const sealGeo = new THREE.ExtrudeGeometry(outerSealShape, {
    steps: 2,
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 5
  });
  sealGeo.center();
  bendVisorGeometry(sealGeo, 0.16, 0.045);

  const sealMat = new THREE.MeshStandardMaterial({
    color: 0x676d77,
    roughness: 0.90,
    metalness: 0.04,
    envMapIntensity: 0.75
  });
  rearSeal = new THREE.Mesh(sealGeo, sealMat);
  rearSeal.position.z = -0.52;
  rearSeal.renderOrder = 2;
  productGroup.add(rearSeal);

  // G. Rigid Side Audio Straps & Speaker Pods + Dual Knit Ribbed Head Band (Matching photo!)
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0xcfd4dc,
    roughness: 0.36,
    metalness: 0.18,
    envMapIntensity: 0.9
  });
  const podMat = new THREE.MeshStandardMaterial({
    color: 0xc4cad3,
    roughness: 0.40,
    metalness: 0.15
  });

  function createAudioTemple(sideSign) {
    const temple = new THREE.Group();

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sideSign * 1.62, 0.02, -0.36),
      new THREE.Vector3(sideSign * 1.65, 0.02, -0.92),
      new THREE.Vector3(sideSign * 1.59, 0.02, -1.45),
      new THREE.Vector3(sideSign * 1.48, 0.02, -1.92)
    ]);

    const armGeo = new THREE.TubeGeometry(curve, 28, 0.15, 18, false);
    armGeo.scale(0.45, 1.55, 1.0);
    const pos = armGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, pos.getX(i) + sideSign * 0.87);
    }
    pos.needsUpdate = true;
    armGeo.computeVertexNormals();

    const armMesh = new THREE.Mesh(armGeo, strapMat);
    temple.add(armMesh);

    // Sleek elongated temple audio pod bulge blending flush into arm (like photo)
    const speakerPodGeo = new THREE.CapsuleGeometry(0.16, 0.34, 10, 20);
    speakerPodGeo.rotateX(Math.PI / 2);
    speakerPodGeo.scale(0.55, 1.12, 1.0);
    const speakerPod = new THREE.Mesh(speakerPodGeo, podMat);
    speakerPod.position.set(sideSign * 1.64, 0.02, -0.98);
    temple.add(speakerPod);

    // Rear strap latch / Dual Knit hub connector
    const hubGeo = new THREE.CapsuleGeometry(0.11, 0.18, 8, 16);
    const hub = new THREE.Mesh(hubGeo, podMat);
    hub.position.set(sideSign * 1.49, 0.02, -1.90);
    temple.add(hub);

    return temple;
  }

  leftAudioStrap = createAudioTemple(-1);
  rightAudioStrap = createAudioTemple(1);
  productGroup.add(leftAudioStrap);
  productGroup.add(rightAudioStrap);

  // Dual Knit Head Band (Plush closely-packed ribbed knit cushions matching photo!)
  headbandGroup = new THREE.Group();
  const knitLightMat = new THREE.MeshStandardMaterial({
    color: 0xd5dae2,
    roughness: 0.88,
    metalness: 0.03,
    envMapIntensity: 0.65
  });
  const knitSpineMat = new THREE.MeshStandardMaterial({
    color: 0x9aa1ab,
    roughness: 0.88,
    metalness: 0.04
  });

  // 1) Rear Ribbed Knit Loop
  const rearBandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.48, 0.02, -1.92),
    new THREE.Vector3(-1.35, -0.04, -2.50),
    new THREE.Vector3(-0.75, -0.07, -2.86),
    new THREE.Vector3(0.0, -0.06, -2.98),
    new THREE.Vector3(0.75, -0.07, -2.86),
    new THREE.Vector3(1.35, -0.04, -2.50),
    new THREE.Vector3(1.48, 0.02, -1.92)
  ]);

  const rearSpineGeo = new THREE.TubeGeometry(rearBandCurve, 48, 0.095, 12, false);
  rearSpineGeo.scale(1.0, 2.3, 1.0);
  headbandGroup.add(new THREE.Mesh(rearSpineGeo, knitSpineMat));

  // Plush tightly-packed pillowy ribs along rear loop (height along Y, thin along tangent)
  const rearRibGeo = new THREE.SphereGeometry(0.13, 14, 12);
  rearRibGeo.scale(0.44, 1.95, 0.72); // X=tangent thickness, Y=band height, Z=radial pillow depth
  for (let i = 1; i < 42; i++) {
    const u = i / 42;
    const pt = rearBandCurve.getPointAt(u);
    const tangent = rearBandCurve.getTangentAt(u).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const radialOut = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const orthoUp = new THREE.Vector3().crossVectors(radialOut, tangent).normalize();
    const rib = new THREE.Mesh(rearRibGeo, knitLightMat);
    rib.position.copy(pt);
    const basis = new THREE.Matrix4().makeBasis(tangent, orthoUp, radialOut);
    rib.quaternion.setFromRotationMatrix(basis);
    headbandGroup.add(rib);
  }

  // Fit Dial knob on right rear temple hub
  const fitDialGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.09, 24);
  fitDialGeo.rotateZ(Math.PI / 2);
  const fitDial = new THREE.Mesh(fitDialGeo, strapMat);
  fitDial.position.set(1.55, 0.02, -1.96);
  headbandGroup.add(fitDial);

  // 2) Top Arch Ribbed Knit Strap (Plush closely-packed transverse ribs matching photo!)
  const topBandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.48, 0.06, -1.86),
    new THREE.Vector3(-1.30, 0.70, -1.72),
    new THREE.Vector3(-0.70, 1.08, -1.52),
    new THREE.Vector3(0.0, 1.20, -1.42),
    new THREE.Vector3(0.70, 1.08, -1.52),
    new THREE.Vector3(1.30, 0.70, -1.72),
    new THREE.Vector3(1.48, 0.06, -1.86)
  ]);

  const topSpineGeo = new THREE.TubeGeometry(topBandCurve, 48, 0.085, 12, false);
  headbandGroup.add(new THREE.Mesh(topSpineGeo, knitSpineMat));

  // Each top rib is wide across strap depth (Z ~ 0.34), thin along arch tangent, sleek & rounded
  const topRibGeo = new THREE.SphereGeometry(0.125, 14, 12);
  topRibGeo.scale(0.44, 0.68, 1.55); // X=tangent thickness, Y=strap thickness, Z=strap width
  for (let i = 1; i < 38; i++) {
    const u = i / 38;
    const pt = topBandCurve.getPointAt(u);
    const tangent = topBandCurve.getTangentAt(u).normalize();
    const widthApprox = new THREE.Vector3(0, 0, 1);
    const radialOut = new THREE.Vector3().crossVectors(tangent, widthApprox).normalize();
    const orthoWidth = new THREE.Vector3().crossVectors(radialOut, tangent).normalize();
    const rib = new THREE.Mesh(topRibGeo, knitLightMat);
    rib.position.copy(pt);
    const basis = new THREE.Matrix4().makeBasis(tangent, radialOut, orthoWidth);
    rib.quaternion.setFromRotationMatrix(basis);
    headbandGroup.add(rib);
  }

  productGroup.add(headbandGroup);

  // 5. SEAMLESS INFINITE DARK-FIELD STUDIO FLOOR & SUBTLE CAUSTIC RINGS (NO HARD HORIZON!)
  // Create radial fade canvas texture so the floor fades smoothly into #060709
  const floorFadeCanvas = document.createElement('canvas');
  floorFadeCanvas.width = 512;
  floorFadeCanvas.height = 512;
  const fctx = floorFadeCanvas.getContext('2d');
  const fgrad = fctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  fgrad.addColorStop(0, 'rgba(20, 24, 34, 1.0)');
  fgrad.addColorStop(0.55, 'rgba(10, 12, 18, 0.6)');
  fgrad.addColorStop(1, 'rgba(6, 7, 9, 0.0)');
  fctx.fillStyle = fgrad;
  fctx.fillRect(0, 0, 512, 512);
  const floorAlphaTex = new THREE.CanvasTexture(floorFadeCanvas);

  const floorGeo = new THREE.CircleGeometry(7.5, 64);
  const floorMat = new THREE.MeshBasicMaterial({
    map: floorAlphaTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.55, -0.8);
  scene.add(floor);

  for (let i = 0; i < 4; i++) {
    const cGeo = new THREE.RingGeometry(0.95 + i * 0.45, 0.985 + i * 0.45, 72);
    const cMat = new THREE.MeshBasicMaterial({
      color: 0x7cb8ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.12
    });
    const cRing = new THREE.Mesh(cGeo, cMat);
    cRing.rotation.x = -Math.PI / 2;
    cRing.position.set(0, -2.53, -0.8);
    scene.add(cRing);
    causticRings.push(cRing);
  }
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

    g2d.font = '200 82px "Inter Tight"';
    g2d.fillStyle = '#FFFFFF';
    g2d.letterSpacing = '18px';
    g2d.fillText('APPLE VISION PRO', W / 2 + 9, 145);

    g2d.letterSpacing = '0px';
    g2d.font = '300 22px "Inter"';
    g2d.fillStyle = 'rgba(180, 198, 255, 0.82)';
    g2d.fillText('The Era of Spatial Computing  •  Dual Silicon Architecture', W / 2, 185);
  }
  g2d.restore();

  drawFrostedSubtitles(t);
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

  g2d.fillStyle = 'rgba(16, 18, 24, 0.88)';
  roundRect(g2d, M, barY, barW, barH, r);
  g2d.fill();

  g2d.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  g2d.lineWidth = 1.5;
  roundRect(g2d, M, barY, barW, barH, r);
  g2d.stroke();

  const topGrad = g2d.createLinearGradient(M, barY, M + barW, barY);
  topGrad.addColorStop(0, '#8FA8FF');
  topGrad.addColorStop(0.5, '#FFFFFF');
  topGrad.addColorStop(1, '#62DCFF');
  g2d.strokeStyle = topGrad;
  g2d.lineWidth = 2.0;
  g2d.beginPath();
  g2d.moveTo(M + r, barY);
  g2d.lineTo(M + barW - r, barY);
  g2d.stroke();

  g2d.font = '700 15px "JetBrains Mono"';
  g2d.fillStyle = '#8FBFFF';
  g2d.textAlign = 'left';
  g2d.fillText(current.lead || 'SPATIAL ARCHITECTURE', M + 32, barY + 36);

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
  g2d.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  g2d.lineWidth = 1;
  g2d.beginPath();
  g2d.moveTo(M, yBot - 20);
  g2d.lineTo(W - M, yBot - 20);
  g2d.stroke();

  g2d.font = '600 13px "JetBrains Mono"';
  g2d.fillStyle = 'rgba(255, 255, 255, 0.45)';
  g2d.textAlign = 'left';
  g2d.fillText('SPATIAL OPTICS  //  DUAL SILICON  //  23M PIXELS 4K MIKRO-OLED', M, yBot);

  const secs = Math.floor(t);
  const frames = Math.floor((t % 1) * 24);
  const tc = `00:00:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  g2d.textAlign = 'right';
  g2d.fillText(tc, W - M, yBot);

  const ledPulse = 0.5 + 0.5 * Math.sin(t * 8.0);
  g2d.fillStyle = `rgba(143, 191, 255, ${0.4 + 0.6 * ledPulse})`;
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

function setUnifiedPositions() {
  frontGlass.position.z = 0.18;
  frontGlass.rotation.y = 0;
  frontGlass.material.opacity = 0.68;
  innerShield.position.z = 0.06;
  innerShield.rotation.y = 0;
  aluminumFrame.position.z = -0.04;
  dualChipBoard.position.z = -0.14;
  dualChipBoard.rotation.y = 0;
  dualChipBoard.visible = false; // Completely hidden inside sealed unit so zero internal bleed!
  leftLensModule.position.z = -0.24;
  leftLensModule.rotation.y = 0.14;
  leftLensModule.visible = false;
  rightLensModule.position.z = -0.24;
  rightLensModule.rotation.y = -0.14;
  rightLensModule.visible = false;
  rearSeal.position.z = -0.52;
  leftAudioStrap.position.z = 0;
  rightAudioStrap.position.z = 0;
  headbandGroup.position.z = 0;
}

// ─────────────────────────────────────────────────────────────
// 3D ANIMATION DISPATCHER (PER SCENE TIMELINE)
// ─────────────────────────────────────────────────────────────
export function renderFilm(t) {
  crownKnob.rotation.x = t * 1.8;

  const orbitSpeed = 0.08;
  const baseCamX = Math.sin(t * orbitSpeed) * 0.6;

  const sweepAngle = t * 1.1;
  sweepLight.position.set(Math.cos(sweepAngle) * 5.5, 2.5, Math.sin(sweepAngle) * 5.5);

  causticRings.forEach((ring, idx) => {
    const ringT = (t * 0.75 + idx * 0.45) % 2.2;
    const rScale = 0.8 + ringT * 1.5;
    ring.scale.set(rScale, rScale, 1);
    ring.material.opacity = (1.0 - ringT / 2.2) * 0.14;
  });

  // SCENE 0: HERO 3/4 VIEW (0.0s – 12.0s) — Full Apple Vision Pro + Dual Knit Band centered cleanly
  if (t < 12.0) {
    const pIntro = seg(t, 0, 11.0);
    camera.position.set(baseCamX * 0.35, 0.75 + pIntro * 0.12, 13.8 - pIntro * 0.6);
    camera.lookAt(0, -0.05, -1.2);

    // Angle facing slightly right (+Y rotation) exactly matching reference photo!
    productGroup.rotation.y = 0.56 - pIntro * 0.22;
    productGroup.rotation.x = 0.08 - pIntro * 0.03;
    productGroup.position.set(0.55, -0.18, 0);

    setUnifiedPositions();
  }
  // SCENE 1: CURVED GLASS CONTOUR & BEVEL MACRO (12.0s – 26.0s)
  else if (t < 26.0) {
    const pS1 = seg(t, 12.0, 26.0);
    camera.position.set(-0.4 + Math.sin(t * 0.3) * 0.15, 0.55, 11.8 - pS1 * 0.5);
    camera.lookAt(0, -0.05, -1.0);

    productGroup.rotation.y = 0.34 + pS1 * 0.30;
    productGroup.rotation.x = 0.11 + Math.cos(t * 0.3) * 0.03;
    productGroup.position.set(0.42, -0.16, 0);

    setUnifiedPositions();
    frontGlass.position.z = 0.20 + Math.sin(t * 2.0) * 0.015;
  }
  // SCENE 2: EXPLODED VIEW & THE DUAL-ENGINE SNAP (26.0s – 40.0s)
  else if (t < 40.0) {
    const tSnap = 38.0;
    let explodeFactor;

    if (t < 36.8) {
      explodeFactor = seg(t, 26.0, 31.0);
    } else if (t < 37.82) {
      explodeFactor = 1.0;
    } else {
      explodeFactor = 1.0 - E_IN(clamp((t - 37.82) / 0.18));
    }

    const postSnapDrift = t >= tSnap ? seg(t, tSnap, 40.0) : 0;

    // Side-3/4 exploded angle so layers separate diagonally across screen width!
    camera.position.set(baseCamX * 0.3, 1.35 + postSnapDrift * 0.25, 17.0 - postSnapDrift * 2.4);
    camera.lookAt(0, -0.05, -1.2);

    productGroup.rotation.y = -0.82 + (1 - explodeFactor) * 0.30 + postSnapDrift * 0.14;
    productGroup.rotation.x = 0.12 - postSnapDrift * 0.04;
    productGroup.position.set(-0.95 + (1 - explodeFactor) * 1.45, -0.15, 0);

    const isExploded = explodeFactor > 0.02;
    dualChipBoard.visible = isExploded;
    leftLensModule.visible = isExploded;
    rightLensModule.visible = isExploded;
    frontGlass.material.opacity = isExploded ? (0.40 + (1 - explodeFactor) * 0.28) : 0.68;

    frontGlass.position.z = 0.18 + explodeFactor * 2.15;
    innerShield.position.z = 0.06 + explodeFactor * 1.15;
    aluminumFrame.position.z = -0.04;
    dualChipBoard.position.z = -0.14 - explodeFactor * 0.85;
    leftLensModule.position.z = -0.24 - explodeFactor * 1.65;
    rightLensModule.position.z = -0.24 - explodeFactor * 1.65;
    rearSeal.position.z = -0.52 - explodeFactor * 2.35;
    leftAudioStrap.position.z = -explodeFactor * 2.55;
    rightAudioStrap.position.z = -explodeFactor * 2.55;
    headbandGroup.position.z = -explodeFactor * 2.75;

    frontGlass.rotation.y = explodeFactor * 0.05;
    dualChipBoard.rotation.y = -explodeFactor * 0.05;
    leftLensModule.rotation.y = 0.14 + explodeFactor * 0.08;
    rightLensModule.rotation.y = -0.14 - explodeFactor * 0.08;

    if (t >= 38.0 && t <= 38.35) {
      accentLight.intensity = 2.6;
      topLight.intensity = 3.8;
    } else {
      accentLight.intensity = 1.8;
      topLight.intensity = 2.4;
    }
  }
  // SCENE 3: SPATIAL AUDIO & SIDE TEMPLES (40.0s – 52.0s)
  else if (t < 52.0) {
    const pS3 = seg(t, 40.0, 52.0);
    camera.position.set(1.6, 2.3, 12.6);
    camera.lookAt(0, -0.15, -1.2);

    productGroup.rotation.y = 0.76 - pS3 * 0.36;
    productGroup.rotation.x = 0.14;
    productGroup.position.set(0.58, -0.20, 0);

    setUnifiedPositions();
  }
  // SCENE 4: HERO VISOR & THE SPATIAL ERA (52.0s – 64.0s)
  else {
    const pEnd = seg(t, 52.0, 64.0);
    camera.position.set(baseCamX * 0.35, 0.72, 13.4 + pEnd * 0.9);
    camera.lookAt(0, -0.05, -1.2);

    productGroup.rotation.y = 0.52 - pEnd * 0.18;
    productGroup.rotation.x = 0.06;
    productGroup.position.set(0.55, -0.18, 0);

    setUnifiedPositions();

    if (t > 63.2) {
      const fadeAlpha = clamp((t - 63.2) / 0.8);
      g2d.fillStyle = `rgba(6, 7, 9, ${fadeAlpha})`;
      g2d.fillRect(0, 0, W, H);
    }
  }

  renderer.render(scene, camera);
  drawOverlay(t);
}
