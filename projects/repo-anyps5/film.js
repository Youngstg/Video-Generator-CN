// film.js — Bespoke Creative Dark Tech Keynote Director for boykopovar/AnyPS5
// Authentic, non-generic, tailored strictly to PS5 Silicon & AOT Relinker
import * as E from './engine.js';
import * as TL from './timeline.js';

const {
  W, H, PAL, FONT, font, rgba, clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU,
  bg, grid, glow, panel, badge, toast
} = E;

let CUES = null;

export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : (res.cues || []);
  } catch (e) {
    console.warn('Could not load cues.json:', e);
  }
}

// ────────────────────────────────────────────────────────────────
// BESPOKE VISUAL SCENES FOR ANYPS5
// ────────────────────────────────────────────────────────────────

// ── 1. Silicon Architecture Blueprint (AMD Zen 2 & RDNA 2) ──
function drawSiliconBlueprint(g, cx, cy, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  // Main Silicon Die Panel (Interconnect SoC)
  const dieW = 860, dieH = 520;
  panel(g, cx - dieW / 2, cy - dieH / 2, dieW, dieH, {
    r: 20,
    fill: '#0D1018',
    stroke: 'rgba(56, 189, 248, 0.45)', // Cyan trace
    shadow: 1.5
  });

  glow(g, cx, cy, 380, '#00B2FF', 0.12 * alpha);

  // Top Silicon Header
  g.font = E.font(16, 700, 'mono');
  g.fillStyle = PAL.cyan;
  g.textAlign = 'left';
  g.fillText('PLAYSTATION 5 APU DIE // AMD "OBERON" SOC (7nm)', cx - dieW / 2 + 32, cy - dieH / 2 + 38);

  badge(g, cx + dieW / 2 - 120, cy - dieH / 2 + 35, 'x86-64 NATIVE', PAL.cyan, 0.9);

  // Sub-block 1: AMD Zen 2 CPU Core Complex (8 Cores / 16 Threads)
  const cpuW = 380, cpuH = 340;
  const cpuX = cx - dieW / 2 + 32, cpuY = cy - dieH / 2 + 70;
  panel(g, cpuX, cpuY, cpuW, cpuH, { r: 12, fill: '#131824', stroke: 'rgba(255,255,255,0.08)' });

  g.font = E.font(16, 700, 'mono');
  g.fillStyle = PAL.text;
  g.fillText('AMD ZEN 2 CPU (8C / 16T)', cpuX + 20, cpuY + 30);
  g.font = E.font(13, 500, 'mono');
  g.fillStyle = PAL.dim;
  g.fillText('Instruction Set: AMD64 / AVX2', cpuX + 20, cpuY + 54);

  // 8 CPU Core Tiles
  const coreW = 74, coreH = 100;
  for (let c = 0; c < 8; c++) {
    const colIdx = c % 4;
    const rowIdx = Math.floor(c / 4);
    const kx = cpuX + 20 + colIdx * (coreW + 14);
    const ky = cpuY + 80 + rowIdx * (coreH + 18);
    const pulse = 0.5 + 0.5 * Math.sin(t * 8 + c * 0.9);

    g.fillStyle = 'rgba(56, 189, 248, 0.08)';
    E.rr(g, kx, ky, coreW, coreH, 6);
    g.fill();
    g.strokeStyle = `rgba(56, 189, 248, ${0.2 + 0.5 * pulse})`;
    g.lineWidth = 1;
    E.rr(g, kx + 0.5, ky + 0.5, coreW - 1, coreH - 1, 6);
    g.stroke();

    g.font = E.font(12, 600, 'mono');
    g.fillStyle = PAL.cyan;
    g.textAlign = 'center';
    g.fillText(`C${c}`, kx + coreW / 2, ky + coreH / 2 - 10);
    g.font = E.font(10, 500, 'mono');
    g.fillStyle = PAL.dim;
    g.fillText('3.5 GHz', kx + coreW / 2, ky + coreH / 2 + 10);
  }

  // Sub-block 2: AMD RDNA 2 GPU Compute Unit Array (36 CUs)
  const gpuW = 380, gpuH = 340;
  const gpuX = cx + dieW / 2 - 32 - gpuW, gpuY = cy - dieH / 2 + 70;
  panel(g, gpuX, gpuY, gpuW, gpuH, { r: 12, fill: '#131824', stroke: 'rgba(255,255,255,0.08)' });

  g.textAlign = 'left';
  g.font = E.font(16, 700, 'mono');
  g.fillStyle = PAL.text;
  g.fillText('AMD RDNA 2 GPU (36 CUs)', gpuX + 20, gpuY + 30);
  g.font = E.font(13, 500, 'mono');
  g.fillStyle = PAL.dim;
  g.fillText('Compute Engine: 2.23 GHz / 10.3 TFLOPS', gpuX + 20, gpuY + 54);

  // 36 Mini Compute Unit Dots Matrix
  const cuRows = 6, cuCols = 6;
  for (let r = 0; r < cuRows; r++) {
    for (let c = 0; c < cuCols; c++) {
      const idx = r * cuCols + c;
      const kx = gpuX + 32 + c * 54;
      const ky = gpuY + 85 + r * 38;
      const cuActive = Math.sin(t * 10 + idx * 0.4) > 0;

      g.fillStyle = cuActive ? 'rgba(183, 243, 74, 0.22)' : 'rgba(255, 255, 255, 0.05)';
      E.rr(g, kx, ky, 42, 28, 4);
      g.fill();
      g.strokeStyle = cuActive ? 'rgba(183, 243, 74, 0.6)' : 'rgba(255, 255, 255, 0.1)';
      g.lineWidth = 1;
      E.rr(g, kx + 0.5, ky + 0.5, 41, 27, 4);
      g.stroke();

      g.font = E.font(10, 600, 'mono');
      g.fillStyle = cuActive ? PAL.accent : PAL.mute;
      g.textAlign = 'center';
      g.fillText(`CU${idx+1}`, kx + 21, ky + 17);
    }
  }

  // Bottom PC Instruction Set Alignment Callout
  const matchY = cy + dieH / 2 + 50;
  panel(g, cx - 430, matchY, 860, 110, { r: 16, fill: '#11151E', stroke: 'rgba(183, 243, 74, 0.4)' });

  g.font = E.font(20, 700, 'mono');
  g.fillStyle = PAL.accent;
  g.textAlign = 'center';
  g.fillText('HARDWARE PARITY: PC STANDAR X86-64 IDENTIK', cx, matchY + 42);

  g.font = E.font(15, 500, 'mono');
  g.fillStyle = PAL.dim;
  g.fillText('Instruksi CPU sama persis. Tidak butuh JIT translation untuk prosesor.', cx, matchY + 74);

  g.restore();
}

