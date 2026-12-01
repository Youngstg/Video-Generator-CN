#!/usr/bin/env bash
# Build script for Arduino Uno Rev3 Exploded Teardown
set -euo pipefail

cd "$(dirname "$0")"

echo "=== 1. Synthesize Voice Lines & Foley Score ==="
python gen_voice.py
python mix.py

echo "=== 2. Render 3D Video (1080x1920 @ 24fps) ==="
node "C:/Users/USER/lemo-opuscar/core/render/video.mjs" . --size 1080x1920 --fps 24 --workers 3

echo "=== 3. Mux Video and Mastered Audio ==="
ffmpeg -y -i "out/video.mp4" -i "out/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest "arduino-teardown-vertical.mp4"

echo "=== 4. Generate Deliverables & Stills ==="
python generate_deliverables.py

echo "=== Build Complete! ==="
