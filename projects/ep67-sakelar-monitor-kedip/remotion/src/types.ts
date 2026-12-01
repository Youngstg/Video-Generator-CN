export interface CaptionCue {
  text: string;
  start: number; // in seconds
  end: number;   // in seconds
  scene: number;
  words: [string, number, number][]; // [word, startSec, endSec]
}

export interface TimelineScene {
  i: number;
  start: number;
  duration: number;
  lead: number;
  audio_duration: number;
  text: string;
}

export interface VisualSpec {
  kind: string;
  subject?: string;
  features?: string[];
  action?: string;
  purpose?: string;
  backdrop?: 'spot' | 'rings' | 'blobs' | 'grid' | 'sparkle' | 'none';
  mood?: 'light' | 'dark';
  objects?: any[];
  links?: any[];
  annotations?: any[];
  transition?: 'dissolve' | 'push' | 'zoom';
}

export interface EpisodeTheme {
  bg: string;
  ink: string;
  accent: string;
  soft: string;
  dark: string;
}

export interface EpisodeData {
  number?: number;
  filename?: string;
  title: string;
  branding?: string;
  theme: EpisodeTheme;
  scripts: string[];
  headers: [string, string][];
  visuals: VisualSpec[];
  minimums: number[];
  sources?: [string, string][];
  notes?: string;
}

export interface RemotionVideoProps {
  series: Record<string, EpisodeData>;
  episodeKey: string;
  timeline: TimelineScene[];
  cues: CaptionCue[];
  audioFile?: string;
}
