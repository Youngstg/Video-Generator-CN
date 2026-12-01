// NVIDIA RTX GPU Teardown — Exploded Teardown Engine (Vertical 1080×1920)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eio, track } from '/core/lib.js';
import { createFanShroud, createHeatsink, createMidplate, createPCB, createBackplate } from './parts.js';
import { initOverlay, drawOverlay, overlayTexts } from './overlay.js';
import * as TL from './timeline.js';

const W = 1080, H = 1920;
const Q = new URLSearchParams(location.search);

// ---------- Renderer & Post-Processing ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, W / H, 10, 5000);

const post = makePost(renderer, scene, camera, W, H, {
  ssaa: 2,
  ao: true,
  aoRadius: 6,
  aoThickness: 5,
  aoScale: 1.5,
  aoAmt: 0.65
});
post.dof.maxCoc = 0; // Disable heavy artificial camera blur so CAD geometry & textures remain razor-sharp!
post.bloom.strength = 0.22;
post.bloom.radius = 0.45;
post.bloom.threshold = 1.4;
post.vig.uniforms.amt.value = 0.32;
post.vig.uniforms.contrast.value = 0.08;

// Dark Graphite Seamless Studio Background
{
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(540, 850, 80, 540, 960, 1150);
  gr.addColorStop(0, '#2c2e33');
  gr.addColorStop(0.48, '#18191c');
  gr.addColorStop(1, '#0d0e10');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1080, 1920);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}

// Studio PBR Environment
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;

// Key & Rim Lights
const keyLight = new THREE.DirectionalLight('#fff4e8', 1.85);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
Object.assign(keyLight.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, near: 50, far: 2000 });
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.08;
scene.add(keyLight, keyLight.target);

const rimLight = new THREE.DirectionalLight('#dce6f8', 1.4);
rimLight.position.set(-200, 300, -250);
scene.add(rimLight);

const fillLight = new THREE.HemisphereLight('#cdd5e0', '#151618', 0.4);
scene.add(fillLight);

// Soft Contact Shadow Floor
const floorGeom = new THREE.PlaneGeometry(3000, 3000);
const floorMat = new THREE.ShadowMaterial({ color: '#000000', opacity: 0.42 });
const floor = new THREE.Mesh(floorGeom, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -85;
floor.receiveShadow = true;
scene.add(floor);

// ---------- 5 GPU Assembly Layers ----------
const root = new THREE.Group();
scene.add(root);

const L = {
  backplate: createBackplate(304, 137, 2.0),
  pcb: createPCB(290, 126, 1.8),
  midplate: createMidplate(298, 132, 2.2),
  heatsink: createHeatsink(296, 130, 24),
  shroud: createFanShroud(304, 137, 18)
};

for (const k of TL.LAYERS) {
  root.add(L[k]);
}

// ---------- Animation & Layer Motion ----------
const pop = x => 1 - Math.pow(1 - ss(x), 3);

function layerE(k, t) {
  const up = pop(seg(t, TL.UP[k], TL.UP[k] + TL.UPDUR));
  const down = eio(seg(t, TL.DOWN[k], TL.DOWN[k] + TL.DOWNDUR));
  return up * (1 - down);
}

function layerY(k, t) {
  const e = layerE(k, t);
  const restY = TL.ASSEMBLED_Y[k];
  const explodeY = TL.EXPLODE_Y[k];
  // Slight floating oscillation during explosion when apart
  const fl = e > 0.8 && t < TL.T_SNAP ? Math.sin(t * 1.8 + TL.UP[k]) * 0.8 : 0;
  return lerp(restY, explodeY, e) + fl;
}

// ---------- Camera Track & Interpolation ----------
const keys = TL.CAM.map(k => {
  const [t, mode] = k;
  let eye, tgt, fov;
  if (mode === 'o') {
    const [, , az, el, dist, tg, f, shiftY = 0] = k;
    const A = az * Math.PI / 180, E = el * Math.PI / 180;
    tgt = new THREE.Vector3(tg[0], tg[1] + shiftY, tg[2]);
    eye = tgt.clone().add(new THREE.Vector3(
      dist * Math.cos(E) * Math.sin(A),
      dist * Math.sin(E),
      dist * Math.cos(E) * Math.cos(A)
    ));
    fov = f;
  } else {
    const [, , e, tg, f] = k;
    eye = new THREE.Vector3(...e);
    tgt = new THREE.Vector3(...tg);
    fov = f;
  }
  return { t, v: [eye.x, eye.y, eye.z, tgt.x, tgt.y, tgt.z, fov] };
});

const camTrack = track(keys.map(k => [k.t, k.v]));

function setCamera(t) {
  const [ex, ey, ez, tx, ty, tz, fov] = camTrack(t);
  camera.position.set(ex, ey, ez);
  camera.fov = fov;
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();

  // Dynamic light follows camera angle
  const A = Math.atan2(ex - tx, ez - tz);
  keyLight.position.set(
    tx + 280 * Math.sin(A - 0.7),
    ty + 420,
    tz + 280 * Math.cos(A - 0.7)
  );
  keyLight.target.position.set(tx, ty, tz);
}

// Helper: Get World coordinates of a layer anchor point
const world = (k, x = 0, y = 0, z = 0) => {
  const ly = k ? L[k].position.y : 0;
  return new THREE.Vector3(x, ly + y, z);
};

// Events for audio mixer / cues
const EV = [];
for (const k of TL.LAYERS) {
  EV.push({ t: TL.UP[k], type: 'launch', layer: k });
  EV.push({ t: TL.DOWN[k] + TL.DOWNDUR, type: 'land', layer: k });
}
EV.push({ t: TL.T_EXPLODE, type: 'explode' });
EV.push({ t: TL.T_MACRO_VC, type: 'diveVC' });
EV.push({ t: TL.T_MACRO_DIE, type: 'diveDie' });
EV.push({ t: TL.T_MACRO_VRM, type: 'diveVRM' });
EV.push({ t: TL.T_SNAP, type: 'snap' });
EV.push({ t: TL.T_DIMS, type: 'dims' });
EV.push({ t: TL.T_CARD, type: 'card' });
EV.sort((a, b) => a.t - b.t);

window.EV = EV;
window.DUR = TL.DUR;

// Render loop for frame t
await initOverlay();

window.render = (t) => {
  // Update layer elevations
  for (const k of TL.LAYERS) {
    L[k].position.y = layerY(k, t);
  }

  // Rotate fan blades
  const fanRot = t * 14.0;
  if (L.shroud.userData.fan1) L.shroud.userData.fan1.rotation.y = fanRot;
  if (L.shroud.userData.fan2) L.shroud.userData.fan2.rotation.y = -fanRot;

  // Update camera and lighting
  setCamera(t);

  // Render 3D scene + post-processing
  post.composer.render();

  // Draw 2D overlay marks, leader lines, dimensions, subtitles
  drawOverlay(t, camera, { world, layers: L, W, H });
};

window.TEXTS = () => overlayTexts();

await document.fonts.ready;
window.render(Number(Q.get('t') || 0));
window.READY = true;