// ── 2. The NID Hash Cage & Syscall Lock ──
function drawNIDHashCage(g, cx, cy, t, alpha, isRelinked = false) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  // Central Locked Binary Container
  const boxW = 760, boxH = 220;
  const col = isRelinked ? PAL.accent : PAL.red;

  panel(g, cx - boxW / 2, cy - boxH / 2, boxW, boxH, {
    r: 18,
    fill: isRelinked ? '#101614' : '#1A0F12',
    stroke: rgba(col, 0.65),
    shadow: 1.8
  });

  glow(g, cx, cy, 320, col, 0.18 * alpha);

  g.textAlign = 'center';
  g.font = E.font(16, 700, 'mono');
  g.fillStyle = col;
  g.fillText(isRelinked ? '● AOT RELINKED: UNLOCKED PE EXECUTABLE' : '✖ ENCRYPTED CONTAINER: PROSPERO ELF', cx, cy - 50);

  g.font = E.font(36, 800, 'mono');
  g.fillStyle = PAL.text;
  g.fillText(isRelinked ? 'GAME.EXE [WIN64 NATIVE]' : 'CUSA00123_GAME.ELF', cx, cy);

  g.font = E.font(16, 500, 'mono');
  g.fillStyle = PAL.dim;
  g.fillText(isRelinked ? 'Dynamic link table mapped directly to Host OS' : 'Trapped by 1,478 Sony proprietary NID function hashes', cx, cy + 50);

  // 6 Floating Hexadecimal NID Hash Brackets
  const nidTags = [
    { hash: '0x8A4F12C0', sony: 'sys_kernel_call', pc: 'KERNEL32.DLL', yOff: -260, xOff: -280 },
    { hash: '0x3D9B5E11', sony: 'sceGnmSubmitDone', pc: 'VULKAN_SPIRV', yOff: -260, xOff: 280 },
    { hash: '0xF5C20A9E', sony: 'scePadReadState', pc: 'XINPUT_PAD', yOff: -140, xOff: -340 },
    { hash: '0x1928BA77', sony: 'sceAudioOutOpen', pc: 'WASAPI_OUT', yOff: -140, xOff: 340 },
    { hash: '0xB7E21400', sony: 'sceSaveDataMount', pc: 'APPDATA_DIR', yOff: 220, xOff: -260 },
    { hash: '0x4D2A90F1', sony: 'sceSysmoduleLoad', pc: 'LOAD_LIBRARY', yOff: 220, xOff: 260 }
  ];

  nidTags.forEach((nid, i) => {
    const kx = cx + nid.xOff;
    const ky = cy + nid.yOff;
    const itemCol = isRelinked ? PAL.accent : PAL.red;

    panel(g, kx - 170, ky - 36, 340, 72, {
      r: 10,
      fill: isRelinked ? '#121A16' : '#181014',
      stroke: rgba(itemCol, 0.4)
    });

    g.textAlign = 'left';
    g.font = E.font(13, 700, 'mono');
    g.fillStyle = itemCol;
    g.fillText(nid.hash, kx - 150, ky - 8);

    badge(g, kx + 95, ky - 10, isRelinked ? 'RELINKED' : 'LOCKED', itemCol, 0.75);

    g.font = E.font(14, 500, 'mono');
    g.fillStyle = PAL.text;
    g.fillText(isRelinked ? `✔ ${nid.pc}` : `✖ ${nid.sony}`, kx - 150, ky + 18);

    // Connecting laser line into center container
    g.strokeStyle = rgba(itemCol, 0.35);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(kx, ky + (nid.yOff < 0 ? 36 : -36));
    g.lineTo(cx + nid.xOff * 0.4, cy + (nid.yOff < 0 ? -boxH / 2 : boxH / 2));
    g.stroke();
  });

  g.restore();
}

