// film.js — Bespoke Dark Tech Keynote Film for 9Router (decolua/9router)
// Vertical 9:16 (1080×1920 @ 24 fps, 60.0s)
// Hand-crafted precision: authentic terminal typing, dynamic bus topology, zero AI slop, zero text overflow.
import * as E from './engine.js';

const {
  W, H, PAL, font, rgba, clamp, lerp, seg, ss, eo, ei, eio, back, spring, hash, TAU,
  bg, grid, glow, vignette, panel, pillBadge, toast
} = E;

let CUES = [];

export async function initFilm() {
  try {
    const res = await (await fetch('cues.json')).json();
    CUES = Array.isArray(res) ? res : (res.cues || []);
  } catch (e) {
    console.warn('Could not load cues.json:', e);
  }
}

// ────────────────────────────────────────────────────────────────
// ACT 1: AUTHENTIC TERMINAL TYPING & 429 FREEZE (0.0s – 12.0s)
// ────────────────────────────────────────────────────────────────
function drawAct1(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const isError = (t >= 7.0);
  const isFrozen = (t >= 7.8 && t < 11.5);

  // Terminal Window Frame
  const termW = 940, termH = 960;
  const termX = (W - termW) / 2;
  const termY = 360;

  panel(g, termX, termY, termW, termH, {
    r: 16,
    fill: isError ? '#140A0D' : PAL.surf,
    stroke: isError ? rgba(PAL.red, 0.6) : PAL.line,
    shadow: 1.5
  });

  // Terminal Titlebar
  g.fillStyle = 'rgba(255, 255, 255, 0.025)';
  E.rr(g, termX + 1, termY + 1, termW - 2, 46, 16);
  g.fill();
  g.fillStyle = PAL.line;
  g.fillRect(termX, termY + 46, termW, 1);

  // Status traffic light dots
  const dotCols = isError ? [PAL.red, PAL.red, PAL.red] : ['#EF4444', '#F59E0B', '#10B981'];
  dotCols.forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(termX + 28 + i * 20, termY + 23, 5, 0, TAU);
    g.fill();
  });

  g.font = font(13, 500, 'mono');
  g.fillStyle = isError ? PAL.red : PAL.dim;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(isError ? 'cursor-agent [CRASH: 429]' : 'cursor-agent — claude-3-5-sonnet', termX + 100, termY + 23);

  // 1. Prompt typing: $ claude "refactor payment gateway"
  const promptY = termY + 95;
  g.font = font(22, 600, 'mono');
  g.fillStyle = PAL.dim;
  g.fillText('$', termX + 36, promptY);

  const fullCmd = 'claude "refactor checkout failover"';
  const typeP = clamp((t - 0.8) / 2.0); // types between 0.8s and 2.8s
  const charCount = Math.floor(typeP * fullCmd.length);
  const typedCmd = fullCmd.slice(0, charCount);

  g.fillStyle = PAL.text;
  g.fillText(typedCmd, termX + 64, promptY);

  const cmdWidth = g.measureText(typedCmd).width;
  // Caret cursor
  if (t < 3.2) {
    const caretOn = (t >= 0.8 && t < 2.8) || (Math.floor(t * 3) % 2 === 0);
    if (caretOn) {
      g.fillStyle = PAL.accent;
      g.fillRect(termX + 68 + cmdWidth, promptY - 18, 11, 24);
    }
  }

  // 2. Output stream after Return (t >= 3.2s)
  if (t >= 3.2) {
    g.font = font(16, 500, 'mono');
    g.fillStyle = PAL.dim;
    g.fillText('● Model: anthropic/claude-3-5-sonnet (Subscribed Direct Key)', termX + 36, termY + 145);
    g.fillText('→ Generating distributed database transaction pipeline...', termX + 36, termY + 175);

    // Code lines appearing with syntax coloring
    const codeStream = [
      { text: 'export async function handleTransaction(ctx: Context) {', t: 3.8, col: '#38BDF8' },
      { text: '  const client = await databaseCluster.connect();', t: 4.5, col: PAL.text },
      { text: '  try {', t: 5.1, col: '#C084FC' },
      { text: '    const record = await client.query("SELECT * FROM orders");', t: 5.7, col: PAL.text },
      { text: '    await pipeline.dispatchKafkaEvent(record);', t: 6.3, col: '#FCD34D' }
    ];

    codeStream.forEach((line, i) => {
      if (t >= line.t) {
        const lineY = termY + 230 + i * 36;
        g.fillStyle = isError ? '#D89090' : line.col;
        g.fillText(line.text, termX + 54, lineY);
      }
    });
  }

  // 3. 429 Quota Crash (t >= 7.0s)
  if (isError) {
    const pCrash = ss(seg(t, 7.0, 7.5));
    const bannerY = termY + 440;
    const bannerH = 220;

    panel(g, termX + 30, bannerY, termW - 60, bannerH, {
      r: 12,
      fill: '#1A070B',
      stroke: rgba(PAL.red, 0.85),
      shadow: 1.8
    });

    glow(g, W / 2, bannerY + bannerH / 2, 260, PAL.red, 0.35 * pCrash);

    // Red error heading
    g.fillStyle = PAL.red;
    g.font = font(22, 700, 'mono');
    g.fillText('[429] RESOURCE_EXHAUSTED', termX + 60, bannerY + 50);

    g.fillStyle = '#FFA2A2';
    g.font = font(16, 500, 'mono');
    g.fillText('Anthropic API: Rate limit or daily organization quota reached.', termX + 60, bannerY + 90);
    g.fillText('Tokens per minute: 0 remaining. Plan limit enforced.', termX + 60, bannerY + 120);

    // Broken context warning
    g.fillStyle = rgba(PAL.red, 0.8);
    g.font = font(14, 600, 'mono');
    g.fillText('✖ Execution aborted mid-stream. Work session interrupted.', termX + 60, bannerY + 165);
  }

  // 4. Digital Freeze Alert Banner (t >= 7.8s)
  if (isFrozen) {
    const pulseA = 0.7 + 0.3 * Math.sin(t * 10);
    const fW = 480, fH = 50;
    const fX = W / 2 - fW / 2;
    const fY = termY + termH + 50;

    g.fillStyle = 'rgba(255, 71, 87, 0.12)';
    E.rr(g, fX, fY, fW, fH, 25);
    g.fill();
    g.strokeStyle = rgba(PAL.red, 0.7 * pulseA);
    g.lineWidth = 1.5;
    E.rr(g, fX + 0.5, fY + 0.5, fW - 1, fH - 1, 25);
    g.stroke();

    g.fillStyle = PAL.red;
    g.font = font(15, 700, 'mono');
    g.textAlign = 'center';
    g.fillText('AGENT HALTED // ZERO TOKENS DELIVERED', W / 2, fY + 28);
  }

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// ACT 2: 9ROUTER GATEWAY AWAKENING (12.0s – 25.5s)
// ────────────────────────────────────────────────────────────────
function drawAct2(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const pOpen = ss(seg(t, 12.0, 13.0));

  // 1. One-Command CLI Box
  const cmdW = 860, cmdH = 140;
  const cmdX = (W - cmdW) / 2;
  const cmdY = 400;

  panel(g, cmdX, cmdY, cmdW, cmdH, {
    r: 16,
    fill: PAL.surf,
    stroke: rgba(PAL.accent, 0.4),
    shadow: 1.2
  });

  g.font = font(26, 600, 'mono');
  g.fillStyle = PAL.dim;
  g.textAlign = 'left';
  g.fillText('$', cmdX + 36, cmdY + 54);

  // Character typing: npx 9router
  const fullNpx = 'npx 9router';
  const npxP = clamp((t - 12.2) / 0.9);
  const npxChars = Math.floor(npxP * fullNpx.length);
  const typedNpx = fullNpx.slice(0, npxChars);

  g.fillStyle = PAL.accent;
  g.fillText(typedNpx, cmdX + 68, cmdY + 54);

  // Status on return (t >= 13.2s)
  if (t >= 13.2) {
    g.font = font(16, 500, 'mono');
    g.fillStyle = PAL.text;
    g.fillText('✓ 9Router v1.0 local proxy daemon online', cmdX + 36, cmdY + 98);
    g.fillStyle = PAL.accent;
    g.fillText('→ Unified Gateway: http://localhost:20128/v1', cmdX + 440, cmdY + 98);
  }

  // 2. The Luminous 9Router Central Gateway Engine (t >= 14.0s)
  if (t >= 14.0) {
    const pCore = ss(seg(t, 14.0, 15.0));
    const coreY = 820;
    const coreR = 90;

    // Outer Orbit Ring with dashed rotation
    const rot = t * 1.2;
    g.save();
    g.translate(W / 2, coreY);
    g.rotate(rot);
    g.strokeStyle = rgba(PAL.accent, 0.35 * pCore);
    g.lineWidth = 2;
    g.setLineDash([14, 18]);
    g.beginPath();
    g.arc(0, 0, coreR + 45, 0, TAU);
    g.stroke();
    g.restore();

    // Pulse expanding waves
    const wave = (t * 1.5) % 1.0;
    g.strokeStyle = rgba(PAL.accent, (1 - wave) * 0.45 * pCore);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W / 2, coreY, coreR + wave * 90, 0, TAU);
    g.stroke();

    // Solid core hub
    glow(g, W / 2, coreY, 260, PAL.accent, 0.28 * pCore);
    g.fillStyle = PAL.surf2;
    g.beginPath();
    g.arc(W / 2, coreY, coreR, 0, TAU);
    g.fill();
    g.strokeStyle = PAL.accent;
    g.lineWidth = 3;
    g.stroke();

    // 9R Emblem
    g.fillStyle = PAL.text;
    g.font = font(58, 800, 'disp');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('9R', W / 2, coreY - 10);

    // Port Subtitle
    g.fillStyle = PAL.accent;
    g.font = font(20, 600, 'mono');
    g.fillText(':20128', W / 2, coreY + 44);

    // Gateway Specification Chips
    if (t >= 15.5) {
      const pSpecs = ss(seg(t, 15.5, 16.5));
      g.globalAlpha = alpha * pSpecs;

      const chips = [
        { label: 'SINGLE ENDPOINT', val: '/v1/chat/completions', col: PAL.cyan },
        { label: 'ZERO DOWNTIME', val: 'Smart 3-Tier Auto Failover', col: PAL.accent },
        { label: 'TOKEN OPTIMIZER', val: 'RTK -40% Verbose Output', col: PAL.amber }
      ];

      chips.forEach((c, idx) => {
        const chipY = 1040 + idx * 80;
        const chipW = 760;
        const chipX = (W - chipW) / 2;

        panel(g, chipX, chipY, chipW, 64, {
          r: 12,
          fill: '#10141E',
          stroke: rgba(c.col, 0.4)
        });

        g.font = font(13, 700, 'mono');
        g.fillStyle = c.col;
        g.textAlign = 'left';
        g.fillText(c.label, chipX + 28, chipY + 34);

        g.font = font(16, 600, 'mono');
        g.fillStyle = PAL.text;
        g.textAlign = 'right';
        g.fillText(c.val, chipX + chipW - 28, chipY + 34);
      });
      g.globalAlpha = alpha;
    }
  }

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// ACT 3: DYNAMIC BUS TOPOLOGY (40+ MULTI-MODEL MATRIX) (25.5s – 38.5s)
// NOT STACKED RECTANGLE CARDS! A HIGH-SPEED ROUTING HIGHWAY.
// ────────────────────────────────────────────────────────────────
function drawAct3(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  // Header Title
  g.fillStyle = PAL.text;
  g.font = font(34, 700);
  g.textAlign = 'center';
  g.fillText('MULTI-PROVIDER MODEL MATRIX', W / 2, 270);

  g.fillStyle = PAL.accent;
  g.font = font(16, 600, 'mono');
  g.fillText('Unified OpenAI Bridge • 40+ Providers • 100+ Models', W / 2, 310);

  // 1. Upstream AI Coding Tools Row (Top)
  const clients = ['Claude Code', 'Cursor IDE', 'Windsurf', 'Cline'];
  const toolW = 190, toolH = 50;
  const toolStartX = (W - (clients.length * toolW + (clients.length - 1) * 20)) / 2;
  const toolY = 400;

  clients.forEach((name, i) => {
    const tx = toolStartX + i * (toolW + 20);
    panel(g, tx, toolY, toolW, toolH, { r: 10, fill: '#141824', stroke: PAL.line });
    g.font = font(14, 600, 'mono');
    g.fillStyle = PAL.text;
    g.textAlign = 'center';
    g.fillText(name, tx + toolW / 2, toolY + 28);
  });

  // 2. Central 9Router Dispatch Node
  const hubX = W / 2, hubY = 590, hubR = 64;

  // Connecting lines from clients to Hub
  clients.forEach((_, i) => {
    const tx = toolStartX + i * (toolW + 20) + toolW / 2;
    g.strokeStyle = rgba(PAL.accent, 0.35);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(tx, toolY + toolH);
    g.bezierCurveTo(tx, toolY + toolH + 50, hubX, hubY - 80, hubX, hubY - hubR);
    g.stroke();
  });

  // Hub circle
  glow(g, hubX, hubY, 180, PAL.accent, 0.22);
  g.fillStyle = PAL.surf2;
  g.beginPath();
  g.arc(hubX, hubY, hubR, 0, TAU);
  g.fill();
  g.strokeStyle = PAL.accent;
  g.lineWidth = 2.5;
  g.stroke();

  g.fillStyle = PAL.text;
  g.font = font(38, 800, 'disp');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('9R', hubX, hubY - 6);
  g.fillStyle = PAL.accent;
  g.font = font(14, 600, 'mono');
  g.fillText(':20128', hubX, hubY + 28);

  // 3. Three Clean Horizontal Tier Highways (Below Hub)
  const tierLanes = [
    {
      title: 'TIER 1 · SUBSCRIPTION DIRECT',
      col: PAL.cyan,
      y: 770,
      models: [
        { name: 'Claude 3.5 Sonnet', prov: 'Anthropic', lat: '85ms' },
        { name: 'GPT-4o / o3-mini', prov: 'OpenAI', lat: '92ms' }
      ]
    },
    {
      title: 'TIER 2 · AFFORDABLE AGGREGATOR (0.14$/M)',
      col: PAL.amber,
      y: 1010,
      models: [
        { name: 'DeepSeek V3 / R1', prov: 'DeepSeek Direct', lat: '120ms' },
        { name: 'Qwen 2.5 Coder', prov: 'OpenRouter', lat: '110ms' }
      ]
    },
    {
      title: 'TIER 3 · FREE HIGH-RATE / FALLBACK',
      col: PAL.emerald,
      y: 1250,
      models: [
        { name: 'Gemini 1.5 Flash', prov: 'Google AI Studio', lat: '65ms' },
        { name: 'Llama 3.3 70B', prov: 'Groq Cloud', lat: '42ms' }
      ]
    }
  ];

  tierLanes.forEach((lane, lIdx) => {
    const laneP = ss(seg(t, 26.5 + lIdx * 0.4, 27.2 + lIdx * 0.4));
    if (laneP <= 0) return;

    g.save();
    g.globalAlpha = alpha * laneP;

    // Bus track line
    const busY = lane.y;
    g.strokeStyle = rgba(lane.col, 0.4);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(70, busY);
    g.lineTo(W - 70, busY);
    g.stroke();

    // Bus title tag on left (Auto-sized, clean padding, zero overflow!)
    pillBadge(g, 70, busY - 14, lane.title, lane.col, { fontSize: 11 });

    // Branching curve from Hub down to this bus
    g.strokeStyle = rgba(lane.col, 0.3);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(hubX, hubY + hubR);
    g.bezierCurveTo(hubX, hubY + hubR + 40 + lIdx * 60, 200, busY - 40, 200, busY);
    g.stroke();

    // 2 Clean Model Nodes attached to this bus
    const mCardW = 440, mCardH = 110;
    lane.models.forEach((mod, mIdx) => {
      const mx = (mIdx === 0) ? 70 : W - 70 - mCardW;
      const my = busY + 25;

      panel(g, mx, my, mCardW, mCardH, {
        r: 12,
        fill: '#121622',
        stroke: rgba(lane.col, 0.35),
        shadow: 1.0
      });

      // Status dot
      g.fillStyle = lane.col;
      g.beginPath();
      g.arc(mx + 26, my + 30, 4, 0, TAU);
      g.fill();

      // Model Name
      g.font = font(18, 600);
      g.fillStyle = PAL.text;
      g.textAlign = 'left';
      g.fillText(mod.name, mx + 42, my + 33);

      // Provider & Latency
      g.font = font(13, 500, 'mono');
      g.fillStyle = PAL.dim;
      g.fillText(`${mod.prov} • ${mod.lat}`, mx + 26, my + 72);

      // Ready badge
      g.font = font(11, 700, 'mono');
      g.fillStyle = lane.col;
      g.textAlign = 'right';
      g.fillText('READY', mx + mCardW - 20, my + 33);
    });

    g.restore();
  });

  // Bottom Stats Counter Bar (40+ Providers • 100+ Models)
  if (t >= 32.5) {
    const pStat = ss(seg(t, 32.5, 33.3));
    g.globalAlpha = alpha * pStat;

    const barW = 880, barH = 70;
    const barX = (W - barW) / 2;
    const barY = 1520;

    panel(g, barX, barY, barW, barH, {
      r: 14,
      fill: '#141A26',
      stroke: rgba(PAL.accent, 0.5)
    });

    g.font = font(22, 700, 'disp');
    g.fillStyle = PAL.accent;
    g.textAlign = 'center';
    g.fillText('40+ AI PROVIDERS', barX + 220, barY + 42);

    g.strokeStyle = PAL.line;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(barX + barW / 2, barY + 15);
    g.lineTo(barX + barW / 2, barY + barH - 15);
    g.stroke();

    g.fillStyle = PAL.cyan;
    g.fillText('100+ LLM MODELS', barX + barW - 220, barY + 42);
    g.globalAlpha = alpha;
  }

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// ACT 4: SMART AUTO-FALLBACK FAILOVER & MONUMENTAL "0 ms" (38.5s – 51.5s)
// ────────────────────────────────────────────────────────────────
function drawAct4(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const isFailover = (t >= 41.0);
  const isGiantStat = (t >= 45.5);

  if (!isGiantStat) {
    g.fillStyle = PAL.text;
    g.font = font(34, 700);
    g.textAlign = 'center';
    g.fillText('SMART 3-TIER AUTO-FALLBACK', W / 2, 280);

    g.font = font(16, 600, 'mono');
    g.fillStyle = isFailover ? PAL.accent : PAL.dim;
    g.fillText(isFailover ? '⚡ AUTOMATIC INSTANT FAILOVER (ZERO DOWNTIME)' : 'LIVE TRAFFIC: TIER 1 ACTIVE', W / 2, 320);

    // 3 Tier Cards with Pristine Spacing & Auto-Width Badges
    const tierBlocks = [
      {
        tierTag: 'TIER 1 : SUBSCRIPTION (DIRECT)',
        model: 'Claude 3.5 Sonnet',
        prov: 'Anthropic Direct API Key',
        status: isFailover ? '429 DEAD' : 'ACTIVE STREAMING',
        statCol: isFailover ? PAL.red : PAL.cyan,
        failed: isFailover,
        active: !isFailover,
        y: 420
      },
      {
        tierTag: 'TIER 2 : AFFORDABLE AGGREGATOR',
        model: 'DeepSeek V3 (0.14$/M)',
        prov: 'DeepSeek API Direct',
        status: isFailover ? 'FAILOVER ACTIVE (200 OK)' : 'STANDBY',
        statCol: isFailover ? PAL.accent : PAL.amber,
        failed: false,
        active: isFailover,
        y: 690
      },
      {
        tierTag: 'TIER 3 : FREE / HIGH-RATE TIER',
        model: 'Gemini 1.5 Flash (Free Tier)',
        prov: 'Google AI Studio',
        status: 'STANDBY',
        statCol: PAL.emerald,
        failed: false,
        active: false,
        y: 960
      }
    ];

    const cardW = 900, cardH = 190;
    const cardX = (W - cardW) / 2;

    tierBlocks.forEach((tb, i) => {
      const cBorder = tb.failed ? rgba(PAL.red, 0.8) : tb.active ? rgba(tb.statCol, 0.8) : PAL.line;
      const cFill = tb.failed ? '#1E0C10' : tb.active ? '#121A22' : PAL.surf;

      panel(g, cardX, tb.y, cardW, cardH, {
        r: 16,
        fill: cFill,
        stroke: cBorder,
        shadow: tb.active ? 1.5 : 0.8
      });

      if (tb.active) {
        glow(g, W / 2, tb.y + cardH / 2, cardW * 0.7, tb.statCol, 0.12);
      }

      // Auto-width Pill Badge safely inside top-left of card
      pillBadge(g, cardX + 24, tb.y + 20, tb.tierTag, tb.statCol, { fontSize: 11 });

      // Status label on top-right
      g.font = font(12, 700, 'mono');
      g.fillStyle = tb.statCol;
      g.textAlign = 'right';
      g.fillText(tb.status, cardX + cardW - 24, tb.y + 34);

      // Model Name
      g.font = font(26, 700);
      g.fillStyle = PAL.text;
      g.textAlign = 'left';
      g.fillText(tb.model, cardX + 24, tb.y + 90);

      // Provider details
      g.font = font(15, 500, 'mono');
      g.fillStyle = PAL.dim;
      g.fillText(tb.prov, cardX + 24, tb.y + 128);

      // Indicator Arrow between cards
      if (i < 2) {
        const arrowCol = (i === 0 && isFailover) ? PAL.accent : PAL.line;
        g.strokeStyle = arrowCol;
        g.lineWidth = (i === 0 && isFailover) ? 3 : 1.5;
        g.beginPath();
        g.moveTo(W / 2, tb.y + cardH + 12);
        g.lineTo(W / 2, tb.y + cardH + 68);
        g.stroke();

        g.fillStyle = arrowCol;
        g.beginPath();
        g.moveTo(W / 2 - 8, tb.y + cardH + 54);
        g.lineTo(W / 2 + 8, tb.y + cardH + 54);
        g.lineTo(W / 2, tb.y + cardH + 68);
        g.fill();
      }
    });

    // RTK Token Saver Callout Banner
    if (t >= 42.5) {
      const pRtk = ss(seg(t, 42.5, 43.5));
      const rtkY = 1240;
      panel(g, cardX, rtkY, cardW, 140, {
        r: 16,
        fill: '#121A15',
        stroke: rgba(PAL.accent, 0.6 * pRtk),
        shadow: 1.2
      });

      g.font = font(20, 700, 'mono');
      g.fillStyle = PAL.accent;
      g.textAlign = 'left';
      g.fillText('RTK TOKEN COMPRESSION: SAVING 20% – 40% TOKENS', cardX + 32, rtkY + 48);

      g.font = font(15, 500, 'mono');
      g.fillStyle = PAL.text;
      g.fillText('git diff, tree, and grep payloads losslessly compressed in real time.', cardX + 32, rtkY + 82);
      g.fillText('Zero developer context lost. Instant upstream response.', cardX + 32, rtkY + 108);
    }
  }

  // Giant Monumental Stat "0 ms" (45.5s – 51.5s)
  if (isGiantStat) {
    const pStat = ss(seg(t, 45.5, 46.5));
    glow(g, W / 2, H / 2 - 120, 600, PAL.accent, 0.28 * pStat);

    // Overline
    g.font = font(24, 700, 'mono');
    g.fillStyle = PAL.accent;
    g.textAlign = 'center';
    g.fillText('FAILOVER DOWNTIME', W / 2, H / 2 - 230);

    // Giant Hero "0" + "ms"
    const isLocked = (t >= 47.8);
    const f = Math.floor(t * 24);
    const zeroGlyphs = '85396420';
    const displayDigit = isLocked ? '0' : zeroGlyphs[Math.floor(hash(f * 19.3) * zeroGlyphs.length)];
    const bounceY = isLocked && (t - 47.8 < 0.3) ? -28 * Math.exp(-(t - 47.8) * 12) * Math.cos((t - 47.8) * 35) : 0;

    const zeroW = 160;
    const unitW = 150;
    const gap = 20;
    const startX = W / 2 - (zeroW + gap + unitW) / 2;

    // "0"
    g.font = font(270, 800, 'disp');
    g.fillStyle = PAL.accent;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(displayDigit, startX, H / 2 + 50 + bounceY);

    // "ms"
    const msAlpha = isLocked ? clamp((t - 47.8) * 8) : 0.35;
    g.save();
    g.globalAlpha *= msAlpha;
    g.font = font(140, 700, 'disp');
    g.fillStyle = PAL.accent;
    g.fillText('ms', startX + zeroW + gap, H / 2 + 50);
    g.restore();

    // Callout text under stat
    if (t >= 48.0) {
      const pTxt = ss(seg(t, 48.0, 48.8));
      g.globalAlpha = alpha * pTxt;
      g.font = font(28, 700);
      g.fillStyle = PAL.text;
      g.textAlign = 'center';
      g.fillText('Zero Tokens Lost. Zero Errors Thrown.', W / 2, H / 2 + 130);

      g.font = font(18, 500, 'mono');
      g.fillStyle = PAL.dim;
      g.fillText('When upstream quota dies, 9Router reroutes seamlessly in <15ms.', W / 2, H / 2 + 175);
      g.globalAlpha = alpha;
    }
  }

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// ACT 5: RESTRAINED KEYNOTE SHIPPED STATE (51.5s – 60.0s)
// ────────────────────────────────────────────────────────────────
function drawAct5(g, t, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;

  const cardW = 920, cardH = 960;
  const cardX = (W - cardW) / 2;
  const cardY = 440;

  panel(g, cardX, cardY, cardW, cardH, {
    r: 24,
    fill: PAL.surf,
    stroke: rgba(PAL.accent, 0.45),
    shadow: 1.8
  });

  glow(g, W / 2, cardY + 180, 420, PAL.accent, 0.16);

  // Big 9Router Logo Badge
  const logoR = 76;
  g.fillStyle = PAL.surf2;
  g.beginPath();
  g.arc(W / 2, cardY + 160, logoR, 0, TAU);
  g.fill();
  g.strokeStyle = PAL.accent;
  g.lineWidth = 3;
  g.stroke();

  g.font = font(64, 800, 'disp');
  g.fillStyle = PAL.accent;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('9R', W / 2, cardY + 155);

  // Main Wordmark
  g.font = font(50, 700);
  g.fillStyle = PAL.text;
  g.fillText('9Router', W / 2, cardY + 295);

  g.font = font(20, 600, 'mono');
  g.fillStyle = PAL.accent;
  g.fillText('The Intelligent Local AI Gateway & Router', W / 2, cardY + 345);

  // 4-Point Spec Rows (Auto-Width, Precision Keynote Layout)
  const specs = [
    { label: 'Multi-Model Matrix', val: '40+ Providers & 100+ Models' },
    { label: 'Smart Fallback', val: '3-Tier Zero-Downtime Auto Routing' },
    { label: 'Token Optimizer', val: 'RTK Lossless Output Compression' },
    { label: 'Run Locally', val: 'npx 9router (Port 20128)' }
  ];

  specs.forEach((s, idx) => {
    const sy = cardY + 430 + idx * 76;
    g.fillStyle = 'rgba(255, 255, 255, 0.025)';
    E.rr(g, cardX + 36, sy - 18, cardW - 72, 56, 10);
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    g.lineWidth = 1;
    E.rr(g, cardX + 36, sy - 18, cardW - 72, 56, 10);
    g.stroke();

    g.font = font(16, 500, 'mono');
    g.fillStyle = PAL.dim;
    g.textAlign = 'left';
    g.fillText(s.label, cardX + 60, sy + 15);

    g.font = font(16, 600, 'mono');
    g.fillStyle = PAL.text;
    g.textAlign = 'right';
    g.fillText(s.val, cardX + cardW - 60, sy + 15);
  });

  // Github repo URL
  g.font = font(19, 500, 'mono');
  g.fillStyle = PAL.dim;
  g.textAlign = 'center';
  g.fillText('github.com/decolua/9router', W / 2, cardY + 805);

  // Final Blinking Caret
  const blink = Math.floor(t * 3) % 2 === 0;
  if (blink && t < 59.2) {
    g.fillStyle = PAL.accent;
    g.fillRect(W / 2 + 160, cardY + 791, 10, 22);
  }

  g.restore();
}

// ────────────────────────────────────────────────────────────────
// MAIN SCENE RENDER LOOP
// ────────────────────────────────────────────────────────────────
export function render(g, t) {
  g.clearRect(0, 0, W, H);

  // Background and Grid
  bg(g, { lift: 1.0, cool: 1.0 });
  grid(g, { module: 48, alpha: 0.85 });

  // 5 Acts Transitions
  const a1 = ss(1 - seg(t, 11.5, 12.3));
  const a2 = ss(seg(t, 12.0, 13.0)) * ss(1 - seg(t, 25.0, 25.8));
  const a3 = ss(seg(t, 25.5, 26.5)) * ss(1 - seg(t, 38.0, 38.8));
  const a4 = ss(seg(t, 38.5, 39.5)) * ss(1 - seg(t, 51.0, 51.8));
  const a5 = ss(seg(t, 51.5, 52.5)) * ss(1 - seg(t, 59.2, 59.9));

  if (a1 > 0) drawAct1(g, t, a1);
  if (a2 > 0) drawAct2(g, t, a2);
  if (a3 > 0) drawAct3(g, t, a3);
  if (a4 > 0) drawAct4(g, t, a4);
  if (a5 > 0) drawAct5(g, t, a5);

  // Vignette over all scenes
  vignette(g, 0.50);

  // Subtitle Toasts from cues.json (Auto-scaled, never overflowing)
  if (CUES && CUES.length > 0) {
    for (const c of CUES) {
      if (t >= c.start && t <= c.end + 0.3) {
        const toastIn = ss(seg(t, c.start, c.start + 0.22));
        const toastOut = ss(1 - seg(t, c.end - 0.15, c.end + 0.3));
        const toastAlpha = toastIn * toastOut;
        toast(g, c.sub, toastAlpha, { y: H - 110, px: 28 });
        break;
      }
    }
  }
}
