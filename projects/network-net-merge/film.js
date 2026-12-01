// film.js — True Dark Tech Keynote Film Director for rohit267/net-merge
// 2.5D dynamic camera, living caret, 3D strip perspective, light reveal,
// scrambled rolling digits with motion blur, snap flight, and shockwave ring of light.

import * as E from './engine.js';
import * as TL from './timeline.js';

const {
  W, H, PAL, FONT, font, rgba, mix, clamp, lerp, seg, ss, eo, ei, eio, back, spring,
  buf, rr, bg, glow, grid, vignette, panel, caret, badge, flyPose, lightReveal,
  perspective, scramble, camera, toast, TAU
} = E;

let CUES = TL.VO_TIMINGS;

export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : (res.cues || TL.VO_TIMINGS);
  } catch (e) {
    CUES = TL.VO_TIMINGS;
  }
}

// ───────────────────────── CLI Typing Simulation ─────────────────────────
const CLI_CMD = 'net-merge --combine wlan0,eth0,usb0';
function getTypedCmd(t, t0 = 0.5, speed = 18) {
  if (t < t0) return '';
  const chars = Math.floor((t - t0) * speed);
  return CLI_CMD.slice(0, Math.min(CLI_CMD.length, chars));
}

// ───────────────────────── Living Caret State ─────────────────────────
function getCaretPhysics(t) {
  let on = Math.floor(t * 3.2) % 2 === 0 ? 1 : 0;
  let sx = 1, sy = 1, dx = 0, dy = 0, glowMul = 1;

  if (t < 3.2) {
    on = 1; // Solid while typing
    const typingBeat = Math.sin(t * 36);
    sx = 1 + 0.15 * Math.max(0, typingBeat);
    sy = 1 - 0.1 * Math.max(0, typingBeat);
  } else if (t >= 7.2 && t < 15.6) {
    // Bottleneck stress: subtle tremble
    const stress = ss(seg(t, 7.2, 10.0));
    dx = (Math.random() - 0.5) * 6 * stress;
    dy = (Math.random() - 0.5) * 4 * stress;
    on = Math.floor(t * 4.5) % 2 === 0 ? 1 : 0.4;
  } else if (t >= 15.6 && t < 16.0) {
    // Freeze: stunned and stretching
    const u = ei(seg(t, 15.6, 16.0));
    sy = 1 + 0.6 * u;
    sx = 1 - 0.3 * u;
    on = 1;
    glowMul = 1.8;
  } else if (t >= 16.0 && t < 16.8) {
    // Post-slam spring recoil
    const a = t - 16.0;
    if (a < 0.08) {
      sy = 0.28;
      sx = 2.4;
    } else {
      const r = spring((a - 0.08) / 0.5, 10, 0.35);
      sy = lerp(0.28, 1.0, r);
      sx = lerp(2.4, 1.0, r);
    }
    on = 1;
    glowMul = 2.0;
  } else {
    on = Math.floor(t * 2.5) % 2 === 0 ? 1 : 0;
  }

  return { on, sx, sy, dx, dy, glowMul };
}

