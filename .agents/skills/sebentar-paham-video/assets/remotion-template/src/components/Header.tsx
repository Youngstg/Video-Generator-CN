import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../types';

interface HeaderProps {
  branding?: string;
  headers: [string, string];
  sceneFrame: number;
  theme: EpisodeTheme;
  sceneIndex?: number;
}

export const Header: React.FC<HeaderProps> = ({
  branding = 'SEBENTAR, PAHAM.',
  headers,
  sceneFrame,
  theme,
  sceneIndex = 0,
}) => {
  const { fps } = useVideoConfig();

  // Spring entrance pop-in for header (starts from empty/offset and springs into place)
  const entrance = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 14, mass: 0.8 },
  });
  const shiftY = interpolate(entrance, [0, 1], [-25, 0]);
  const opacity = interpolate(entrance, [0, 0.4], [0, 1]);

  // Highlighter swipe behind line 2 (starts after ~0.3s = 9 frames)
  const swipeProgress = interpolate(sceneFrame, [9, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 1080,
        pointerEvents: 'none',
        zIndex: 50,
        transform: `translateY(${shiftY}px)`,
        opacity,
      }}
    >
      {/* Branding top-left */}
      <div
        style={{
          position: 'absolute',
          left: 78,
          top: 136,
          fontFamily: "'Inter', sans-serif",
          fontSize: 31,
          fontWeight: 700,
          color: theme.ink,
          letterSpacing: '0.04em',
        }}
      >
        {branding}
      </div>

      {/* Main 2-Line Header (Centered) */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 800,
          color: theme.ink,
          textAlign: 'center',
          padding: '0 50px',
        }}
      >
        {/* Line 1 */}
        <div
          style={{
            fontSize: 74,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
          }}
        >
          {headers[0]}
        </div>

        {/* Line 2 with animated highlighter swipe */}
        <div
          style={{
            position: 'relative',
            fontSize: 74,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            marginTop: 8,
            display: 'inline-block',
          }}
        >
          {/* Highlighter background pill */}
          <div
            style={{
              position: 'absolute',
              bottom: 4,
              left: -12,
              height: '52%',
              width: `calc(${swipeProgress * 100}% + 24px)`,
              backgroundColor: theme.soft,
              borderRadius: 12,
              zIndex: -1,
              opacity: 0.9,
            }}
          />
          {headers[1]}
        </div>
      </div>
    </div>
  );
};
