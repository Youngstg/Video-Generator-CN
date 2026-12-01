import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import { EpisodeTheme, VisualSpec } from '../types';
import { SceneBackdrop } from './SceneBackdrop';
import {
  UltraRealisticLaptopSvg,
  FanVsElectricFieldSvg,
  CurrentTrappedChassisSvg,
  ChargerEmiFilterMechanismSvg,
  Frequency50HzSkinFrictionSvg,
  GroundingAndSandalsSolutionSvg,
  VerifiedSafeLaptopSvg,
} from './Illustrations/ObjectLibrary';

interface SceneRendererProps {
  sceneIndex: number;
  visual: VisualSpec;
  sceneFrame: number;
  theme: EpisodeTheme;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  sceneIndex,
  visual,
  sceneFrame,
  theme,
}) => {
  const { fps } = useVideoConfig();

  const popEntrance = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 14, mass: 0.9, stiffness: 100 },
  });

  const floatY = Math.sin(sceneFrame * 0.05) * 8;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 1080,
        height: 1920,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <SceneBackdrop
        style={visual.backdrop || 'spot'}
        theme={theme}
        isDark={visual.mood === 'dark'}
      />

      <div
        style={{
          position: 'absolute',
          top: 540,
          left: 0,
          width: 1080,
          height: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${popEntrance}) translateY(${floatY}px)`,
          zIndex: 20,
        }}
      >
        {sceneIndex === 0 && <UltraRealisticLaptopSvg theme={theme} width={740} />}
        {sceneIndex === 1 && <FanVsElectricFieldSvg theme={theme} width={740} />}
        {sceneIndex === 2 && <CurrentTrappedChassisSvg theme={theme} width={740} />}
        {sceneIndex === 3 && <ChargerEmiFilterMechanismSvg theme={theme} width={740} />}
        {sceneIndex === 4 && <Frequency50HzSkinFrictionSvg theme={theme} width={740} />}
        {sceneIndex === 5 && <GroundingAndSandalsSolutionSvg theme={theme} width={740} />}
        {sceneIndex === 6 && <VerifiedSafeLaptopSvg theme={theme} width={740} />}

        {visual.subject && (
          <div
            style={{
              marginTop: 36,
              backgroundColor: `${theme.accent}18`,
              border: `2px solid ${theme.accent}`,
              padding: '14px 32px',
              borderRadius: 22,
              fontFamily: "'Inter', sans-serif",
              fontSize: 26,
              fontWeight: 800,
              color: theme.ink,
              maxWidth: 880,
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            }}
          >
            {visual.subject}
          </div>
        )}
      </div>
    </div>
  );
};