// ── 3. RDNA2 Shader Bytecode to SPIR-V Vulkan Pipeline ──
function drawShaderPipeline(g, cx, cy, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const pipeW = 920, pipeH = 460;
  panel(g, cx - pipeW / 2, cy - pipeH / 2, pipeW, pipeH, {
    r: 22,
    fill: '#0D1017',
    stroke: 'rgba(183, 243, 74, 0.35)',
    shadow: 1.5
  });

  glow(g, cx, cy, 350, PAL.accent, 0.14 * alpha);

  g.font = E.font(18, 700, 'mono');
  g.fillStyle = PAL.accent;
  g.textAlign = 'center';
  g.fillText('GPU SHADER TRANSLATION PIPELINE // ZERO EMULATION', cx, cy - pipeH / 2 + 40);

  // 3 Horizontal Pipeline Nodes
  const nodes = [
    { label: 'CONSOLE SOURCE', title: 'RDNA2 BYTECODE', desc: 'Raw console GPU shader blobs', col: PAL.red },
    { label: 'INTERMEDIATE', title: 'SPIR-V COMPILER', desc: 'Control-flow SSA reconstruction', col: PAL.purple },
    { label: 'HOST TARGET', title: 'VULKAN 1.3 DRIVER', desc: 'Native PC GPU pipeline execution', col: PAL.accent }
  ];

  const nodeW = 260, nodeH = 220;
  const startX = cx - 320;

  nodes.forEach((n, i) => {
    const nx = startX + i * 320;
    const ny = cy - 20;

    panel(g, nx - nodeW / 2, ny - nodeH / 2, nodeW, nodeH, {
      r: 16,
      fill: '#131722',
      stroke: rgba(n.col, 0.5)
    });

    glow(g, nx, ny, 160, n.col, 0.15);

    g.textAlign = 'center';
    g.font = E.font(12, 700, 'mono');
    g.fillStyle = n.col;
    g.fillText(n.label, nx, ny - 60);

    g.font = E.font(18, 800, 'mono');
    g.fillStyle = PAL.text;
    g.fillText(n.title, nx, ny - 15);

    g.font = E.font(13, 400, 'ui');
    g.fillStyle = PAL.dim;
    g.fillText(n.desc, nx, ny + 30);

    badge(g, nx, ny + 70, `STAGE 0${i+1}`, n.col, 0.85);

    // Connector arrows and flowing particles
    if (i < 2) {
      const nextX = startX + (i + 1) * 320;
      g.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(nx + nodeW / 2 + 6, ny);
      g.lineTo(nextX - nodeW / 2 - 6, ny);
      g.stroke();

      // Flowing data particle
      const pT = (t * 2.5 + i * 0.5) % 1.0;
      const px = lerp(nx + nodeW / 2 + 6, nextX - nodeW / 2 - 6, pT);
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(px, ny, 4, 0, TAU);
      g.fill();
      glow(g, px, ny, 14, PAL.accent, 0.8);
    }
  });

  // Bottom Shader Cache Banner
  const cacheY = cy + pipeH / 2 - 65;
  g.font = E.font(15, 600, 'mono');
  g.fillStyle = PAL.dim;
  g.textAlign = 'center';
  g.fillText('PERSISTENT ON-DISK SHADER CACHE // 0 MS STUTTER RECOMPILATION', cx, cacheY);

  g.restore();
}

