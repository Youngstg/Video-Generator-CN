import React, { useCallback } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LemoCanvas } from './components/LemoCanvas';
import { SubtitleKaraoke } from './components/SubtitleKaraoke';
import { eo, mulberry, seg, spring, TAU } from './lib/lemoLib';
import { useOpusFonts } from './lib/loadFonts';
import { OpusProps } from './types';

export const MainVideo: React.FC<OpusProps> = ({ title, subtitle, theme, cues, audioFile }) => {
  useOpusFonts();
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const isPortrait = height > width;

  const drawArt = useCallback(
    (ctx: CanvasRenderingContext2D, time: number, w: number, h: number) => {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural grid
      ctx.strokeStyle = `${theme.ink}10`;
      ctx.lineWidth = 2;
      const step = 90;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Deterministic organic orbital rings (Lemo-Opuscar kinematics)
      const cx = w * 0.5;
      const cy = h * 0.45;
      const baseR = Math.min(w, h) * 0.22;
      const pop = spring(Math.max(0, time - 0.15), 6.5, 0.38);

      const rng = mulberry(42);
      for (let i = 0; i < 3; i++) {
        const radius = baseR * (0.65 + i * 0.28) * pop;
        const speed = (i % 2 === 0 ? 1 : -1) * (0.4 + rng() * 0.5);
        const angle = time * speed;
        ctx.strokeStyle = i === 1 ? theme.accent : `${theme.ink}35`;
        ctx.lineWidth = i === 1 ? 5 : 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0, radius), angle, angle + TAU * 0.72);
        ctx.stroke();
      }

      // Core node
      const pulse = 1 + 0.06 * Math.sin(time * 3.2);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.05 * pop * pulse, 0, TAU);
      ctx.fill();
    },
    [theme]
  );

  const titleAlpha = eo(seg(t, 0.05, 0.65));

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <LemoCanvas draw={drawArt} />

      {/* Crisp React/CSS Auto-Layout Header using self-hosted Inter & JetBrains Mono */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 124 : 64,
          left: '8%',
          right: '8%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: titleAlpha,
          transform: `translateY(${(1 - titleAlpha) * 20}px)`,
        }}
      >
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: isPortrait ? 68 : 58,
            fontWeight: 900,
            color: theme.ink,
            letterSpacing: '-0.025em',
            lineHeight: 1.12,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 18,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: "'Inter', sans-serif",
            fontSize: isPortrait ? 26 : 22,
            fontWeight: 600,
            color: '#cbd5e1',
            letterSpacing: '0.08em',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              backgroundColor: theme.accent,
              display: 'inline-block',
            }}
          />
          <span>{subtitle}</span>
        </div>
      </div>

      <SubtitleKaraoke cues={cues} theme={theme} />
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};
