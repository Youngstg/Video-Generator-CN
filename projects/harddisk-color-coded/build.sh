#!/usr/bin/env bash
set -euo pipefail

# 1. Synthesize narration voices and cue timings
python gen_voice.py

# 2. Synthesize foley, music score, and master to -14.0 LUFS
python mix.py

# 3. Render preview stills
node "C:/Users/USER/lemo-opuscar/core/render/still.mjs" . 5.0 18.0 30.0 42.0 50.0 57.0 --size 1080x1920 --out stills

# 4. Render 60-second video frames
node "C:/Users/USER/lemo-opuscar/core/render/video.mjs" . --size 1080x1920 --fps 24 --workers 3

# 5. Mux video and master audio
ffmpeg -y -i out/video.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 192k -shortest harddisk-color-coded-vertical.mp4

# 6. Extract poster and copy to final output
ffmpeg -y -ss 00:00:18.000 -i harddisk-color-coded-vertical.mp4 -vframes 1 -q:v 2 poster.jpg
cp harddisk-color-coded-vertical.mp4 "C:/Generate Video/OUTPUT_VIDEO_FINAL/harddisk-color-coded-vertical.mp4"

echo "Build complete: harddisk-color-coded-vertical.mp4"
