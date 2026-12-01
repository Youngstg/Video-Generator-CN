import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme, VisualSpec } from '../types';
import { SceneBackdrop } from './SceneBackdrop';
import { RouterSvg, CapacitorSvg, ChipSvg } from './Illustrations/ObjectLibrary';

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

  // Pop-in spring entrance for hero object (starts from 0 scale and pops in with bounce)
  const popEntrance = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 12, mass: 0.9, stiffness: 100 },
  });

  // Idle float
  const floatY = Math.sin(sceneFrame * 0.06) * 10;

  // Capacitor discharge animation (for scene 4 / capacitor mechanism)
  const discharge = interpolate(sceneFrame, [15, 90], [1, 0.05], {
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
        height: 1920,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Background spotlight / pattern */}
      <SceneBackdrop
        style={visual.backdrop || 'spot'}
        theme={theme}
        isDark={visual.mood === 'dark'}
      />

      {/* Hero Illustration Stage */}
      <div
        style={{
          position: 'absolute',
          top: 560,
          left: 0,
          width: 1080,
          height: 980,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${popEntrance}) translateY(${floatY}px)`,
          zIndex: 20,
        }}
      >
        {/* Choose hero object based on scene index or visual kind */}
        {sceneIndex === 0 && <RouterSvg theme={theme} width={620} />}
        {sceneIndex === 1 && <ChipSvg theme={theme} label="CPU & RAM Mungil" width={520} />}
        {sceneIndex === 2 && (
          <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
            <RouterSvg theme={theme} width={440} />
            <div
              style={{
                backgroundColor: theme.bg,
                padding: '24px 32px',
                borderRadius: 24,
                boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                border: `3px solid ${theme.accent}`,
              }}
            >
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 26, fontWeight: 700, color: theme.ink }}>
                Tabel NAT:
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 22, color: theme.ink, marginTop: 8 }}>
                192.168.1.5 : 8080<br/>
                192.168.1.9 : 443<br/>
                192.168.1.12 : 53
              </div>
            </div>
          </div>
        )}
        {sceneIndex === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ChipSvg theme={theme} label="RAM MEMBEKU (FULL)" width={500} />
            <div
              style={{
                marginTop: 24,
                backgroundColor: '#E66D45',
                color: '#FFF',
                fontFamily: "'Inter', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                padding: '12px 28px',
                borderRadius: 18,
              }}
            >
              Sesi Basi Menumpuk
            </div>
          </div>
        )}
        {sceneIndex === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <CapacitorSvg theme={theme} chargeLevel={discharge} width={480} />
            <div
              style={{
                marginTop: 20,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 32,
                fontWeight: 800,
                color: theme.accent,
                backgroundColor: `${theme.soft}66`,
                padding: '10px 24px',
                borderRadius: 16,
              }}
            >
              Kurva Kuras: {Math.round(discharge * 10)} Detik
            </div>
          </div>
        )}
        {sceneIndex === 5 && <ChipSvg theme={theme} label="RAM BERSIH KOSONG" width={520} />}
        {sceneIndex === 6 && <RouterSvg theme={theme} width={640} />}

        {/* Feature / Callout Chips below hero */}
        {visual.subject && (
          <div
            style={{
              marginTop: 40,
              backgroundColor: `${theme.accent}22`,
              border: `2px solid ${theme.accent}`,
              padding: '12px 28px',
              borderRadius: 20,
              fontFamily: "'Inter', sans-serif",
              fontSize: 28,
              fontWeight: 700,
              color: theme.ink,
              maxWidth: 800,
              textAlign: 'center',
            }}
          >
            {visual.subject}
          </div>
        )}
      </div>
    </div>
  );
};
