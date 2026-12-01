import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EpisodeTheme } from '../types';

interface SceneBackdropProps {
  style?: 'spot' | 'rings' | 'blobs' | 'grid' | 'sparkle' | 'none';
  theme: EpisodeTheme;
  isDark?: boolean;
}

export const SceneBackdrop: React.FC<SceneBackdropProps> = ({
  style = 'spot',
  theme,
  isDark = false,
}) => {
  const frame = useCurrentFrame();

  // Gentle float / pulse
  const floatY = Math.sin(frame * 0.05) * 8;
  const pulseScale = 1 + Math.sin(frame * 0.04) * 0.02;

  if (style === 'none') {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 480,
        left: 0,
        width: 1080,
        height: 1050,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 5,
      }}
    >
      {style === 'grid' && (
        <div
          style={{
            position: 'absolute',
            width: 860,
            height: 800,
            backgroundImage: `radial-gradient(${theme.accent}33 3px, transparent 3px)`,
            backgroundSize: '120px 120px',
            opacity: 0.7,
            borderRadius: 40,
          }}
        />
      )}

      {(style === 'spot' || style === 'rings' || style === 'blobs') && (
        <div
          style={{
            width: 760,
            height: 560,
            borderRadius: 60,
            backgroundColor: `${theme.soft}40`,
            filter: 'blur(35px)',
            transform: `translateY(${floatY}px) scale(${pulseScale})`,
          }}
        />
      )}

      {style === 'rings' && (
        <div
          style={{
            position: 'absolute',
            width: 620,
            height: 620,
            borderRadius: '50%',
            border: `3px solid ${theme.soft}55`,
            transform: `scale(${pulseScale})`,
          }}
        />
      )}
    </div>
  );
};
