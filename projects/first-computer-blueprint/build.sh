#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "=== 1. Generating Audio & Master (-14.1 LUFS) ==="
python gen_voice.py
python mix.py

echo "=== 2. Rendering Frames ==="
node "C:/Users/USER/lemo-opuscar/core/render/video.mjs" "$DIR" --size 1080x1920 --fps 24 --workers 3

echo "=== 3. Muxing Video & Audio ==="
ffmpeg -y -i "$DIR/out/video.mp4" -i "$DIR/out/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest "$DIR/first-computer-blueprint-vertical.mp4"

echo "=== 4. Generating Deliverables ==="
python generate_deliverables.py

echo "=== Done! Deliverable saved to $DIR/first-computer-blueprint-vertical.mp4 ==="