// ── 4. Native 4K Viewport Shipped Window ──
function drawNativeGameViewport(g, cx, cy, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const vpW = 860, vpH = 460;
  panel(g, cx - vpW / 2, cy - vpH / 2, vpW, vpH, {
    r: 20,
    fill: '#0A0D14',
    stroke: rgba(PAL.accent, 0.55),
    shadow: 2.0
  });

  glow(g, cx, cy, 380, PAL.accent, 0.16 * alpha);

  // Title bar
  g.fillStyle = 'rgba(255, 255, 255, 0.04)';
  E.rr(g, cx - vpW / 2 + 1, cy - vpH / 2 + 1, vpW - 2, 40, 20);
  g.fill();

  // 3 window controls
  for (let i = 0; i < 3; i++) {
    g.fillStyle = ['#FF5F56', '#FFBD2E', '#27C93F'][i];
    g.beginPath();
    g.arc(cx - vpW / 2 + 24 + i * 16, cy - vpH / 2 + 20, 4, 0, TAU);
    g.fill();
  }

  g.font = E.font(13, 600, 'mono');
  g.fillStyle = PAL.mute;
  g.textAlign = 'center';
  g.fillText('Vulkan Native Presentation · 3840×2160 · 120 FPS UNLOCKED', cx, cy - vpH / 2 + 24);

  // Inside Viewport: Procedural 3D Geometric Torus / Mesh
  const sceneY = cy + 20;
  const numRings = 16;
  for (let r = 0; r < numRings; r++) {
    const angle = (r / numRings) * Math.PI + t * 0.8;
    const radX = 260 * Math.sin(angle);
    const radY = 90 * Math.cos(angle);

    g.strokeStyle = `rgba(183, 243, 74, ${0.15 + 0.35 * Math.abs(Math.sin(angle))})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(cx, sceneY, Math.abs(radX), Math.abs(radY), angle * 0.5, 0, TAU);
    g.stroke();
  }

  // Overlay HUD telemetry
  g.textAlign = 'left';
  g.font = E.font(14, 700, 'mono');
  g.fillStyle = PAL.accent;
  g.fillText('CPU: AMD Zen 2 (Native Pass-through)', cx - vpW / 2 + 36, cy + vpH / 2 - 70);
  g.fillText('GPU: Vulkan SPIR-V Direct Pipeline', cx - vpW / 2 + 36, cy + vpH / 2 - 45);

  g.textAlign = 'right';
  g.font = E.font(26, 800, 'mono');
  g.fillStyle = PAL.text;
  g.fillText('120.0 FPS', cx + vpW / 2 - 36, cy + vpH / 2 - 45);

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// MAIN FRAME RENDER (Called at frame t)
// ────────────────────────────────────────────────────────────────
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);

  // 1. Stage Background & Hairline Grid
  const darkLift = seg(t, TL.T_NUMBER - 0.5, TL.T_NUMBER) * (1 - seg(t, TL.T_SHIPPED - 0.5, TL.T_SHIPPED));
  bg(g, { dark: darkLift * 0.45, cx: W * 0.5, cy: H * 0.32 });
  grid(g, { alpha: 1.0 - darkLift * 0.6, module: 48 });

  // ──────────────── FIXED TOP BRAND HEADER ────────────────
  g.save();
  g.font = E.font(18, 600, 'mono');
  g.fillStyle = PAL.dim;
  g.textAlign = 'left';
  g.fillText('SEBENTAR, PAHAM. // OPEN SOURCE RADAR', 60, 80);

  g.textAlign = 'right';
  g.fillStyle = PAL.accent;
  g.fillText('TOPIC: boykopovar/AnyPS5', W - 60, 80);
  g.restore();

  const cx = W / 2;

  // ── ACT 1: Silicon Architecture Blueprint (0.0s – 6.8s) ──
  if (t < TL.T_PULL + 1.2) {
    const a1 = 1 - ss(seg(t, TL.T_PULL, TL.T_PULL + 0.8));
    drawSiliconBlueprint(g, cx, 740, t, a1);
  }

  // ── ACT 2: The Sony Syscall NID Hash Cage (6.8s – 14.5s) ──
  if (t >= TL.T_PULL && t < TL.T_FREEZE + 0.5) {
    const a2 = ss(seg(t, TL.T_PULL, TL.T_PULL + 0.8)) * (1 - ss(seg(t, TL.T_FREEZE, TL.T_FREEZE + 0.4)));
    drawNIDHashCage(g, cx, 760, t, a2, false);
  }

  // ── ACT 3: The Surgical AOT Relinker Freeze & Vector Cut (14.5s – 24.2s) ──
  if (t >= TL.T_FREEZE && t < TL.T_SNAP + 0.6) {
    const a3 = ss(seg(t, TL.T_FREEZE, TL.T_FREEZE + 0.4)) * (1 - ss(seg(t, TL.T_SNAP, TL.T_SNAP + 0.5)));

    // Draws relinked unlocked state
    drawNIDHashCage(g, cx, 760, t, a3, true);

    // Laser Cutting Crosshair Scanline
    const laserProg = seg(t, TL.T_FREEZE + 0.3, TL.T_SNAP - 0.2);
    const laserY = lerp(450, 1070, laserProg);

    g.save();
    g.globalAlpha *= a3;
    g.strokeStyle = rgba(PAL.accent, 0.8);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - 430, laserY);
    g.lineTo(cx + 430, laserY);
    g.stroke();
    glow(g, cx, laserY, 80, PAL.accent, 0.6);

    badge(g, cx, laserY - 18, 'AOT RELINKER: BYPASSING SONY SYSCALLS', PAL.accent, 0.85);
    g.restore();
  }

  // ── ACT 4: GPU Shader Translation Pipeline (24.2s – 32.0s) ──
  if (t >= TL.T_SNAP && t < TL.T_NUMBER + 0.5) {
    const a4 = ss(seg(t, TL.T_SNAP, TL.T_SNAP + 0.5)) * (1 - ss(seg(t, TL.T_NUMBER, TL.T_NUMBER + 0.5)));
    drawShaderPipeline(g, cx, 760, t, a4);
  }

  // ── ACT 5: The Lone Giant Stat (32.0s – 38.5s) ──
  if (t >= TL.T_NUMBER && t < TL.T_SHIPPED + 0.5) {
    const a5 = ss(seg(t, TL.T_NUMBER, TL.T_NUMBER + 0.4)) * (1 - ss(seg(t, TL.T_SHIPPED, TL.T_SHIPPED + 0.4)));
    const isFliped = t >= TL.T_NUMBER + 3.0;

    if (!isFliped) {
      const progress = seg(t, TL.T_NUMBER + 0.2, TL.T_NUMBER + 1.6);
      const val = Math.round(lerp(88, 0, eo(progress)));
      E.giantNumber(
        g,
        cx,
        740,
        `${val}%`,
        'CPU EMULATION OVERHEAD',
        'DIRECT AMD ZEN 2 X86-64 HARDWARE PASS-THROUGH',
        a5
      );
    } else {
      E.giantNumber(
        g,
        cx,
        740,
        '100%',
        'NATIVE PC EXECUTION',
        'VULKAN SPIR-V • DIRECT OS PROCESS',
        a5
      );
    }
  }

  // ── ACT 6: Shipped Native 4K Viewport & Outro (38.5s – 45.0s) ──
  if (t >= TL.T_SHIPPED) {
    const a6 = ss(seg(t, TL.T_SHIPPED, TL.T_SHIPPED + 0.5));

    drawNativeGameViewport(g, cx, 660, t, a6);

    // Channel signature
    g.save();
    g.globalAlpha *= a6;
    g.textAlign = 'center';
    g.fillStyle = PAL.accent;
    g.font = E.font(36, 800, 'mono');
    g.fillText('Sebentar, Paham.', cx, 1020);

    g.font = E.font(20, 500, 'ui');
    g.fillStyle = PAL.dim;
    g.fillText('Satu Fakta Teknologi, Jelas & Berbobot.', cx, 1065);
    g.restore();
  }

  // ──────────────── SUBTITLE TOAST IN SAFE ZONE (y = 1410 px) ────────────────
  if (CUES) {
    for (const c of CUES) {
      if (t >= c.t0 && t <= c.t1) {
        const k = Math.min(ss(seg(t, c.t0, c.t0 + 0.16)), 1 - ss(seg(t, c.t1 - 0.16, c.t1)));
        toast(g, c.sub || c.text, k, { col: PAL.accent });
        break;
      }
    }
  }
}
