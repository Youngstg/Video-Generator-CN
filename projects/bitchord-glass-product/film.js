// film.js — Glass Product Render Director for BitChord (Vertical 1080×1920)
// High-craft launch film: Dark-field studio, clear & frosted glass, strip-light sweeps, exploded view with snap, caustics.
import * as THREE from 'three';
import { clamp, lerp, seg, E, E_OUT, E_IN, E_INOUT, snap, lin, BPM, BEAT, E8, E16, BAR } from './ease.js';

export const DUR = 64.0;
export const W = 1080, H = 1920;

let CUES = [];
let renderer, scene, camera, g2d;
let productGroup, frontGlass, rearGlass, titaniumBand, albumPlate, dacBoard, lightGuide, floorMesh;
let sweepLight, keyLight, rimLight, topLight, accentLight;
let causticRings = [];

// Dynamic 2D Canvas Texture for Apple Music Inspired UI
let uiCanvas, uiCtx, uiTexture;

export async function initFilm(canvas3d, canvasOverlay, ctx2d) {
  g2d = ctx2d;

  // Load voice cues
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : [];
  } catch (e) {
    console.warn('Could not load cues.json:', e);
  }

  // 1. DYNAMIC UI CANVAS (Apple Music Glass UI)
  uiCanvas = document.createElement('canvas');
  uiCanvas.width = 1024;
  uiCanvas.height = 2048;
  uiCtx = uiCanvas.getContext('2d');
  uiTexture = new THREE.CanvasTexture(uiCanvas);
  uiTexture.colorSpace = THREE.SRGBColorSpace;

  // 2. THREE.JS RENDERER & SCENE
  renderer = new THREE.WebGLRenderer({
    canvas: canvas3d,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(W, H);
  renderer.setPixelRatio(1.0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.35;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060709);

  // Camera: 38 deg FOV for portrait product rendering
  camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
  camera.position.set(0, 0, 7.5);

  // 3. PHYSICAL STUDIO STRIP LIGHTS (Real emissive planes for crisp reflections)
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  
  // Left tall strip
  const leftStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 8), stripMat);
  leftStrip.position.set(-3.2, 0.5, 2.0);
  leftStrip.rotation.y = Math.PI / 4;
  scene.add(leftStrip);

  // Right rim strip
  const rightStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 8), stripMat);
  rightStrip.position.set(3.2, 0.5, -1.0);
  rightStrip.rotation.y = -Math.PI / 4;
  scene.add(rightStrip);

  // Top strip
  const topStrip = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.3), stripMat);
  topStrip.position.set(0, 4.5, 0.5);
  topStrip.rotation.x = Math.PI / 3;
  scene.add(topStrip);

  // Directional lights for shading
  keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.position.set(-4, 3, 4);
  scene.add(keyLight);

  rimLight = new THREE.DirectionalLight(0xffffff, 4.0);
  rimLight.position.set(4, 2, -3);
  scene.add(rimLight);

  topLight = new THREE.DirectionalLight(0xeef4ff, 2.0);
  topLight.position.set(0, 7, 2);
  scene.add(topLight);

  // Orbiting sweep strip
  sweepLight = new THREE.DirectionalLight(0xffffff, 5.0);
  sweepLight.position.set(0, 1, 6);
  scene.add(sweepLight);

  // Rim accent light grazing from side
  accentLight = new THREE.PointLight(0xfa243c, 2.5, 14);
  accentLight.position.set(2.8, -1.0, 2.2);
  scene.add(accentLight);

  // 4. HERO OBJECT GEOMETRY (THE BITCHORD MONOLITH)
  productGroup = new THREE.Group();
  scene.add(productGroup);

  const pw = 2.3, ph = 4.4, pr = 0.32;
  const shape = new THREE.Shape();
  const x = -pw / 2, y = -ph / 2;
  shape.moveTo(x + pr, y);
  shape.lineTo(x + pw - pr, y);
  shape.quadraticCurveTo(x + pw, y, x + pw, y + pr);
  shape.lineTo(x + pw, y + ph - pr);
  shape.quadraticCurveTo(x + pw, y + ph, x + pw - pr, y + ph);
  shape.lineTo(x + pr, y + ph);
  shape.quadraticCurveTo(x, y + ph, x, y + ph - pr);
  shape.lineTo(x, y + pr);
  shape.quadraticCurveTo(x, y, x + pr, y);

  const extrudeSettings = {
    steps: 2,
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 6
  };

  const glassGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  glassGeo.center();

  // Material: Ultra-Clear Precision Optical Glass (Crystal pure center, reflective bevels)
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff),
    transparent: true,
    opacity: 0.12,
    roughness: 0.02,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 0.98,
    depthWrite: false
  });

  // Front Glass Shell
  frontGlass = new THREE.Mesh(glassGeo, clearGlassMat);
  frontGlass.position.z = 0.22;
  frontGlass.renderOrder = 10;
  productGroup.add(frontGlass);

  // Rear Glass Shell
  rearGlass = new THREE.Mesh(glassGeo, clearGlassMat.clone());
  rearGlass.position.z = -0.22;
  rearGlass.renderOrder = 1;
  productGroup.add(rearGlass);

  // Satin Titanium Perimeter Band (HOLLOW BEZEL FRAME - doesn't block interior!)
  const outerBandShape = new THREE.Shape();
  const obw = pw + 0.06, obh = ph + 0.06, obr = pr + 0.02;
  const obx = -obw / 2, oby = -obh / 2;
  outerBandShape.moveTo(obx + obr, oby);
  outerBandShape.lineTo(obx + obw - obr, oby);
  outerBandShape.quadraticCurveTo(obx + obw, oby, obx + obw, oby + obr);
  outerBandShape.lineTo(obx + obw, oby + obh - obr);
  outerBandShape.quadraticCurveTo(obx + obw, oby + obh, obx + obw - obr, oby + obh);
  outerBandShape.lineTo(obx + obr, oby + obh);
  outerBandShape.quadraticCurveTo(obx, oby + obh, obx, oby + obh - obr);
  outerBandShape.lineTo(obx, oby + obr);
  outerBandShape.quadraticCurveTo(obx, oby, obx + obr, oby);

  // Inner cutout hole so the interior is 100% hollow
  const innerBandHole = new THREE.Path();
  const ibw = pw - 0.04, ibh = ph - 0.04, ibr = pr - 0.02;
  const ibx = -ibw / 2, iby = -ibh / 2;
  innerBandHole.moveTo(ibx + ibr, iby);
  innerBandHole.lineTo(ibx + ibw - ibr, iby);
  innerBandHole.quadraticCurveTo(ibx + ibw, iby, ibx + ibw, iby + ibr);
  innerBandHole.lineTo(ibx + ibw, iby + ibh - ibr);
  innerBandHole.quadraticCurveTo(ibx + ibw, iby + ibh, ibx + ibw - ibr, iby + ibh);
  innerBandHole.lineTo(ibx + ibr, iby + ibh);
  innerBandHole.quadraticCurveTo(ibx, iby + ibh, ibx, iby + ibh - ibr);
  innerBandHole.lineTo(ibx, iby + ibr);
  innerBandHole.quadraticCurveTo(ibx, iby, ibx + ibr, iby);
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

  const bandMat = new THREE.MeshStandardMaterial({
    color: 0x8a929d,
    roughness: 0.28,
    metalness: 0.88
  });
  titaniumBand = new THREE.Mesh(bandGeo, bandMat);
  titaniumBand.position.z = 0;
  titaniumBand.renderOrder = 3;
  productGroup.add(titaniumBand);

  // Internal Layer 1: Dynamic Apple Music UI Screen Plate
  const plateGeo = new THREE.PlaneGeometry(pw - 0.04, ph - 0.04);
  const albumMat = new THREE.MeshBasicMaterial({
    map: uiTexture,
    side: THREE.DoubleSide
  });
  albumPlate = new THREE.Mesh(plateGeo, albumMat);
  albumPlate.position.z = 0.08;
  albumPlate.renderOrder = 5;
  productGroup.add(albumPlate);

  // Internal Layer 2: Audiophile DAC Board (Gold Circuitry on Obsidian)
  const dacGeo = new THREE.PlaneGeometry(pw - 0.08, ph - 0.08);
  const dacMat = new THREE.MeshStandardMaterial({
    color: 0x090b0e,
    roughness: 0.22,
    metalness: 0.75,
    side: THREE.DoubleSide
  });
  dacBoard = new THREE.Mesh(dacGeo, dacMat);
  dacBoard.position.z = -0.08;
  dacBoard.renderOrder = 4;
  productGroup.add(dacBoard);
  productGroup.add(dacBoard);

  // Chip box: Bit-Perfect DAC
  const chipGeo = new THREE.BoxGeometry(0.75, 0.75, 0.05);
  const chipMat = new THREE.MeshStandardMaterial({
    color: 0x161a20,
    roughness: 0.25,
    metalness: 0.95
  });
  const dacChip = new THREE.Mesh(chipGeo, chipMat);
  dacChip.position.set(0, -0.6, 0.03);
  dacBoard.add(dacChip);

  // Golden traces along board
  const traceGeo = new THREE.PlaneGeometry(0.045, 1.4);
  const traceMat = new THREE.MeshBasicMaterial({ color: 0xd4af37 });
  for (let i = -3; i <= 3; i++) {
    const trace = new THREE.Mesh(traceGeo, traceMat);
    trace.position.set(i * 0.24, -0.6, 0.02);
    dacBoard.add(trace);
  }

  // Cyan status LED on DAC chip
  const ledGeo = new THREE.SphereGeometry(0.04, 16, 16);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x00f2fe });
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0.26, -0.36, 0.05);
  dacBoard.add(led);

  // Light Guide Loop
  const ringGeo = new THREE.TorusGeometry(1.3, 0.03, 16, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x62dcff,
    transparent: true,
    opacity: 0.85
  });
  lightGuide = new THREE.Mesh(ringGeo, ringMat);
  lightGuide.scale.set(0.85, 1.6, 1);
  lightGuide.position.z = 0.0;
  productGroup.add(lightGuide);

  // 5. REFLECTIVE BLACK MIRROR FLOOR & CAUSTICS
  const floorGeo = new THREE.PlaneGeometry(30, 30);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x040507,
    roughness: 0.08,
    metalness: 0.92
  });
  floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -3.2;
  scene.add(floorMesh);

  // Initialize Caustic Rings on Floor
  for (let i = 0; i < 6; i++) {
    const rGeo = new THREE.RingGeometry(0.2, 0.35, 64);
    const rMat = new THREE.MeshBasicMaterial({
      color: 0x7928ca,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    const cRing = new THREE.Mesh(rGeo, rMat);
    cRing.rotation.x = -Math.PI / 2;
    cRing.position.y = -3.18;
    scene.add(cRing);
    causticRings.push(cRing);
  }
}

// ─────────────────────────────────────────────────────────────
// DRAW DYNAMIC APPLE MUSIC UI ONTO INTERNAL SCREEN TEXTURE
// ─────────────────────────────────────────────────────────────
function updateDynamicUITexture(t) {
  const ctx = uiCtx;
  const cw = uiCanvas.width, ch = uiCanvas.height;

  // Background: Dynamic Liquid Mesh Gradient (Apple Music style)
  const grad = ctx.createLinearGradient(0, 0, cw, ch);
  const hCycle = (t * 0.08) % 1.0;
  grad.addColorStop(0, '#FA243C'); // Apple Music Coral Red
  grad.addColorStop(0.45, '#7928CA'); // Deep Violet
  grad.addColorStop(0.8, '#0070F3'); // Electric Blue
  grad.addColorStop(1, '#00DFD8'); // Cyan
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);

  // Frosted acrylic dark wash
  ctx.fillStyle = 'rgba(10, 12, 18, 0.45)';
  ctx.fillRect(0, 0, cw, ch);

  // Top Status Bar: Streaming Badges
  ctx.save();
  ctx.font = '700 24px "JetBrains Mono"';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.textAlign = 'left';
  ctx.fillText('BITCHORD v2.4 // YOUTUBE MUSIC', 70, 90);

  // Badges: Lossless & Bit-Perfect DAC
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  roundRect(ctx, cw - 380, 58, 310, 48, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();

  ctx.font = '700 20px "JetBrains Mono"';
  ctx.fillStyle = '#62DCFF';
  ctx.textAlign = 'center';
  ctx.fillText('HI-RES LOSSLESS 24/96', cw - 225, 90);
  ctx.restore();

  // Hero Album Artwork Card
  const cardS = 520;
  const cardX = (cw - cardS) / 2;
  const cardY = 160;

  ctx.save();
  // Shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 20;

  // Album Artwork Gradient
  const artGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardS, cardY + cardS);
  artGrad.addColorStop(0, '#FF4B4B');
  artGrad.addColorStop(0.5, '#9B51E0');
  artGrad.addColorStop(1, '#2D9CDB');
  ctx.fillStyle = artGrad;
  roundRect(ctx, cardX, cardY, cardS, cardS, 32);
  ctx.fill();
  ctx.restore();

  // Floating Vinyl disc peeking from behind
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  for (let r = 80; r <= 220; r += 28) {
    ctx.beginPath();
    ctx.arc(cardX + cardS / 2, cardY + cardS / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Center label
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(cardX + cardS / 2, cardY + cardS / 2, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '800 22px "Inter Tight"';
  ctx.fillStyle = '#FFF';
  ctx.textAlign = 'center';
  ctx.fillText('BITCHORD', cardX + cardS / 2, cardY + cardS / 2 + 8);
  ctx.restore();

  // Song Title & Artist
  ctx.save();
  ctx.font = '800 56px "Inter Tight"';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText('Aura (BitChord Lossless)', cw / 2, 760);

  ctx.font = '500 32px "Inter"';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fillText('Kushagra Singh  •  YouTube Music Client', cw / 2, 815);
  ctx.restore();

  // Player Progress Bar & "Best Part" Button
  const barY = 880;
  const pW = cw - 160;
  ctx.save();
  // Background track
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  roundRect(ctx, 80, barY, pW, 10, 5);
  ctx.fill();

  // Active progress (synced to t)
  const trackProgress = (t / DUR);
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 80, barY, pW * trackProgress, 10, 5);
  ctx.fill();

  // Time stamps
  ctx.font = '600 22px "JetBrains Mono"';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.textAlign = 'left';
  const curM = Math.floor(t / 60), curS = Math.floor(t % 60);
  ctx.fillText(`0${curM}:${curS.toString().padStart(2, '0')}`, 80, barY + 40);

  ctx.textAlign = 'right';
  const rem = Math.max(0, DUR - t);
  const remM = Math.floor(rem / 60), remS = Math.floor(rem % 60);
  ctx.fillText(`-0${remM}:${remS.toString().padStart(2, '0')}`, cw - 80, barY + 40);

  // "BEST PART" Skip Pill (Iconic BitChord Feature)
  const bpX = cw / 2 - 100, bpY = barY + 16;
  ctx.fillStyle = 'rgba(98, 220, 255, 0.22)';
  roundRect(ctx, bpX, bpY, 200, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#62DCFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '700 18px "JetBrains Mono"';
  ctx.fillStyle = '#62DCFF';
  ctx.textAlign = 'center';
  ctx.fillText('★ BEST PART', cw / 2, bpY + 25);
  ctx.restore();

  // ANIMATED WORD-BY-WORD SYNCED LYRICS (Apple Music Style)
  const lyricY = 1010;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 34, 0.7)';
  roundRect(ctx, 60, lyricY, cw - 120, 540, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.stroke();

  // Header tag
  ctx.font = '700 22px "JetBrains Mono"';
  ctx.fillStyle = '#A98BFF';
  ctx.textAlign = 'left';
  ctx.fillText('// LIVE SYNCED LYRICS (WORD-BY-WORD)', 90, lyricY + 50);

  const lyrics = [
    { text: 'Katalog tak terbatas YouTube Music', active: t < 12.0 },
    { text: 'Berpadu keanggunan liquid frosted glass', active: t >= 12.0 && t < 26.0 },
    { text: 'Dukungan bit-perfect USB DAC tanpa kompresi', active: t >= 26.0 && t < 40.0 },
    { text: 'Transisi cerdas Automix DJ dan beat-matching', active: t >= 40.0 && t < 52.0 },
    { text: 'Mendengar cahaya dalam kejernihan sempurna', active: t >= 52.0 }
  ];

  lyrics.forEach((line, idx) => {
    const yL = lyricY + 130 + idx * 75;
    ctx.font = line.active ? '700 38px "Inter Tight"' : '400 32px "Inter Tight"';
    ctx.fillStyle = line.active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.35)';

    // Glow on active line
    if (line.active) {
      ctx.shadowColor = '#62DCFF';
      ctx.shadowBlur = 15;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fillText(line.text, 90, yL);
    ctx.shadowBlur = 0;
  });
  ctx.restore();

  // Realtime Audio Equalizer Bars at bottom of screen
  const eqY = 1630;
  ctx.save();
  ctx.font = '700 20px "JetBrains Mono"';
  ctx.fillStyle = '#62DCFF';
  ctx.textAlign = 'left';
  ctx.fillText('AUDIO BUFFER SPECTRUM (32-BIT / 384KHZ)', 80, eqY);

  const numBars = 32;
  const barWidth = (cw - 160) / numBars - 6;
  for (let b = 0; b < numBars; b++) {
    const bx = 80 + b * (barWidth + 6);
    const bHeight = 15 + Math.abs(Math.sin(b * 0.4 + t * 9.0)) * 120 * Math.sin(b * 0.1 + t * 4.0);
    ctx.fillStyle = b % 2 === 0 ? '#62DCFF' : '#A98BFF';
    roundRect(ctx, bx, eqY + 30 + (120 - bHeight), barWidth, bHeight, 4);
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
    g2d.fillText('A GLASS PRODUCT FILM  //  BITCHORD OPEN-SOURCE', W / 2, 70);

    // Main Hero Title: BITCHORD (ultra-thin wide tracking)
    g2d.font = '200 84px "Inter Tight"';
    g2d.fillStyle = '#FFFFFF';
    g2d.letterSpacing = '18px';
    g2d.fillText('BITCHORD', W / 2 + 9, 145);

    // Subtitle / Tagline kicker under title
    g2d.letterSpacing = '0px';
    g2d.font = '300 22px "Inter"';
    g2d.fillStyle = 'rgba(169, 139, 255, 0.85)';
    g2d.fillText('Hear the Light  •  YouTube Music Reimagined', W / 2, 185);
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
  const barH = 185;
  const barY = 1610;
  const r = 24;

  const pEnter = snap(t, current.t0, 0.2);
  const pExit = snap(t, current.t1 + 0.5, 0.25);
  const alpha = clamp(pEnter * (1 - pExit));
  if (alpha <= 0) return;

  g2d.save();
  g2d.globalAlpha = alpha;

  // Frosted Glass Bar Backdrop
  g2d.fillStyle = 'rgba(18, 20, 28, 0.82)';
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
  g2d.fillText(current.lead || 'BITCHORD ARCHITECTURE', M + 32, barY + 36);

  // Dynamic Word-by-Word Lyric Text (Never Overflow)
  g2d.font = '400 24px "Inter"';
  g2d.fillStyle = '#FFFFFF';

  const words = current.sub.split(' ');
  const totalWords = words.length;
  const elapsed = clamp((t - current.t0) / (current.dur || 7.0));
  const activeWordIdx = Math.min(totalWords - 1, Math.floor(elapsed * totalWords * 1.15));
  const visibleWordsCount = Math.min(totalWords, activeWordIdx + 3);

  const maxW = barW - 64;
  const lines = [];
  let curLine = '';

  for (let i = 0; i < visibleWordsCount; i++) {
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
    g2d.fillText(line, M + 32, barY + 80 + idx * 36);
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

  // Audio stream spec
  g2d.font = '600 13px "JetBrains Mono"';
  g2d.fillStyle = 'rgba(255, 255, 255, 0.45)';
  g2d.textAlign = 'left';
  g2d.fillText('BITCHORD ENGINE  //  BIT-PERFECT USB DAC  //  FLAC 24-BIT 96KHZ', M, yBot);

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
  // Update the internal UI texture dynamically every frame
  updateDynamicUITexture(t);

  // Continuous smooth camera drift
  const orbitSpeed = 0.08;
  const baseCamX = Math.sin(t * orbitSpeed) * 0.8;
  const baseCamY = Math.cos(t * orbitSpeed * 0.7) * 0.4;

  // Orbiting sweep strip around object
  const sweepAngle = t * 1.2;
  sweepLight.position.set(Math.cos(sweepAngle) * 5, 2, Math.sin(sweepAngle) * 5);

  // Active pulsing light guide ring
  const pulseInt = 0.7 + 0.3 * Math.sin(t * 12.0);
  lightGuide.material.opacity = pulseInt;

  // SCENE 0: SILHOUETTE & AWAKENING (0.0s – 12.0s)
  if (t < 12.0) {
    const pIntro = seg(t, 0, 10.0);
    camera.position.set(baseCamX * 0.5, 0.2 + pIntro * 0.1, 9.2 - pIntro * 0.8);
    camera.lookAt(0, -0.1, 0);

    productGroup.rotation.y = -0.45 + pIntro * 0.35;
    productGroup.rotation.x = 0.12 - pIntro * 0.08;
    productGroup.position.set(0, -0.65, 0);

    // Keep parts unified
    frontGlass.position.z = 0.22;
    rearGlass.position.z = -0.22;
    titaniumBand.position.z = 0;
    albumPlate.position.z = 0.08;
    dacBoard.position.z = -0.08;
  }
  // SCENE 1: LIQUID GLASS & ANIMATED LYRICS (12.0s – 26.0s)
  else if (t < 26.0) {
    const pS1 = seg(t, 12.0, 26.0);
    // Macro push-in rack focus to front glass & album plate
    camera.position.set(0.25 + Math.sin(t * 0.3) * 0.15, 0.15, 5.8 - pS1 * 0.6);
    camera.lookAt(0, 0.05, 0);

    productGroup.rotation.y = -0.15 + Math.sin(t * 0.4) * 0.12;
    productGroup.rotation.x = 0.05 + Math.cos(t * 0.3) * 0.06;
    productGroup.position.set(0, -0.28, 0);

    // Slight floating displacement between layers
    frontGlass.position.z = 0.24 + Math.sin(t * 2.0) * 0.02;
    albumPlate.position.z = 0.08;
    dacBoard.position.z = -0.08;
  }
  // SCENE 2: EXPLODED VIEW & BIT-PERFECT DAC (26.0s – 40.0s)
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

    camera.position.set(1.4 + baseCamX, 0.2, 7.5);
    camera.lookAt(0, -0.1, 0);

    productGroup.rotation.y = 0.45 + (1 - explodeFactor) * 0.1;
    productGroup.rotation.x = 0.12;
    productGroup.position.set(0, -0.38, 0);

    // Exploded layers displacement
    frontGlass.position.z = 0.22 + explodeFactor * 1.4;
    albumPlate.position.z = 0.08 + explodeFactor * 0.7;
    dacBoard.position.z = -0.08 - explodeFactor * 0.7;
    rearGlass.position.z = -0.22 - explodeFactor * 1.4;

    // Subtle individual tilt during explosion
    frontGlass.rotation.y = explodeFactor * 0.14;
    dacBoard.rotation.y = -explodeFactor * 0.18;

    // Flash light on snap impact
    if (t >= 38.0 && t <= 38.35) {
      accentLight.intensity = 5.0;
      topLight.intensity = 5.0;
    } else {
      accentLight.intensity = 2.5;
      topLight.intensity = 2.0;
    }
  }
  // SCENE 3: AUTOMIX & SMART PLAYBACK (40.0s – 52.0s)
  else if (t < 52.0) {
    const pS3 = seg(t, 40.0, 52.0);
    // Top-down 40 deg view showing caustics on floor
    camera.position.set(0, 2.0, 6.6);
    camera.lookAt(0, -0.8, 0);

    productGroup.rotation.y = -0.2 + pS3 * 0.35;
    productGroup.rotation.x = 0.32;
    productGroup.position.set(0, -0.55, 0);

    // Unified monolith
    frontGlass.position.z = 0.22;
    frontGlass.rotation.y = 0;
    rearGlass.position.z = -0.22;
    albumPlate.position.z = 0.08;
    dacBoard.position.z = -0.08;
    dacBoard.rotation.y = 0;

    // Caustics expanding on floor
    causticRings.forEach((ring, idx) => {
      const ringT = (t * 1.2 + idx * 0.3) % 2.0;
      const rScale = 0.6 + ringT * 4.0;
      ring.scale.set(rScale, rScale, 1);
      ring.material.opacity = (1.0 - ringT / 2.0) * 0.8;
    });
  }
  // SCENE 4: HERO MONOLITH & OUTRO (52.0s – 64.0s)
  else {
    const pEnd = seg(t, 52.0, 64.0);
    // Majestic slow pull-back revealing full glowing product
    camera.position.set(baseCamX * 0.4, 0.3, 8.8 + pEnd * 1.5);
    camera.lookAt(0, -0.15, 0);

    productGroup.rotation.y = 0.15 + pEnd * 0.25;
    productGroup.rotation.x = 0.05;
    productGroup.position.set(0, -0.65, 0);

    frontGlass.position.z = 0.22;
    rearGlass.position.z = -0.22;
    albumPlate.position.z = 0.08;
    dacBoard.position.z = -0.08;

    // Fade to black in last 0.8s
    if (t > 63.2) {
      const fadeAlpha = clamp((t - 63.2) / 0.8);
      g2d.fillStyle = `rgba(6, 7, 9, ${fadeAlpha})`;
      g2d.fillRect(0, 0, W, H);
    }
  }

  // Render 3D Scene
  renderer.render(scene, camera);

  // Render 2D Typography & Glass Subtitle Bar
  drawOverlay(t);
}