// ───────────────────────── Dynamic 2.5D Camera Path ─────────────────────────
function getCamera(t) {
  // World anchor: center of the 1080x1920 canvas
  const cx = W / 2;
  const cy = H / 2;

  if (t < 4.2) {
    // Beat 1: Close-up on the CLI prompt terminal
    const u = ss(seg(t, 0.0, 4.2));
    const z = lerp(1.5, 1.25, u);
    const ty = lerp(480, 680, u);
    return camera({ x: cx, y: ty, zoom: z, rot: 0 });
  } else if (t >= 4.2 && t < 7.2) {
    // Pull-back to reveal the 3 interface cards
    const u = eio(seg(t, 4.2, 6.0));
    const z = lerp(1.25, 1.0, u);
    const ty = lerp(680, 880, u);
    return camera({ x: cx, y: ty, zoom: z, rot: 0 });
  } else if (t >= 7.2 && t < 15.6) {
    // Beat 2: Tension Dutch angle & zoom push into bottleneck
    const u = eio(seg(t, 7.2, 11.0));
    const z = lerp(1.0, 1.06, u);
    const rot = 0.015 * Math.sin(t * 2.4) * ss(seg(t, 8.0, 14.0));
    const shake = 2.0 * ss(seg(t, 9.0, 15.0));
    const sx = shake * Math.sin(t * 32);
    const sy = shake * Math.cos(t * 27);
    return camera({ x: cx, y: lerp(880, 920, u), zoom: z, rot, sx, sy });
  } else if (t >= 15.6 && t < 16.0) {
    // Freeze: sudden dramatic push-in to the Caret
    const u = eio(seg(t, 15.6, 16.0));
    const z = lerp(1.06, 1.8, u);
    return camera({ x: cx, y: lerp(920, 640, u), zoom: z, rot: 0 });
  } else if (t >= 16.0 && t < 26.0) {
    // Beat 3: Sharp whip pull-out on slam, then slow majestic drift
    const whip = eo(seg(t, 16.0, 16.8));
    const z = lerp(1.8, 1.0, whip);
    const driftY = lerp(1020, 1000, seg(t, 16.8, 26.0));
    return camera({ x: cx, y: driftY, zoom: z, rot: 0 });
  } else if (t >= 26.0 && t < 36.0) {
    // Beat 4: Wintun virtual adapter architecture pan
    const u = eio(seg(t, 26.0, 27.5));
    const ty = lerp(980, 960, u);
    return camera({ x: cx, y: ty, zoom: 1.0, rot: 0 });
  } else if (t >= 36.0 && t < 46.0) {
    // Beat 5: Keynote Lone Giant Stat wide stage
    const u = eo(seg(t, 36.0, 37.0));
    const z = lerp(1.1, 1.0, u);
    return camera({ x: cx, y: 960, zoom: z, rot: 0 });
  } else {
    // Beat 6: Outro subtle settle
    const u = eio(seg(t, 46.0, 48.0));
    const z = lerp(1.0, 0.98, u);
    return camera({ x: cx, y: 960, zoom: z, rot: 0 });
  }
}

// ───────────────────────── Card Drawing Helper ─────────────────────────
function drawNetworkCard(g, x, y, w, h, data, opts = {}) {
  const isIdle = opts.idle ?? false;
  const col = isIdle ? PAL.red : data.col;
  const alpha = opts.alpha ?? 1.0;

  g.save();
  g.globalAlpha *= alpha;

  if (!isIdle && opts.activeGlow) {
    glow(g, x + w / 2, y + h / 2, w * 0.55, col, 0.16);
  }

  // Base card panel with top highlight and soft blur shadow
  panel(g, x, y, w, h, {
    r: 18,
    fill: isIdle ? '#1A1114' : PAL.surf,
    stroke: isIdle ? rgba(PAL.red, 0.5) : rgba(col, 0.45),
    shadow: 1.2
  });

  // Left glowing accent pillar
  g.fillStyle = col;
  rr(g, x + 5, y + 14, 5, h - 28, 2.5);
  g.fill();

  // Interface Icon & Device Code
  g.font = font(20, '700', 'mono');
  g.fillStyle = col;
  g.textBaseline = 'top';
  g.textAlign = 'left';
  g.fillText(data.dev, x + 28, y + 16);

  // Friendly name
  g.font = font(26, '700', 'ui');
  g.fillStyle = isIdle ? PAL.dim : PAL.text;
  g.fillText(data.name, x + 28, y + 40);

  // Subtitle info
  g.font = font(16, '500', 'mono');
  g.fillStyle = PAL.mute;
  g.fillText(data.subtext, x + 28, y + 70);

  // Status Badge
  if (isIdle) {
    badge(g, x + 28, y + 94, 'IDLE: ROUTE IGNORED', { col: PAL.red, size: 16, bgAlpha: 0.22, padY: 4 });
  } else {
    badge(g, x + 28, y + 94, 'ACTIVE THROUGHPUT', { col, size: 16, padY: 4 });
  }

  // Right speed indicator
  g.textAlign = 'right';
  g.textBaseline = 'top';
  g.font = font(32, '800', 'mono');
  g.fillStyle = isIdle ? rgba('#ffffff', 0.2) : col;
  g.fillText(data.speed, x + w - 28, y + 26);

  // Flowing packet light dots
  if (!isIdle && opts.flowTime !== undefined) {
    const dotT = (opts.flowTime * 2.2) % 1.0;
    const px = lerp(x + 280, x + w - 40, dotT);
    g.fillStyle = '#FFFFFF';
    g.shadowColor = col;
    g.shadowBlur = 10;
    g.beginPath();
    g.arc(px, y + 106, 4, 0, TAU);
    g.fill();
    g.shadowColor = 'transparent';
  }

  g.restore();
}

