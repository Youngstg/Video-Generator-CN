// Procedural 3D Geometry & Canvas Textures for NVIDIA RTX GPU Teardown
import * as THREE from 'three';

// Helper: Rounded rectangle shape
export function createRoundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

// Procedural Canvas Texture: Laser-etched Silicon Die
function createDieTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 1024;
  const g = cv.getContext('2d');

  // Dark iridescent silicon mirror ground
  const gr = g.createLinearGradient(0, 0, 1024, 1024);
  gr.addColorStop(0, '#121620');
  gr.addColorStop(0.5, '#191f2d');
  gr.addColorStop(1, '#0f131a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);

  // Microscopic SM (Streaming Multiprocessor) core partition blocks
  g.strokeStyle = 'rgba(70, 120, 180, 0.12)';
  g.lineWidth = 1.5;
  const cols = 12, rows = 12;
  const cw = 1024 / cols, ch = 1024 / rows;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      g.strokeRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);
      // Faint inner sub-clusters
      g.fillStyle = 'rgba(255, 255, 255, 0.015)';
      g.fillRect(c * cw + 6, r * ch + 6, cw - 12, ch - 12);
    }
  }

  // Laser-etched text at center
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  
  g.fillStyle = 'rgba(230, 235, 245, 0.85)';
  g.font = 'bold 56px "Inter", sans-serif';
  g.fillText('NVIDIA', 512, 430);

  g.fillStyle = 'rgba(210, 220, 235, 0.75)';
  g.font = '500 36px "JBMono", monospace';
  g.fillText('AD102-300-A1', 512, 500);

  g.fillStyle = 'rgba(180, 195, 215, 0.6)';
  g.font = '400 26px "JBMono", monospace';
  g.fillText('TAIWAN 2248A1 · 4N PROCESS', 512, 560);
  g.fillText('76,300,000,000 TRANSISTORS', 512, 605);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Canvas Texture: Micron GDDR6X BGA Package
function createVRAMTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const g = cv.getContext('2d');

  g.fillStyle = '#18191d';
  g.fillRect(0, 0, 512, 512);

  // Matte plastic texture speckle
  g.fillStyle = 'rgba(255,255,255,0.02)';
  for (let i = 0; i < 2000; i++) {
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Laser-etched Micron Logo & part numbers
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(220, 225, 230, 0.72)';
  g.font = 'bold 44px "Inter", sans-serif';
  g.fillText('MICRON', 256, 180);

  g.font = '500 32px "JBMono", monospace';
  g.fillText('2GD6X', 256, 250);
  g.fillText('D8BZC', 256, 310);

  // Pin 1 dot
  g.fillStyle = 'rgba(255, 255, 255, 0.5)';
  g.beginPath();
  g.arc(60, 60, 14, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural Canvas Texture: PCB with Golden Traces
function createPCBTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d');

  g.fillStyle = '#101215';
  g.fillRect(0, 0, 1024, 512);

  // Traces & Bus lines
  g.strokeStyle = 'rgba(180, 140, 60, 0.22)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 40; i++) {
    const y = 20 + i * 12;
    g.beginPath();
    g.moveTo(60, y);
    g.lineTo(350, y);
    g.lineTo(420, y + (i % 2 === 0 ? 30 : -30));
    g.lineTo(600, y + (i % 2 === 0 ? 30 : -30));
    g.stroke();
  }

  // Vias array
  g.fillStyle = 'rgba(210, 170, 70, 0.35)';
  for (let x = 80; x < 950; x += 35) {
    for (let y = 30; y < 480; y += 35) {
      if ((x + y) % 7 === 0) {
        g.beginPath();
        g.arc(x, y, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 1. Fan Shroud with Dual Fan cutouts
export function createFanShroud(w = 304, d = 137, h = 18) {
  const group = new THREE.Group();
  
  const frameShape = createRoundedRectShape(w, d, 8);
  const holeR = 54;
  const h1 = new THREE.Path();
  h1.absarc(-72, 0, holeR, 0, Math.PI * 2, true);
  frameShape.holes.push(h1);
  
  const h2 = new THREE.Path();
  h2.absarc(72, 0, holeR, 0, Math.PI * 2, true);
  frameShape.holes.push(h2);

  const extrudeSettings = { depth: h, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 1.5, bevelThickness: 1.5 };
  const geom = new THREE.ExtrudeGeometry(frameShape, extrudeSettings);
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, h / 2, 0);

  const shroudMat = new THREE.MeshPhysicalMaterial({
    color: '#1a1c1e',
    roughness: 0.38,
    metalness: 0.72,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3
  });
  const shroudMesh = new THREE.Mesh(geom, shroudMat);
  shroudMesh.castShadow = true;
  shroudMesh.receiveShadow = true;
  group.add(shroudMesh);

  // Metallic trim
  const trimShape = createRoundedRectShape(w - 6, d - 6, 6);
  const trimHole1 = new THREE.Path();
  trimHole1.absarc(-72, 0, 56, 0, Math.PI * 2, true);
  trimShape.holes.push(trimHole1);
  const trimHole2 = new THREE.Path();
  trimHole2.absarc(72, 0, 56, 0, Math.PI * 2, true);
  trimShape.holes.push(trimHole2);

  const trimGeom = new THREE.ExtrudeGeometry(trimShape, { depth: 1.0, bevelEnabled: false });
  trimGeom.rotateX(-Math.PI / 2);
  trimGeom.translate(0, h + 0.6, 0);
  const trimMat = new THREE.MeshPhysicalMaterial({
    color: '#9aa0a8',
    roughness: 0.22,
    metalness: 0.98
  });
  const trimMesh = new THREE.Mesh(trimGeom, trimMat);
  group.add(trimMesh);

  // 2x 110mm Axial Fans
  const fanGroup1 = createAxialFan(holeR - 2);
  fanGroup1.position.set(-72, h * 0.4, 0);
  group.add(fanGroup1);

  const fanGroup2 = createAxialFan(holeR - 2);
  fanGroup2.position.set(72, h * 0.4, 0);
  fanGroup2.rotation.y = Math.PI;
  group.add(fanGroup2);

  group.userData = { fan1: fanGroup1, fan2: fanGroup2 };
  return group;
}

// 7-blade axial fan assembly
export function createAxialFan(radius = 52) {
  const fan = new THREE.Group();
  const hubRadius = 18, hubHeight = 9;
  
  const hubGeom = new THREE.CylinderGeometry(hubRadius, hubRadius * 1.05, hubHeight, 32);
  const hubMat = new THREE.MeshPhysicalMaterial({
    color: '#161719',
    roughness: 0.35,
    metalness: 0.8
  });
  const hub = new THREE.Mesh(hubGeom, hubMat);
  hub.castShadow = true;
  fan.add(hub);

  const badgeGeom = new THREE.CylinderGeometry(hubRadius * 0.7, hubRadius * 0.7, 0.4, 32);
  const badgeMat = new THREE.MeshPhysicalMaterial({
    color: '#34383c',
    roughness: 0.2,
    metalness: 0.95
  });
  const badge = new THREE.Mesh(badgeGeom, badgeMat);
  badge.position.y = hubHeight / 2 + 0.2;
  fan.add(badge);

  const numBlades = 7;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(8, (radius - hubRadius) * 0.5, 5, radius - hubRadius);
  bladeShape.lineTo(-7, radius - hubRadius * 0.9);
  bladeShape.quadraticCurveTo(-4, (radius - hubRadius) * 0.4, -2, 0);
  bladeShape.closePath();

  const bladeGeom = new THREE.ExtrudeGeometry(bladeShape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3 });
  bladeGeom.rotateZ(-Math.PI / 2);
  bladeGeom.rotateX(0.42);

  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: '#1a1b1e',
    roughness: 0.48,
    sheen: 0.3,
    sheenColor: '#ffffff'
  });

  for (let i = 0; i < numBlades; i++) {
    const angle = (i / numBlades) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeom, bladeMat);
    blade.position.set(Math.cos(angle) * (hubRadius - 1), 0, Math.sin(angle) * (hubRadius - 1));
    blade.rotation.y = -angle + Math.PI / 2;
    blade.castShadow = true;
    fan.add(blade);
  }

  return fan;
}

