import React from 'react';
import {
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from 'remotion';
import { RemotionVideoProps } from './types';
import { Header } from './components/Header';
import { SubtitleKaraoke } from './components/SubtitleKaraoke';
import { SceneRenderer } from './components/SceneRenderer';

export const MainVideo: React.FC<RemotionVideoProps> = ({
  series,
  episodeKey,
  timeline,
  cues,
  audioFile,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeSec = frame / fps;

  const episode = series[episodeKey];
  if (!episode) {
    return (
      <div style={{ color: 'red', fontSize: 40, padding: 40 }}>
        Episode "{episodeKey}" not found in series data.
      </div>
    );
  }

  // Find active scene based on timeline
  const activeSceneIndex = timeline.findIndex(
    (s) => currentTimeSec >= s.start && currentTimeSec < s.start + s.duration
  );
  const currentScene = activeSceneIndex >= 0 ? activeSceneIndex : 0;
  const currentTimeline = timeline[currentScene] || timeline[0];
  const sceneFrame = Math.max(0, Math.round((currentTimeSec - currentTimeline.start) * fps));

  const visual = episode.visuals[currentScene] || { kind: 'custom' };
  const isDarkMood = visual.mood === 'dark';

  // Dynamic theme based on mood
  const activeTheme = isDarkMood
    ? {
        ...episode.theme,
        bg: episode.theme.dark,
        ink: episode.theme.bg,
        soft: episode.theme.accent,
      }
    : episode.theme;

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        backgroundColor: activeTheme.bg,
        overflow: 'hidden',
        transition: 'background-color 0.4s ease',
      }}
    >
      {/* Optional Audio Track */}
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {/* Header (Top Branding and 2-Line Scene Header) */}
      <Header
        branding={episode.branding || 'SEBENTAR, PAHAM.'}
        headers={episode.headers[currentScene] || ['SEBENTAR,', 'PAHAM.']}
        sceneFrame={sceneFrame}
        theme={activeTheme}
        sceneIndex={currentScene}
      />

      {/* Main Illustration Scene Content */}
      <SceneRenderer
        sceneIndex={currentScene}
        visual={visual}
        sceneFrame={sceneFrame}
        theme={activeTheme}
      />

      {/* Global Synchronized Word-by-Word Karaoke Subtitles */}
      <SubtitleKaraoke
        cues={cues}
        currentScene={currentScene}
        theme={activeTheme}
      />
    </div>
  );
};
