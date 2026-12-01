#!/usr/bin/env bash
set -euo pipefail

# 1. Synthesize narration voices and cue timings
python gen_voice.py

# 2. Synthesize foley, music score, and master to -14.0 LUFS
python mix.py

# 3. Render preview stills
node "C:/Users/USER/lemo-opuscar/core/render/still.mjs" . 5.0 16.0 28.0 38.0 48.0 56.0 --size 1080x1920 --out stills

# 4. Render 60-second video frames (1440 frames @ 24 fps)
node "C:/Users/USER/lemo-opuscar/core/render/video.mjs" . --size 1080x1920 --fps 24 --workers 3

# 5. Mux video and master audio
ffmpeg -y -i out/video.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 192k -shortest automatic-watch-vertical.mp4

# 6. Extract poster and copy to final output
ffmpeg -y -ss 00:00:28.000 -i automatic-watch-vertical.mp4 -vframes 1 -q:v 2 poster.jpg
cp automatic-watch-vertical.mp4 "C:/Generate Video/OUTPUT_VIDEO_FINAL/automatic-watch-vertical.mp4"
cp poster.jpg "C:/Generate Video/OUTPUT_VIDEO_FINAL/automatic-watch-vertical.jpg"

echo "Build complete: automatic-watch-vertical.mp4"