// 2. Dual-Bank Heatsink with Copper Vapor Chamber & Heatpipes
export function createHeatsink(w = 296, d = 130, h = 24) {
  const group = new THREE.Group();

  // Dense Aluminum Fins
  const finCount = 75;
  const finPitch = w / finCount;
  const finThick = 0.45;
  const finMat = new THREE.MeshPhysicalMaterial({
    color: '#bcc2ca',
    roughness: 0.24,
    metalness: 0.96,
    clearcoat: 0.15
  });

  const finGeom = new THREE.BoxGeometry(finThick, h, d);
  const finInstanced = new THREE.InstancedMesh(finGeom, finMat, finCount);
  const dummy = new THREE.Object3D();
  
  for (let i = 0; i < finCount; i++) {
    const fx = -w / 2 + i * finPitch + finPitch / 2;
    dummy.position.set(fx, h / 2, 0);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(i, dummy.matrix);
  }
  finInstanced.castShadow = true;
  finInstanced.receiveShadow = true;
  group.add(finInstanced);

  // Large Nickel-Plated Copper Vapor Chamber Base
  const vcW = 120, vcD = 100, vcH = 4.5;
  const vcGeom = new THREE.BoxGeometry(vcW, vcH, vcD);
  const vcMat = new THREE.MeshPhysicalMaterial({
    color: '#cad0d8',
    roughness: 0.14,
    metalness: 0.98,
    clearcoat: 0.5
  });
  const vc = new THREE.Mesh(vcGeom, vcMat);
  vc.position.set(0, -vcH / 2, 0);
  vc.castShadow = true;
  vc.receiveShadow = true;
  group.add(vc);

  // Pure Copper Contact Plate (shiny mirror copper)
  const coreContactGeom = new THREE.BoxGeometry(40, 0.8, 40);
  const copperMat = new THREE.MeshPhysicalMaterial({
    color: '#de7b3a',
    roughness: 0.14,
    metalness: 0.98,
    clearcoat: 0.6
  });
  const coreContact = new THREE.Mesh(coreContactGeom, copperMat);
  coreContact.position.set(0, -vcH - 0.4, 0);
  group.add(coreContact);

  // 6x Sintered Copper Heatpipes
  const pipeR = 3.2;
  const pipeMat = new THREE.MeshPhysicalMaterial({
    color: '#d47738',
    roughness: 0.18,
    metalness: 0.96,
    clearcoat: 0.3
  });

  for (let p = 0; p < 6; p++) {
    const pz = -35 + p * 14;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w / 2 + 10, h * 0.45, pz * 0.6),
      new THREE.Vector3(-w * 0.25, h * 0.35, pz * 0.9),
      new THREE.Vector3(0, 0, pz),
      new THREE.Vector3(w * 0.25, h * 0.35, pz * 0.9),
      new THREE.Vector3(w / 2 - 10, h * 0.45, pz * 0.6)
    ]);
    const pipeGeom = new THREE.TubeGeometry(curve, 32, pipeR, 12, false);
    const pipe = new THREE.Mesh(pipeGeom, pipeMat);
    pipe.castShadow = true;
    group.add(pipe);
  }

  return group;
}

// 3. Die-Cast Aluminum Midplate Armor with Thermal Pads
export function createMidplate(w = 298, d = 132, thick = 2.2) {
  const group = new THREE.Group();
  
  const shape = createRoundedRectShape(w, d, 4);
  const coreCutout = new THREE.Path();
  const cw = 76, cd = 76;
  coreCutout.moveTo(-cw / 2, -cd / 2);
  coreCutout.lineTo(cw / 2, -cd / 2);
  coreCutout.lineTo(cw / 2, cd / 2);
  coreCutout.lineTo(-cw / 2, cd / 2);
  coreCutout.closePath();
  shape.holes.push(coreCutout);

  const vrmCutoutL = new THREE.Path();
  vrmCutoutL.moveTo(-70, -45);
  vrmCutoutL.lineTo(-54, -45);
  vrmCutoutL.lineTo(-54, 45);
  vrmCutoutL.lineTo(-70, 45);
  vrmCutoutL.closePath();
  shape.holes.push(vrmCutoutL);

  const vrmCutoutR = new THREE.Path();
  vrmCutoutR.moveTo(54, -45);
  vrmCutoutR.lineTo(70, -45);
  vrmCutoutR.lineTo(70, 45);
  vrmCutoutR.lineTo(54, 45);
  vrmCutoutR.closePath();
  shape.holes.push(vrmCutoutR);

  const geom = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6 });
  geom.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#2a2c30',
    roughness: 0.42,
    metalness: 0.82
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  // High-performance thermal pads (blue elastomeric)
  const padMat = new THREE.MeshStandardMaterial({
    color: '#3a86ff',
    roughness: 0.85,
    metalness: 0.05
  });

  const padGeom = new THREE.BoxGeometry(14, 1.2, 85);
  const padL = new THREE.Mesh(padGeom, padMat);
  padL.position.set(-62, thick + 0.6, 0);
  group.add(padL);

  const padR = new THREE.Mesh(padGeom, padMat);
  padR.position.set(62, thick + 0.6, 0);
  group.add(padR);

  return group;
}

