// Single timeline for NVIDIA RTX GPU Teardown (Vertical 1080×1920)
// 96 BPM, 4/4: one beat = 0.625 s, one bar = 2.500 s.

export const BPM = 96;
export const BEAT = 60 / BPM; // 0.625s
export const BAR = 4 * BEAT;  // 2.500s
export const b = (bar, beat = 0) => +((bar - 1) * BAR + beat * BEAT).toFixed(4);

export const T_INTRO = 0.0;
export const T_EXPLODE = 5.0;
export const T_MACRO_VC = 15.0;
export const T_MACRO_DIE = 23.0;
export const T_MACRO_VRM = 33.0;
export const T_SNAP = 42.0;
export const T_DIMS = 44.5;
export const T_CARD = 53.0;
export const T_END = 56.25;

export const DUR = T_END;

// 5 Layers in vertical stack
export const LAYERS = ['backplate', 'pcb', 'midplate', 'heatsink', 'shroud'];

// Exploded offsets along Y (mm)
export const EXPLODE_Y = {
  backplate: -95,
  pcb: -15,
  midplate: 55,
  heatsink: 135,
  shroud: 220
};

// Assembled resting offsets along Y (mm)
export const ASSEMBLED_Y = {
  backplate: -3,
  pcb: 0,
  midplate: 4,
  heatsink: 8,
  shroud: 30
};

// Layer lift and landing timings
export const UP = {
  shroud: 5.0,
  heatsink: 5.35,
  midplate: 5.7,
  pcb: 6.0,
  backplate: 6.3
};

export const DOWN = {
  backplate: 42.0,
  pcb: 42.25,
  midplate: 42.5,
  heatsink: 42.75,
  shroud: 43.1
};

export const UPDUR = 1.6, DOWNDUR = 0.85;

// Camera keyframes for vertical 1080x1920:
// [time, 'look', [eyeX, eyeY, eyeZ], [targetX, targetY, targetZ], fov]
// or [time, 'orbit', azDeg, elDeg, dist, [targetX, targetY, targetZ], fov, shiftY]
export const CAM = [
  // Intro packshot: sleek 3/4 turn
  [0.0, 'o', -35, 24, 620, [0, 15, 0], 34, 0],
  [4.5, 'o', -18, 22, 640, [0, 20, 0], 34, 0],

  // Explode view: wide overview of the 5 floating layers
  [5.5, 'o', -10, 24, 800, [0, 50, 0], 36, 40],
  [10.0, 'o', 12, 22, 810, [0, 50, 0], 36, 40],
  [14.0, 'o', 24, 21, 820, [0, 50, 0], 36, 30],

  // Macro Dive 1: Copper Vapor Chamber & Heatpipe underneath the heatsink
  [15.5, 'l', [-50, 120, 140], [-10, 130, 0], 32],
  [19.0, 'l', [20, 118, 135], [0, 130, 0], 32],
  [22.5, 'l', [45, 120, 125], [0, 130, 0], 32],

  // Macro Dive 2: Top-down hero push on AD102 Silicon Die & GDDR6X Memory
  [23.5, 'l', [0, 105, 65], [0, -15, 0], 28],
  [27.5, 'l', [0, 88, 50], [0, -15, 0], 26],
  [32.0, 'l', [15, 84, 45], [5, -15, 5], 26],

  // Macro Dive 3: Oblique dolly across 24-Phase VRM & 12VHPWR Header
  [33.5, 'l', [95, 30, 60], [60, -15, 10], 30],
  [37.5, 'l', [85, 25, -30], [55, -15, -10], 30],
  [41.5, 'l', [65, 28, -50], [40, -15, -20], 32],

  // Snap Reassembly: Pull back rapidly as parts snap together
  [42.5, 'o', -25, 26, 680, [0, 15, 0], 36, 0],
  [44.0, 'o', -20, 28, 640, [0, 15, 0], 34, 0],

  // Dimensions & Final Lock: Clear isometric perspective showing 304x137x61mm
  [45.0, 'o', -38, 30, 610, [0, 15, 0], 34, -20],
  [52.0, 'o', -44, 28, 590, [0, 15, 0], 34, -20],
  [56.25, 'o', -48, 26, 580, [0, 15, 0], 34, -20]
];