// ───────────────────────── Main Render Function ─────────────────────────
export function render(g, t) {
  // 1. Stage Background with cool radial lift
  bg(g, { lift: 1.0, cool: 1.0 });

  // 2. Camera Setup
  const cam = getCamera(t);

  // 3. Hairline Grid following camera
  const camO = cam.proj(0, 0);
  grid(g, {
    ox: camO ? camO.x : 0,
    oy: camO ? camO.y : 0,
    scale: cam.zoom,
    module: 48,
    alpha: 1.0
  });

  // Apply camera transform to canvas
  cam.apply(g, 0);

  // ──────────────── SCENE CONTENT (WORLD SPACE 1080x1920) ────────────────
  const cx = W / 2;

  // Header Keynote Branding (world space)
  g.save();
  g.font = font(22, '700', 'mono');
  g.fillStyle = PAL.mute;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText('SEBENTAR, PAHAM. // OPEN SOURCE RADAR', 60, 80);

  g.textAlign = 'right';
  g.font = font(20, '600', 'mono');
  g.fillStyle = PAL.accent;
  g.fillText('TOPIC: rohit267/net-merge', W - 60, 80);
  g.restore();

  // ── BEAT 1 & 2: Terminal Prompt & Three Interface Cards (0.0 – 15.6s) ──
  if (t < 15.6) {
    // Terminal window
    const termW = 960, termH = 135, termX = (W - termW) / 2, termY = 160;
    panel(g, termX, termY, termW, termH, { r: 18, fill: PAL.surf2, shadow: 1.2 });

    // Terminal top bar
    g.fillStyle = 'rgba(255,255,255,.03)';
    rr(g, termX + 1, termY + 1, termW - 2, 34, 18);
    g.fill();
    g.fillStyle = PAL.line;
    g.fillRect(termX, termY + 34, termW, 1);

    // Terminal dots
    for (let k = 0; k < 3; k++) {
      g.fillStyle = ['#FF5F56', '#FFBD2E', '#27C93F'][k];
      g.beginPath();
      g.arc(termX + 24 + k * 18, termY + 17, 5, 0, TAU);
      g.fill();
    }
    g.font = font(15, '600', 'mono');
    g.fillStyle = PAL.mute;
    g.textBaseline = 'middle';
    g.fillText('bash — net-merge daemon', termX + 90, termY + 17);

    // Command line typing
    const cmdStr = getTypedCmd(t, 0.4, 22);
    g.font = font(26, '600', 'mono');
    g.fillStyle = PAL.accent;
    g.textBaseline = 'middle';
    g.fillText('$', termX + 28, termY + 84);

    g.fillStyle = PAL.text;
    g.fillText(cmdStr, termX + 54, termY + 84);
    const tw = g.measureText(cmdStr).width;

    // Living Caret
    const cs = getCaretPhysics(t);
    caret(g, termX + 58 + tw + cs.dx, termY + 84 + cs.dy, 30, {
      on: cs.on,
      sx: cs.sx,
      sy: cs.sy,
      glow: cs.glowMul
    });

    // Three Interface Cards Spawning with spring physics
    const cardW = 960, cardH = 135, startY = 320, gap = 16;
    const isBottleneck = t >= 7.2;

    TL.INTERFACES.forEach((iface, i) => {
      // Entry flight: card drops from lower tangent with overshoot
      const enterP = clamp((t - (1.8 + i * 0.35)) / 0.8);
      if (enterP <= 0) return;

      const pose = flyPose(
        { x: cx, y: startY + i * (cardH + gap) + 120, rot: (i - 1) * 0.05, s: 0.8 },
        { x: cx, y: startY + i * (cardH + gap), rot: 0, s: 1.0 },
        enterP
      );

      const isIdle = isBottleneck && (iface.id !== 'lan');

      g.save();
      g.translate(pose.x, pose.y);
      g.scale(pose.s, pose.s);
      g.rotate(pose.rot);

      drawNetworkCard(g, -cardW / 2, -cardH / 2, cardW, cardH, iface, {
        idle: isIdle,
        activeGlow: !isIdle,
        flowTime: t
      });
      g.restore();
    });

    // Bottleneck Trap Infographic (t >= 7.2)
    if (t >= 7.2) {
      const bK = eo(seg(t, 7.2, 8.2));
      const boxY = 800;
      g.save();
      g.globalAlpha = bK;

      panel(g, termX, boxY, termW, 295, {
        r: 22,
        fill: '#1A1114',
        stroke: rgba(PAL.red, 0.55),
        shadow: 1.5
      });

      glow(g, cx, boxY + 140, 240, PAL.red, 0.18 * bK);

      g.font = font(24, '800', 'mono');
      g.fillStyle = PAL.red;
      g.textAlign = 'left';
      g.fillText('DEFAULT GATEWAY BOTTLENECK [METRIC: LOWEST WINS]', termX + 32, boxY + 34);

      g.font = font(22, '400', 'ui');
      g.fillStyle = PAL.text;
      g.fillText('Kabel LAN: 50 Mbps (100% beban koneksi)', termX + 32, boxY + 72);
      g.fillText('Sinyal Wi-Fi: 0 Mbps (Menganggur / Idle standby)', termX + 32, boxY + 104);
      g.fillText('Hotspot HP: 0 Mbps (Menganggur / Idle standby)', termX + 32, boxY + 136);

      // Bottleneck meter bar
      const barW = termW - 64;
      const barY = boxY + 185;
      rr(g, termX + 32, barY, barW, 26, 13);
      g.fillStyle = 'rgba(255,255,255,.08)';
      g.fill();

      // Flashing overload fill
      const fillW = barW * 0.416; // 50 / 120
      rr(g, termX + 32, barY, fillW, 26, 13);
      g.fillStyle = PAL.red;
      g.fill();

      g.font = font(22, '700', 'mono');
      g.fillStyle = PAL.red;
      g.textAlign = 'right';
      g.fillText('KAPASITAS TERBUANG: 70 MBPS IDLE', termX + termW - 32, boxY + 252);

      g.restore();
    }
  }

  // ── BEAT 3: Shockwave Ring & 3D GitHub Reveal (15.6 – 26.0s) ──
  else if (t >= 15.6 && t < 26.0) {
    const cs = getCaretPhysics(t);

    // Spotlight during freeze
    if (t < 16.0) {
      caret(g, cx, 640, 52, { on: 1, sx: cs.sx, sy: cs.sy, glow: 2.2 });
    }

    // Shockwave Ring of Light exploding from caret at 16.0s
    if (t >= 16.0 && t < 17.5) {
      const dt = t - 16.0;
      const ringR = dt * 1100;
      const fade = 1 - ss(seg(dt, 0.4, 1.5));

      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = rgba(PAL.accent, 0.9 * fade);
      g.lineWidth = 4 + 16 * (1 - fade);
      g.shadowColor = PAL.accent;
      g.shadowBlur = 40;
      g.beginPath();
      g.arc(cx, 640, ringR, 0, TAU);
      g.stroke();

      glow(g, cx, 640, 380, PAL.accent, 0.5 * fade);
      g.restore();
    }

    // 3D Strip Perspective GitHub Hero Card
    if (t >= 16.0) {
      const cardW = 960, cardH = 580;
      const rotY = lerp(-0.35, 0.0, eo(seg(t, 16.0, 17.6)));
      const sweepP = clamp((t - 16.2) / 1.5);

      // Render GitHub Card into offscreen buffer
      const [cardBuf, cardCtx] = buf('ghCard', cardW, cardH);
      cardCtx.clearRect(0, 0, cardW, cardH);

      // Draw inside cardBuf
      panel(cardCtx, 0, 0, cardW, cardH, {
        r: 28,
        fill: PAL.surf,
        stroke: rgba(PAL.accent, 0.7),
        shadow: 1.5
      });

      badge(cardCtx, 40, 40, 'GITHUB REPOSITORY', { col: PAL.accent, size: 22 });
      badge(cardCtx, 340, 40, 'OPEN SOURCE', { col: PAL.lan, size: 22 });
      badge(cardCtx, 540, 40, 'SERVER-FREE', { col: PAL.wifi, size: 22 });

      cardCtx.font = font(50, '800', 'mono');
      cardCtx.fillStyle = PAL.text;
      cardCtx.textBaseline = 'top';
      cardCtx.fillText('rohit267 / net-merge', 40, 108);

      cardCtx.font = font(26, '400', 'ui');
      cardCtx.fillStyle = PAL.dim;
      cardCtx.fillText('Combine Wi-Fi, Ethernet & Hotspot simultaneously', 40, 178);
      cardCtx.fillText('Local TUN / Wintun virtual adapter • Per-connection load balancing', 40, 218);

      // 4 Tech Specs in 2x2 grid
      const specs = [
        { label: 'VIRTUAL ADAPTER', val: 'Wintun / TUN Layer' },
        { label: 'PROXY REQUIREMENT', val: 'None (Transparent OS)' },
        { label: 'LOAD BALANCING', val: 'Per-Connection (TCP/UDP)' },
        { label: 'SERVER / VPN COST', val: '$0 (Runs 100% Locally)' }
      ];

      const colW = (cardW - 80) / 2;
      specs.forEach((s, idx) => {
        const colIdx = idx % 2;
        const rowIdx = Math.floor(idx / 2);
        const sx = 40 + colIdx * colW;
        const sy = 285 + rowIdx * 105;

        cardCtx.font = font(18, '600', 'mono');
        cardCtx.fillStyle = PAL.mute;
        cardCtx.fillText(s.label, sx, sy);

        cardCtx.font = font(24, '700', 'ui');
        cardCtx.fillStyle = PAL.accent;
        cardCtx.fillText(s.val, sx, sy + 30);
      });

      // Render card with 3D Strip Perspective + Light-Sweep Reveal
      const cardY = 560;
      const [revBuf, revCtx] = buf('cardRev', cardW, cardH);
      revCtx.clearRect(0, 0, cardW, cardH);
      lightReveal(revCtx, cardBuf, 0, 0, cardW, cardH, sweepP, {
        base: 0.45,
        glint: 0.75
      });
      perspective(g, revBuf, cx, cardY + cardH / 2, cardW, cardH, rotY);
    }
  }

  // ── BEAT 4: Wintun Virtual Adapter Architecture (26.0 – 36.0s) ──
  else if (t >= 26.0 && t < 36.0) {
    const archK = eo(seg(t, 26.0, 26.8));
    g.save();
    g.globalAlpha = archK;

    g.font = font(44, '800', 'ui');
    g.fillStyle = PAL.accent;
    g.textAlign = 'center';
    g.fillText('ARSITEKTUR NET-MERGE', cx, 180);

    g.font = font(22, '400', 'ui');
    g.fillStyle = PAL.dim;
    g.fillText('Wintun Virtual Adapter membagi koneksi ke 3 jalur', cx, 222);
    g.restore();

    // 3 Cards stacked
    const cardW = 960, cardH = 130, startY = 265, gap = 16;
    TL.INTERFACES.forEach((iface, i) => {
      const cyCard = startY + i * (cardH + gap);
      drawNetworkCard(g, cx - cardW / 2, cyCard, cardW, cardH, iface, {
        idle: false,
        activeGlow: true,
        flowTime: t
      });

      // Flowing luminous data splines down into the Wintun Box
      const pX0 = cx;
      const pY0 = cyCard + cardH;
      const pY1 = 760;

      g.save();
      g.strokeStyle = rgba(iface.col, 0.45);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(pX0 - 240 + i * 240, cyCard + cardH);
      g.bezierCurveTo(pX0 - 240 + i * 240, pY1 - 70, cx, pY1 - 70, cx, pY1);
      g.stroke();

      // Moving packets along the spline
      const speed = 2.0;
      const pT = (t * speed + i * 0.33) % 1.0;
      const bX = lerp(pX0 - 240 + i * 240, cx, pT);
      const bY = lerp(cyCard + cardH, pY1, pT * pT);

      g.fillStyle = '#FFFFFF';
      g.shadowColor = iface.col;
      g.shadowBlur = 12;
      g.beginPath();
      g.arc(bX, bY, 5, 0, TAU);
      g.fill();
      g.restore();
    });

    // Convergence Box: Wintun Virtual Adapter Core
    const boxY = 760, boxW = 960, boxH = 360;
    panel(g, cx - boxW / 2, boxY, boxW, boxH, {
      r: 26,
      fill: PAL.surf,
      stroke: PAL.accent,
      shadow: 1.8
    });

    glow(g, cx, boxY + boxH / 2, 320, PAL.accent, 0.22);

    g.save();
    g.font = font(24, '800', 'mono');
    g.fillStyle = PAL.accent;
    g.textAlign = 'center';
    g.fillText('WINTUN VIRTUAL NETWORK ADAPTER', cx, boxY + 48);

    g.font = font(42, '900', 'ui');
    g.fillStyle = PAL.text;
    g.fillText('50 + 30 + 40 = 120 Mbps', cx, boxY + 112);

    g.font = font(20, '500', 'mono');
    g.fillStyle = PAL.dim;
    g.fillText('TCP/UDP Multi-Threaded Round-Robin Load Balancing', cx, boxY + 158);

    // 3 Active Link Mini-Pill Indicators
    const pillW = (boxW - 90) / 3;
    const names = ['LAN: 50M', 'Wi-Fi: 30M', 'Hotspot: 40M'];
    const cols = [PAL.lan, PAL.wifi, PAL.hotspot];

    cols.forEach((col, idx) => {
      const px = cx - boxW / 2 + 30 + idx * (pillW + 15);
      const py = boxY + 215;
      panel(g, px, py, pillW, 95, { r: 16, fill: rgba(col, 0.12), stroke: rgba(col, 0.45) });

      g.font = font(22, '700', 'mono');
      g.fillStyle = col;
      g.fillText(names[idx], px + pillW / 2, py + 40);

      g.font = font(17, '600', 'mono');
      g.fillStyle = '#FFFFFF';
      g.fillText('● 100% ONLINE', px + pillW / 2, py + 68);
    });
    g.restore();
  }

  // ── BEAT 5: Lone Giant Stat (36.0 – 46.0s) ──
  else if (t >= 36.0 && t < 46.0) {
    const statK = eo(seg(t, 36.0, 37.2));
    const statCy = 570;

    glow(g, cx, statCy, 460 * statK, PAL.accent, 0.3 * statK);

    // Real scrambled rolling digits on 16th notes dropping into 120 Mbps
    const lockTimes = [36.4, 36.8, 37.2, 37.6, 37.6, 37.6, 37.6, 37.6];
    scramble(g, '120 Mbps', cx, statCy - 15, t, lockTimes, {
      px: 160 * statK,
      wt: 900,
      color: PAL.accent,
      align: 'center',
      start: 36.0
    });

    // Subtitle badge centered
    g.font = font(22, '700', 'mono');
    const badgeText = 'AGGREGATED THROUGHPUT (MULTI-STREAM)';
    const bTw = g.measureText(badgeText).width + 48;
    badge(g, cx - bTw / 2, statCy + 78, badgeText, {
      col: PAL.accent,
      size: 22,
      padX: 24,
      padY: 10
    });

    g.save();
    g.font = font(24, '600', 'mono');
    g.fillStyle = PAL.dim;
    g.textAlign = 'center';
    g.fillText('3 ADAPTER GABUNGAN • 0ms FAILOVER REDUNDANCY', cx, statCy + 160);
    g.restore();

    // Application targets row
    if (t >= 38.0) {
      const appK = eo(seg(t, 38.0, 39.0));
      const ay = 850;
      g.save();
      g.globalAlpha = appK;
      panel(g, cx - 480, ay, 960, 180, { r: 24, stroke: rgba(PAL.accent, 0.45) });

      g.font = font(26, '700', 'mono');
      g.fillStyle = PAL.accent;
      g.textAlign = 'center';
      g.fillText('OPTIMAL UNTUK MULTI-CONNECTION:', cx, ay + 44);

      const apps = ['Steam Downloads', 'Torrent / P2P', 'IDM Multi-Part', 'Cloud Sync'];
      const appW = (960 - 50) / 4;
      apps.forEach((a, i) => {
        const ax = cx - 480 + 25 + i * (appW + 10);
        panel(g, ax, ay + 80, appW, 64, { r: 14, fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.18)' });
        g.font = font(20, '600', 'ui');
        g.fillStyle = PAL.text;
        g.textAlign = 'center';
        g.fillText(a, ax + appW / 2, ay + 118);
      });
      g.restore();
    }
  }

  // ── BEAT 6: Outro & Resolution (46.0 – 56.5s) ──
  else if (t >= 46.0) {
    const outroK = eo(seg(t, 46.0, 47.2));
    g.save();
    g.globalAlpha = outroK;

    g.font = font(54, '800', 'ui');
    g.fillStyle = PAL.text;
    g.textAlign = 'center';
    g.fillText('INTERNET NGEBUT MAKSIMAL', cx, 400);

    g.font = font(28, '400', 'ui');
    g.fillStyle = PAL.dim;
    g.fillText('Manfaatkan semua sinyal internet di sekitarmu', cx, 458);

    // Final GitHub Repo Box
    panel(g, cx - 440, 560, 880, 220, {
      r: 28,
      fill: PAL.surf,
      stroke: PAL.accent,
      shadow: 1.8
    });

    g.font = font(24, '600', 'mono');
    g.fillStyle = PAL.accent;
    g.fillText('DOWNLOAD SEKARANG DI GITHUB:', cx, 620);

    g.font = font(44, '800', 'mono');
    g.fillStyle = PAL.text;
    g.fillText('rohit267 / net-merge', cx, 685);

    g.font = font(22, '500', 'ui');
    g.fillStyle = PAL.mute;
    g.fillText('Tersedia untuk Windows, macOS, Linux, dan Android', cx, 735);

    // Channel signature
    g.font = font(40, '800', 'mono');
    g.fillStyle = PAL.accent;
    g.fillText('Sebentar, Paham.', cx, 960);

    g.font = font(22, '500', 'ui');
    g.fillStyle = PAL.dim;
    g.fillText('Satu Fakta Teknologi, Jelas & Berbobot.', cx, 1006);
    g.restore();
  }

  // ──────────────── SUBTITLE TOAST IN SCREEN SPACE (y = 1410 px) ────────────────
  // Reset transform to screen space so subtitles stay pinned at the safe area
  g.setTransform(1, 0, 0, 1, 0, 0);

  if (CUES) {
    for (const c of CUES) {
      if (t >= c.t0 && t <= c.t1) {
        const k = Math.min(ss(seg(t, c.t0, c.t0 + 0.16)), 1 - ss(seg(t, c.t1 - 0.16, c.t1)));
        toast(g, c.sub || c.text, k, { y: 1410, px: 30 });
        break;
      }
    }
  }

  // Final subtle screen-space vignette
  vignette(g, 0.45);
}