// 4. 14-Layer Custom PCB with AD102 Die, GDDR6X, 24-Phase VRM
export function createPCB(w = 290, d = 126, thick = 1.8) {
  const group = new THREE.Group();
  
  const pcbShape = createRoundedRectShape(w, d, 2);
  const pcbGeom = new THREE.ExtrudeGeometry(pcbShape, { depth: thick, bevelEnabled: false });
  pcbGeom.rotateX(-Math.PI / 2);

  const pcbTex = createPCBTexture();
  const pcbMat = new THREE.MeshPhysicalMaterial({
    map: pcbTex,
    color: '#131518',
    roughness: 0.55,
    clearcoat: 0.28,
    clearcoatRoughness: 0.25
  });
  const pcb = new THREE.Mesh(pcbGeom, pcbMat);
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  group.add(pcb);

  // Gold-plated PCIe 4.0 x16 Connector
  const pcieW = 86, pcieD = 10, pcieThick = thick;
  const pcieGeom = new THREE.BoxGeometry(pcieW, pcieThick, pcieD);
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f0be48',
    roughness: 0.22,
    metalness: 1.0
  });
  const pcie = new THREE.Mesh(pcieGeom, goldMat);
  pcie.position.set(-60, 0, -d / 2 - pcieD / 2);
  group.add(pcie);

  // Stainless Steel Rear Bracket
  const bracketH = 60, bracketThick = 1.5, bracketD = d + 20;
  const bracketGeom = new THREE.BoxGeometry(bracketThick, bracketH, bracketD);
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#b8bcc4',
    roughness: 0.28,
    metalness: 0.95
  });
  const bracket = new THREE.Mesh(bracketGeom, steelMat);
  bracket.position.set(-w / 2 - bracketThick / 2, bracketH / 4, 0);
  bracket.castShadow = true;
  group.add(bracket);

  // HERO COMPONENT: NVIDIA AD102 GPU Die
  const dieGroup = new THREE.Group();
  
  // Die Carrier Substrate BGA (45 × 45 mm)
  const pkgGeom = new THREE.BoxGeometry(45, 1.4, 45);
  const pkgMat = new THREE.MeshStandardMaterial({ color: '#143c2c', roughness: 0.38 }); // Deep green FR-4
  const pkg = new THREE.Mesh(pkgGeom, pkgMat);
  pkg.position.y = thick + 0.7;
  dieGroup.add(pkg);

  // Golden Corner Marks
  const fidGeom = new THREE.BoxGeometry(3.5, 0.1, 3.5);
  const fidPositions = [[-20, -20], [-20, 20], [20, -20], [20, 20]];
  fidPositions.forEach(([fx, fz]) => {
    const fid = new THREE.Mesh(fidGeom, goldMat);
    fid.position.set(fx, thick + 1.45, fz);
    fid.rotation.y = Math.PI / 4;
    dieGroup.add(fid);
  });

  // Stiffener Metal Ring around die
  const ringShape = createRoundedRectShape(43, 43, 1);
  const ringHole = new THREE.Path();
  ringHole.moveTo(-14, -14);
  ringHole.lineTo(14, -14);
  ringHole.lineTo(14, 14);
  ringHole.lineTo(-14, 14);
  ringHole.closePath();
  ringShape.holes.push(ringHole);
  const ringGeom = new THREE.ExtrudeGeometry(ringShape, { depth: 0.8, bevelEnabled: false });
  ringGeom.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringGeom, steelMat);
  ring.position.y = thick + 1.4;
  dieGroup.add(ring);

  // The Mirror Silicon Die with Laser Etched Architecture
  const dieGeom = new THREE.BoxGeometry(24.7, 0.9, 24.6);
  const dieTex = createDieTexture();
  const dieMat = new THREE.MeshPhysicalMaterial({
    map: dieTex,
    roughness: 0.05,
    metalness: 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 2.6
  });
  const dieMesh = new THREE.Mesh(dieGeom, dieMat);
  dieMesh.position.y = thick + 1.45;
  dieGroup.add(dieMesh);

  group.add(dieGroup);

  // 12x Micron GDDR6X VRAM Chips with Micron Laser Markings
  const vramGeom = new THREE.BoxGeometry(14, 1.2, 12);
  const vramTex = createVRAMTexture();
  const vramMat = new THREE.MeshPhysicalMaterial({
    map: vramTex,
    roughness: 0.42,
    clearcoat: 0.2
  });
  
  const vramPositions = [
    [-24, 30], [-8, 30], [8, 30], [24, 30],
    [-24, -30], [-8, -30], [8, -30], [24, -30],
    [-34, 10], [-34, -10],
    [34, 10], [34, -10]
  ];

  vramPositions.forEach(([vx, vz]) => {
    const vram = new THREE.Mesh(vramGeom, vramMat);
    vram.position.set(vx, thick + 0.6, vz);
    group.add(vram);
  });

  // 24-Phase VRM (Alloy Chokes + DrMOS Stages + Solid Caps)
  const chokeGeom = new THREE.BoxGeometry(7, 5, 7);
  const chokeMat = new THREE.MeshPhysicalMaterial({
    color: '#25282d',
    roughness: 0.35,
    metalness: 0.78
  });

  const drMosGeom = new THREE.BoxGeometry(5, 1.0, 5);
  const drMosMat = new THREE.MeshStandardMaterial({ color: '#161719', roughness: 0.55 });

  const polyCapGeom = new THREE.CylinderGeometry(3, 3, 4.5, 24);
  const polyCapMat = new THREE.MeshStandardMaterial({ color: '#d0d4dc', roughness: 0.25, metalness: 0.95 });

  // Left VRM bank (12 phases)
  for (let i = 0; i < 12; i++) {
    const pz = -46 + i * 8.4;
    const choke = new THREE.Mesh(chokeGeom, chokeMat);
    choke.position.set(-62, thick + 2.5, pz);
    group.add(choke);

    const drmos = new THREE.Mesh(drMosGeom, drMosMat);
    drmos.position.set(-70, thick + 0.5, pz);
    group.add(drmos);

    const pcap = new THREE.Mesh(polyCapGeom, polyCapMat);
    pcap.position.set(-52, thick + 2.25, pz);
    group.add(pcap);
  }

  // Right VRM bank (12 phases)
  for (let i = 0; i < 12; i++) {
    const pz = -46 + i * 8.4;
    const choke = new THREE.Mesh(chokeGeom, chokeMat);
    choke.position.set(62, thick + 2.5, pz);
    group.add(choke);

    const drmos = new THREE.Mesh(drMosGeom, drMosMat);
    drmos.position.set(70, thick + 0.5, pz);
    group.add(drmos);

    const pcap = new THREE.Mesh(polyCapGeom, polyCapMat);
    pcap.position.set(52, thick + 2.25, pz);
    group.add(pcap);
  }

  // 12VHPWR 16-pin Power Header on top edge
  const pwrGeom = new THREE.BoxGeometry(20, 9, 8);
  const pwrMat = new THREE.MeshStandardMaterial({ color: '#18191b', roughness: 0.6 });
  const pwr = new THREE.Mesh(pwrGeom, pwrMat);
  pwr.position.set(30, thick + 4.5, d / 2 - 4);
  group.add(pwr);

  return group;
}

