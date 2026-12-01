// ease.js — Kinetic Motion Curves
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));

export function cubicBezier(x1, y1, x2, y2) {
  const bx = u => 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const by = u => 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
  return t => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 30; i++) {
      const x = bx(u);
      if (Math.abs(x - t) < 1e-6) break;
      if (x < t) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return by(u);
  };
}

export const E = cubicBezier(0.7, 0, 0.2, 1);
export const E_OUT = cubicBezier(0.16, 1, 0.3, 1);
export const E_IN = cubicBezier(0.7, 0, 0.84, 0);
export const E_INOUT = cubicBezier(0.65, 0, 0.35, 1);

export const BPM = 120, BEAT = 60 / BPM, E8 = BEAT / 2, E16 = BEAT / 4, BAR = BEAT * 4;

export const snap = (t, t1, d = E8) => E(seg(t, t1 - d, t1));
export const lin = (t, a, b) => seg(t, a, b);
