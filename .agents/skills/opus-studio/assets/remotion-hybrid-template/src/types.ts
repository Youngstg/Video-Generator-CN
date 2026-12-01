export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface CaptionCue {
  id?: string;
  start: number;
  end: number;
  text: string;
  words?: Array<[string, number, number]>;
}

export interface OpusTheme {
  bg: string;
  ink: string;
  accent: string;
  muted: string;
}

export interface OpusProps {
  title: string;
  subtitle: string;
  durationSec: number;
  fps: number;
  theme: OpusTheme;
  cues: CaptionCue[];
  audioFile?: string | null;
}