// 5. Rigid Brushed Aluminum Backplate with Flow-Through Vent
export function createBackplate(w = 304, d = 137, thick = 2.0) {
  const group = new THREE.Group();
  
  const shape = createRoundedRectShape(w, d, 6);
  const ventW = 95, ventD = 85;
  const ventCutout = new THREE.Path();
  ventCutout.moveTo(70 - ventW / 2, -ventD / 2);
  ventCutout.lineTo(70 + ventW / 2, -ventD / 2);
  ventCutout.lineTo(70 + ventW / 2, ventD / 2);
  ventCutout.lineTo(70 - ventW / 2, ventD / 2);
  ventCutout.closePath();
  shape.holes.push(ventCutout);

  const geom = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8 });
  geom.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#16181b',
    roughness: 0.35,
    metalness: 0.88,
    clearcoat: 0.25
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  // Brushed grooves
  const lineGeom = new THREE.BoxGeometry(220, 0.4, 0.8);
  const lineMat = new THREE.MeshStandardMaterial({ color: '#4a4e54', roughness: 0.3, metalness: 0.9 });
  for (let l = 0; l < 3; l++) {
    const line = new THREE.Mesh(lineGeom, lineMat);
    line.position.set(-30, -0.2, -40 + l * 20);
    group.add(line);
  }

  return group;
}
