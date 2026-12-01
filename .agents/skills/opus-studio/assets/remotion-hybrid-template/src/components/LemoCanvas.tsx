import React, { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type LemoDrawFn = (
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  dur: number
) => void;

interface LemoCanvasProps {
  draw: LemoDrawFn;
  style?: React.CSSProperties;
}

/**
 * Deterministic HTML5 Canvas layer synced to Remotion's frame clock.
 * Enables Lemo-Opuscar painterly/procedural Canvas2D routines inside Remotion Studio.
 */
export const LemoCanvas: React.FC<LemoCanvasProps> = ({ draw, style }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const t = frame / fps;
  const dur = durationInFrames / fps;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    draw(ctx, t, width, height, dur);
    ctx.restore();
  }, [draw, t, width, height, dur]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        ...style,
      }}
    />
  );
};
