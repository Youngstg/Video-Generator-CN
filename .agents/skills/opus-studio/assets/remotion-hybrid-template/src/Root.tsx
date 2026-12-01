import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { OpusProps } from './types';

const defaultProps: OpusProps = {
  title: 'OPUS STUDIO',
  subtitle: 'LEMO-OPUSCAR × REMOTION × SEBENTAR PAHAM',
  durationSec: 3,
  fps: 30,
  theme: {
    bg: '#0f172a',
    ink: '#f8fafc',
    accent: '#ef4444',
    muted: '#94a3b8',
  },
  cues: [
    {
      start: 0.2,
      end: 2.8,
      text: 'Gabungan tiga mesin video dalam satu studio.',
      words: [
        ['Gabungan', 0.2, 0.7],
        ['tiga', 0.7, 1.1],
        ['mesin', 1.1, 1.5],
        ['video', 1.5, 1.9],
        ['dalam', 1.9, 2.2],
        ['satu', 2.2, 2.5],
        ['studio.', 2.5, 2.8],
      ],
    },
  ],
  audioFile: null,
};

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="OpusFilmPortrait"
        component={MainVideo}
        durationInFrames={Math.round(defaultProps.durationSec * defaultProps.fps)}
        fps={defaultProps.fps}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />
      <Composition
        id="OpusFilmLandscape"
        component={MainVideo}
        durationInFrames={Math.round(defaultProps.durationSec * defaultProps.fps)}
        fps={defaultProps.fps}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
    </>
  );
};
