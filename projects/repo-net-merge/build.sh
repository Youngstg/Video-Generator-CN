#!/usr/bin/env bash
set -e

# Rebuild voice cues and audio mix
python gen_cues.py
python mix.py

# Render 1080x1920 video frames
node "C:/Users/USER/lemo-opuscar/core/render/video.mjs" . --size 1080x1920 --fps 24 --workers 3

# Mux final video
ffmpeg -y -i out/video.mp4 -i out/mix.wav -c:v copy -c:a aac -b:a 320k -movflags +faststart repo-net-merge-vertical.mp4

# Render poster still
node "C:/Users/USER/lemo-opuscar/core/render/still.mjs" . 29.5 --size 1080x1920 --out out
mv out/t_29.5.jpg poster.jpg

echo "Film 1 build complete: repo-net-merge-vertical.mp4"
