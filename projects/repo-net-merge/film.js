// film.js — Scene Director & Animation Engine for Repository Net-Merge (Vertical 1080×1920)
import * as E from './engine.js';
import * as TL from './timeline.js';

const { W, H, PAL, FONT, clamp, lerp, seg, ss, eo, ei, eio, back, spring, font, rr, rgba, TAU, bg, grid, glow, panel, badge, repoCard, terminalWindow, giantNumber, toast } = E;

// Subtitles loaded from cues.json or fallback
let CUES = TL.VO_TIMINGS;

export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : (res.cues || TL.VO_TIMINGS);
  } catch (e) {
    CUES = TL.VO_TIMINGS;
  }
}

// Scramble helper: rolls digits on 16th notes
function getScrambledNumber(t, targetNum, t0, t1) {
  if (t < t0) return '999';
  if (t >= t1) return String(targetNum);
  const progress = seg(t, t0, t1);
  const step = Math.floor(progress * 12);
  const currentVal = Math.round(lerp(480, targetNum, eo(progress)));
  return String(currentVal);
}

// ────────────────────────────────────────────────────────
// RENDER FUNCTION (Called every frame t)
// ────────────────────────────────────────────────────────
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);

  // 1. Stage Background & Hairline Grid
  const darkLift = seg(t, TL.T_NUMBER - 0.5, TL.T_NUMBER) * (1 - seg(t, TL.T_MONOREPO - 0.5, TL.T_MONOREPO));
  bg(g, { dark: darkLift * 0.45, cx: W * 0.5, cy: H * 0.32 });
  grid(g, { alpha: 1.0 - darkLift * 0.6, module: 48 });

  // ──────────────── SCENE 1: Intro Terminal (0.0s – 5.0s) ────────────────
  if (t < TL.T_PULL + 0.8) {
    const a = 1 - ss(seg(t, TL.T_PULL, TL.T_PULL + 0.6));
    const fullCmd = 'git net-merge --atomic origin/services/*';
    const typeProg = clamp(seg(t, 0.6, 3.6));
    const charsToShow = Math.floor(typeProg * fullCmd.length);
    const typedCmd = fullCmd.slice(0, charsToShow);
    const caretBlink = Math.floor(t * 3.5) % 2 === 0;

    const outLines = [];
    if (t > 3.7) {
      outLines.push({ text: 'Analyzing 8 remote repositories...', col: PAL.dim });
    }
    if (t > 4.3) {
      outLines.push({ text: 'Found 14,820 commits across 32 branches', col: PAL.dim });
    }

    terminalWindow(g, W / 2, 820, 920, 420, {
      cmd: typedCmd,
      lines: outLines,
      caret: caretBlink && t < 3.7,
      alpha: a,
      scale: 1.0 - (1 - a) * 0.15
    });
  }

  // ──────────────── SCENE 2: Chaotic Multi-Repo Storm (5.0s – 12.5s) ────────────────
  if (t >= TL.T_PULL && t < TL.T_SNAP + 1.2) {
    const stormAlpha = ss(seg(t, TL.T_PULL, TL.T_PULL + 0.8)) * (1 - ss(seg(t, TL.T_SNAP + 0.6, TL.T_SNAP + 1.2)));
    const isFrozen = t >= TL.T_FREEZE;
    const freezeU = ss(seg(t, TL.T_FREEZE, TL.T_FREEZE + 0.4));

    // Chaotic flying positions
    const chaosSlots = [
      { x: 260, y: 380, ox: -120, oy: -200 },
      { x: 800, y: 440, ox: 150, oy: -220 },
      { x: 300, y: 620, ox: -180, oy: -80 },
      { x: 780, y: 680, ox: 190, oy: -60 },
      { x: 280, y: 880, ox: -160, oy: 120 },
      { x: 800, y: 940, ox: 170, oy: 140 },
      { x: 320, y: 1120, ox: -130, oy: 250 },
      { x: 760, y: 1180, ox: 160, oy: 260 }
    ];

    // Ordered snap slots in Monorepo Grid
    const snapSlots = [
      { x: 290, y: 420 },
      { x: 790, y: 420 },
      { x: 290, y: 620 },
      { x: 790, y: 620 },
      { x: 290, y: 820 },
      { x: 790, y: 820 },
      { x: 290, y: 1020 },
      { x: 790, y: 1020 }
    ];

    const snapU = back(clamp(seg(t, TL.T_SNAP, TL.T_SNAP + 0.7)), 1.3);

    // Draw connecting wires between repos (Red chaotic wires -> Green snap lines)
    if (t < TL.T_SNAP + 0.3) {
      g.save();
      g.lineWidth = 2.0;
      for (let i = 0; i < 4; i++) {
        const c1 = chaosSlots[i * 2];
        const c2 = chaosSlots[i * 2 + 1];
        const wireAlpha = stormAlpha * (1 - seg(t, TL.T_SNAP, TL.T_SNAP + 0.3));

        g.strokeStyle = rgba(PAL.red, 0.45 * wireAlpha);
        g.beginPath();
        g.moveTo(c1.x, c1.y);
        const mx = (c1.x + c2.x) / 2 + Math.sin(t * 3 + i) * 35;
        const my = (c1.y + c2.y) / 2 + Math.cos(t * 2 + i) * 45;
        g.quadraticCurveTo(mx, my, c2.x, c2.y);
        g.stroke();
      }
      g.restore();
    }

    // Draw 8 Repository Cards
    TL.REPOS.forEach((repo, i) => {
      const spawnT = TL.T_PULL + i * 0.18;
      const cardApp = eo(clamp(seg(t, spawnT, spawnT + 0.4)));
      if (cardApp <= 0) return;

      const cs = chaosSlots[i];
      const ss_ = snapSlots[i];

      // Interpolate from spawn offset -> chaos position -> snap position
      const curX = lerp(cs.x + cs.ox * (1 - cardApp), lerp(cs.x, ss_.x, snapU), cardApp);
      const curY = lerp(cs.y + cs.oy * (1 - cardApp), lerp(cs.y, ss_.y, snapU), cardApp);

      // Color switches from Red to Lime Green on snap
      const isSnapped = t >= TL.T_SNAP + 0.2;
      const cardCol = isSnapped ? PAL.accent : PAL.red;
      const cardStatus = isSnapped ? 'MERGED' : 'DIVERGED';
      const cardConflicts = isSnapped ? 0 : repo.conflicts;

      repoCard(g, curX, curY, 460, 100, {
        name: repo.name,
        commits: repo.commits,
        conflicts: cardConflicts,
        status: cardStatus,
        col: cardCol,
        alpha: stormAlpha * cardApp,
        scale: 1.0
      });
    });
  }

  // ──────────────── SCENE 3: The Freeze & Vector Scan (12.5s – 20.0s) ────────────────
  if (t >= TL.T_FREEZE && t < TL.T_SNAP + 0.4) {
    const scanAlpha = ss(seg(t, TL.T_FREEZE, TL.T_FREEZE + 0.4)) * (1 - ss(seg(t, TL.T_SNAP - 0.2, TL.T_SNAP + 0.2)));

    // Net Diff Vector Formula Card at center
    const cardY = 820;
    panel(g, W / 2 - 380, cardY - 100, 760, 200, {
      r: 16,
      fill: 'rgba(17, 21, 30, 0.95)',
      alpha: scanAlpha
    });

    g.save();
    g.globalAlpha *= scanAlpha;
    g.textAlign = 'center';

    g.fillStyle = PAL.accent;
    g.font = font(16, 600, 'mono');
    g.fillText('TOPOLOGICAL NET-DIFF ALGORITHM', W / 2, cardY - 55);

    g.fillStyle = PAL.text;
    g.font = font(38, 700, 'mono');
    g.fillText('Δ_net = S_target ⊖ S_base', W / 2, cardY);

    g.fillStyle = PAL.dim;
    g.font = font(16, 500, 'mono');
    g.fillText('Pruning 14,820 zero-sum intermediary commits...', W / 2, cardY + 50);

    // Glowing scanline sweeping across card
    const sweepProgress = (t - TL.T_FREEZE) / (TL.T_SNAP - TL.T_FREEZE);
    const sweepX = W / 2 - 380 + sweepProgress * 760;
    glow(g, sweepX, cardY, 60, PAL.accent, 0.45);
    g.fillStyle = rgba(PAL.accent, 0.8);
    g.fillRect(sweepX - 2, cardY - 95, 4, 190);

    g.restore();
  }

  // ──────────────── SCENE 4: The Snap Trunk (20.0s – 28.0s) ────────────────
  if (t >= TL.T_SNAP && t < TL.T_NUMBER) {
    const snapSceneA = ss(seg(t, TL.T_SNAP, TL.T_SNAP + 0.5)) * (1 - ss(seg(t, TL.T_NUMBER - 0.5, TL.T_NUMBER)));

    // Glowing Central Green Trunk Line
    g.save();
    g.globalAlpha *= snapSceneA;
    g.strokeStyle = PAL.accent;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(W / 2, 340);
    g.lineTo(W / 2, 1150);
    g.stroke();
    glow(g, W / 2, 745, 120, PAL.accent, 0.25);

    // 4 Nodes on the Trunk
    for (let i = 0; i < 4; i++) {
      const ny = 420 + i * 200;
      g.fillStyle = PAL.accent;
      g.beginPath();
      g.arc(W / 2, ny, 9, 0, TAU);
      g.fill();
      glow(g, W / 2, ny, 25, PAL.accent, 0.6);

      // Horizontal branches connecting to Monorepo packages
      g.strokeStyle = rgba(PAL.accent, 0.6);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(W / 2 - 120, ny);
      g.lineTo(W / 2 + 120, ny);
      g.stroke();
    }
    g.restore();
  }

  // ──────────────── SCENE 5: The Lone Giant Number (28.0s – 35.0s) ────────────────
  if (t >= TL.T_NUMBER && t < TL.T_MONOREPO) {
    const numA = ss(seg(t, TL.T_NUMBER, TL.T_NUMBER + 0.4)) * (1 - ss(seg(t, TL.T_MONOREPO - 0.4, TL.T_MONOREPO)));
    const scrambled = getScrambledNumber(t, 0, TL.T_NUMBER + 0.2, TL.T_NUMBER + 1.6);

    giantNumber(
      g,
      W / 2,
      760,
      scrambled,
      'MERGE CONFLICTS',
      '-14,820 COMMITS REDUNDAN DILENYAPKAN',
      numA
    );

    if (t > TL.T_NUMBER + 1.8) {
      const subBadgeA = ss(seg(t, TL.T_NUMBER + 1.8, TL.T_NUMBER + 2.2));
      g.save();
      g.globalAlpha *= numA * subBadgeA;
      badge(g, W / 2, 940, '1 ATOMIC MONOREPO TRUNK', PAL.accent, 1.4);
      g.restore();
    }
  }

  // ──────────────── SCENE 6: Monorepo Explorer & Outro (35.0s – 42.5s) ────────────────
  if (t >= TL.T_MONOREPO) {
    const monoA = ss(seg(t, TL.T_MONOREPO, TL.T_MONOREPO + 0.5));

    // Monorepo Explorer Card
    panel(g, W / 2 - 440, 420, 880, 720, {
      r: 16,
      fill: '#10131b',
      alpha: monoA
    });

    g.save();
    g.globalAlpha *= monoA;

    // Explorer Header
    g.fillStyle = PAL.text;
    g.font = font(22, 600, 'mono');
    g.textAlign = 'left';
    g.fillText('monorepo/packages/ · main · clean', W / 2 - 400, 475);

    // Green status badge
    badge(g, W / 2 + 320, 475, 'TRUNK CLEAN', PAL.accent, 1.0);

    g.strokeStyle = PAL.line;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(W / 2 - 440, 515);
    g.lineTo(W / 2 + 440, 515);
    g.stroke();

    // 6 Package Rows with green checkmarks
    const rows = [
      { name: 'packages/auth', desc: 'Single auth provider · v4.2.0', commits: '24' },
      { name: 'packages/payment', desc: 'PCI-DSS vault · unified SDK', commits: '38' },
      { name: 'packages/web-core', desc: 'Design system & Next.js client', commits: '112' },
      { name: 'packages/schemas', desc: 'Protobuf & TypeBox definitions', commits: '16' },
      { name: 'packages/pipeline', desc: 'Kafka streams & analytics sink', commits: '45' },
      { name: 'packages/infra', desc: 'Terraform & Kubernetes configs', commits: '29' }
    ];

    rows.forEach((r, idx) => {
      const ry = 560 + idx * 85;
      const rowApp = ss(seg(t, TL.T_MONOREPO + 0.2 + idx * 0.12, TL.T_MONOREPO + 0.5 + idx * 0.12));

      g.save();
      g.globalAlpha *= rowApp;

      // Checkmark icon
      g.fillStyle = PAL.accent;
      g.beginPath();
      g.arc(W / 2 - 400, ry + 15, 11, 0, TAU);
      g.fill();
      glow(g, W / 2 - 400, ry + 15, 18, PAL.accent, 0.4);

      g.strokeStyle = '#07080B';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(W / 2 - 404, ry + 15);
      g.lineTo(W / 2 - 401, ry + 18);
      g.lineTo(W / 2 - 396, ry + 12);
      g.stroke();

      // Package Name
      g.fillStyle = PAL.text;
      g.font = font(19, 600, 'mono');
      g.fillText(r.name, W / 2 - 370, ry + 14);

      // Package Desc
      g.fillStyle = PAL.dim;
      g.font = font(14, 400, 'ui');
      g.fillText(r.desc, W / 2 - 370, ry + 36);

      // Status pill
      badge(g, W / 2 + 340, ry + 18, 'SYNCED', PAL.accent, 0.85);

      g.restore();
    });

    g.restore();
  }

  // ──────────────── SUBTITLE TOAST (Safe Zone y = 1410 px) ────────────────
  if (CUES) {
    for (const c of CUES) {
      if (t >= c.t0 && t <= c.t1) {
        const k = Math.min(ss(seg(t, c.t0, c.t0 + 0.16)), 1 - ss(seg(t, c.t1 - 0.16, c.t1)));
        toast(g, c.text, k, { col: PAL.accent });
        break;
      }
    }
  }

  // ──────────────── OUTRO END CARD (t >= 39.5s) ────────────────
  if (t >= TL.T_CARD) {
    const cardA = ss(seg(t, TL.T_CARD, TL.T_CARD + 0.45));
    g.save();
    g.globalAlpha = cardA;
    g.setTransform(1, 0, 0, 1, 0, 0);

    // Full dark overlay
    g.fillStyle = 'rgba(7, 8, 11, 0.88)';
    g.fillRect(0, 0, W, H);

    glow(g, W / 2, H / 2, 400, PAL.accent, 0.14);

    g.textAlign = 'center';
    g.textBaseline = 'middle';

    badge(g, W / 2, H / 2 - 80, 'KEYNOTE SERIES', PAL.accent, 1.2);

    g.fillStyle = PAL.text;
    g.font = font(54, 700, 'disp');
    g.fillText('REPOSITORY NET-MERGE', W / 2, H / 2 - 10);

    g.fillStyle = PAL.dim;
    g.font = font(24, 500, 'ui');
    g.fillText('Satu Sumber Kebenaran · Sebentar, Paham.', W / 2, H / 2 + 55);

    g.restore();
  }
}
