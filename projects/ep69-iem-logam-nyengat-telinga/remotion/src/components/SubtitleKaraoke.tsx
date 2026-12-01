import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionCue, EpisodeTheme } from '../types';

interface SubtitleKaraokeProps {
  cues: CaptionCue[];
  currentScene: number;
  theme: EpisodeTheme;
}

export const SubtitleKaraoke: React.FC<SubtitleKaraokeProps> = ({
  cues,
  currentScene,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeSec = frame / fps;

  // Find the cue currently active
  const activeCue = cues.find(
    (c) =>
      c.scene === currentScene &&
      currentTimeSec >= c.start - 0.04 &&
      currentTimeSec < c.end
  );

  if (!activeCue) {
    return null;
  }

  // Calculate entrance animation for this caption chunk
  const cueLocalFrame = Math.max(0, Math.round((currentTimeSec - activeCue.start) * fps));
  const platePop = spring({
    frame: cueLocalFrame,
    fps,
    config: { damping: 16, mass: 0.6 },
  });
  const translateY = interpolate(platePop, [0, 1], [15, 0]);
  const opacity = interpolate(platePop, [0, 0.5], [0, 1]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 1480,
        left: 0,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 100,
        transform: `translateY(${translateY}px)`,
        opacity,
      }}
    >
      {/* Clean solid rounded container plate */}
      <div
        style={{
          maxWidth: 960,
          backgroundColor: `${theme.bg}F2`,
          borderRadius: 30,
          padding: '20px 36px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.10)',
          border: `2px solid ${theme.ink}15`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 12px',
          textAlign: 'center',
        }}
      >
        {activeCue.words && activeCue.words.length > 0 ? (
          activeCue.words.map(([word, wStart, wEnd], idx) => {
            const isSpoken = currentTimeSec >= wStart - 0.03;

            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 54,
                  fontWeight: 800,
                  lineHeight: 1.25,
                  padding: '2px 4px',
                  backgroundColor: 'transparent',
                  color: isSpoken ? theme.ink : '#94A3B8',
                  transition: 'color 0.08s ease',
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })
        ) : (
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 54,
              fontWeight: 800,
              color: theme.ink,
              lineHeight: 1.25,
            }}
          >
            {activeCue.text}
          </span>
        )}
      </div>
    </div>
  );
};
