// timeline.js — Timeline and keyframe registry for rohit267/net-merge (Dark Tech Keynote)
// 96 BPM, 4/4: one beat = 0.625 s, one bar = 2.500 s. Total duration = 42.5 s.

export const BPM = 96;
export const BEAT = 60 / BPM; // 0.625s
export const BAR = 4 * BEAT;  // 2.500s

export const T_INTRO = 0.0;
export const T_BOTTLENECK = 7.2;
export const T_FREEZE = 15.6;
export const T_REVEAL = 16.0;
export const T_ARCHITECTURE = 26.0;
export const T_STAT = 36.0;
export const T_OUTRO = 46.0;
export const T_END = 56.5;

export const DUR = T_END;

// 3 Physical Network Interfaces
export const INTERFACES = [
  {
    id: 'lan',
    dev: 'ETH0 (1Gbps)',
    name: 'Gigabit Ethernet',
    speed: '50 Mbps',
    subtext: 'Latency: 4ms • RJ-45 LAN Cable',
    col: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.28)'
  },
  {
    id: 'wifi',
    dev: 'WLAN0 (5GHz)',
    name: 'Wi-Fi 6 Network',
    speed: '30 Mbps',
    subtext: 'Latency: 12ms • 802.11ax Access Point',
    col: '#C084FC',
    glow: 'rgba(192, 132, 252, 0.28)'
  },
  {
    id: 'hotspot',
    dev: 'USB0 (5G/LTE)',
    name: 'Mobile USB Tethering',
    speed: '40 Mbps',
    subtext: 'Latency: 28ms • Cellular Hotspot',
    col: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.28)'
  }
];

export const VO_TIMINGS = [
  { id: 'v1', t0: 0.40, t1: 7.10, text: 'Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung cara pakainya barengan?' },
  { id: 'v2', t0: 7.30, t1: 15.70, text: 'Biasanya OS cuma pakai satu koneksi. Jalur lain menganggur karena aturan routing.' },
  { id: 'v3', t0: 16.20, t1: 25.90, text: 'Kenalkan: net-merge dari rohit267 di GitHub. Menggabungkan semua koneksi secara lokal.' },
  { id: 'v4', t0: 26.20, t1: 35.90, text: 'Tanpa sewa server atau VPN, net-merge membuat virtual adapter pembagi beban koneksi.' },
  { id: 'v5', t0: 36.20, t1: 45.80, text: 'Hasilnya: download Steam, IDM, atau torrent langsung ngebut akumulasi penuh!' },
  { id: 'v6', t0: 46.20, t1: 54.90, text: 'Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?' }
];
