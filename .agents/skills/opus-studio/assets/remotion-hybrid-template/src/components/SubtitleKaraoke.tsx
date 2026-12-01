import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionCue, OpusTheme } from '../types';

interface SubtitleKaraokeProps {
  cues: CaptionCue[];
  theme: OpusTheme;
}

/**
 * Boxless cinema-grade karaoke subtitles:
 * No rounded container box obscuring the artwork; relies on crisp stroke + layered drop shadow
 * and word-level highlight so every syllable stays readable over any background.
 */
export const SubtitleKaraoke: React.FC<SubtitleKaraokeProps> = ({ cues, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const isPortrait = height > width;

  const activeCue = cues.find((c) => t >= c.start - 0.04 && t < c.end);
  if (!activeCue) return null;

  const localFrame = Math.max(0, Math.round((t - activeCue.start) * fps));
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, mass: 0.6 },
  });
  const translateY = interpolate(pop, [0, 1], [12, 0]);
  const opacity = interpolate(pop, [0, 0.45], [0, 1]);

  const fontSize = isPortrait ? 56 : 46;
  const bottomOffset = isPortrait ? 240 : 78;
  const maxWidth = isPortrait ? Math.round(width * 0.86) : Math.round(width * 0.74);

  const wordOutlineStyle: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif",
    fontSize,
    fontWeight: 800,
    lineHeight: 1.28,
    letterSpacing: '-0.015em',
    paintOrder: 'stroke fill',
    WebkitTextStroke: '9px rgba(8, 12, 22, 0.92)',
    textShadow: '0 4px 16px rgba(0, 0, 0, 0.75), 0 1px 3px rgba(0, 0, 0, 0.9)',
    display: 'inline-block',
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: bottomOffset,
        left: 0,
        width,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 100,
        transform: `translateY(${translateY}px)`,
        opacity,
      }}
    >
      <div
        style={{
          maxWidth,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '4px 14px',
          textAlign: 'center',
        }}
      >
        {activeCue.words && activeCue.words.length > 0 ? (
          activeCue.words.map(([word, wStart, wEnd], idx) => {
            const isActive = t >= wStart - 0.03 && t <= wEnd + 0.05;
            const isSpoken = t >= wStart - 0.03;
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  ...wordOutlineStyle,
                  color: isActive ? '#ffffff' : isSpoken ? theme.ink : 'rgba(226, 232, 240, 0.56)',
                  transform: isActive ? 'scale(1.04)' : 'scale(1)',
                }}
              >
                {word}
              </span>
            );
          })
        ) : (
          <span style={{ ...wordOutlineStyle, color: theme.ink }}>{activeCue.text}</span>
        )}
      </div>
    </div>
  );
};
