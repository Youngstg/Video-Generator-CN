// timeline.js — Timeline and keyframe registry for Repository Net-Merge (Dark Tech Keynote)
// 96 BPM, 4/4: one beat = 0.625 s, one bar = 2.500 s.

export const BPM = 96;
export const BEAT = 60 / BPM; // 0.625s
export const BAR = 4 * BEAT;  // 2.500s
export const b = (bar, beat = 0) => +((bar - 1) * BAR + beat * BEAT).toFixed(4);

export const T_INTRO = 0.0;
export const T_PULL = 5.0;
export const T_FREEZE = 12.5;
export const T_SWEEP = 14.5;
export const T_SNAP = 20.0;
export const T_NUMBER = 28.0;
export const T_MONOREPO = 35.0;
export const T_CARD = 39.5;
export const T_END = 42.5;

export const DUR = T_END;

// 8 Fragmented Repositories in chaos
export const REPOS = [
  { id: 'auth', name: 'auth-service', commits: 142, conflicts: 4, col: '#FF4B4B' },
  { id: 'pay', name: 'payment-gateway', commits: 218, conflicts: 9, col: '#FF4B4B' },
  { id: 'web', name: 'web-frontend', commits: 580, conflicts: 18, col: '#FF4B4B' },
  { id: 'types', name: 'shared-types', commits: 96, conflicts: 6, col: '#FF4B4B' },
  { id: 'data', name: 'analytics-pipeline', commits: 310, conflicts: 8, col: '#FF4B4B' },
  { id: 'worker', name: 'async-worker', commits: 175, conflicts: 3, col: '#FF4B4B' },
  { id: 'notif', name: 'notification-hub', commits: 88, conflicts: 2, col: '#FF4B4B' },
  { id: 'infra', name: 'infra-terraform', commits: 264, conflicts: 11, col: '#FF4B4B' }
];

// Unified Monorepo Packages after Net-Merge
export const PACKAGES = [
  { id: 'auth', name: 'packages/auth', status: 'MERGED ATOMIC' },
  { id: 'pay', name: 'packages/payment', status: 'MERGED ATOMIC' },
  { id: 'web', name: 'packages/web', status: 'MERGED ATOMIC' },
  { id: 'types', name: 'packages/types', status: 'MERGED ATOMIC' },
  { id: 'data', name: 'packages/analytics', status: 'MERGED ATOMIC' },
  { id: 'worker', name: 'packages/worker', status: 'MERGED ATOMIC' },
  { id: 'notif', name: 'packages/notification', status: 'MERGED ATOMIC' },
  { id: 'infra', name: 'packages/infra', status: 'MERGED ATOMIC' }
];

export const VO_TIMINGS = [
  { id: 'v1', t0: 0.40, t1: 5.00, text: 'Pernah terjebak dalam puluhan repo yang saling bertubrukan saat digabung?' },
  { id: 'v2', t0: 5.20, t1: 12.50, text: 'Ribuan commit bertumpuk, dependensi melenceng, dan konflik di mana-mana.' },
  { id: 'v3', t0: 13.00, t1: 21.00, text: 'Solusinya: Repository Net-Merge. Menghitung vektor selisih perubahan bersih.' },
  { id: 'v4', t0: 21.20, t1: 27.50, text: 'Semua commit redundan dipadatkan menjadi satu cabang utama yang bersih.' },
  { id: 'v5', t0: 28.00, t1: 34.60, text: 'Hasilnya: 0 Konflik. 14.800 commit diringkas jadi 1 pohon kode atomik.' },
  { id: 'v6', t0: 35.20, t1: 41.30, text: 'Satu sumber kebenaran untuk seluruh tim. Sebentar, paham kan sekarang?' }
];
