#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LEMO_CORE="/c/Users/USER/lemo-opuscar/core"

echo "=== Building AnyPS5 (Dark Tech Keynote) ==="

# 1. Audio mix
python "$DIR/mix.py"

# 2. Render video
node "$LEMO_CORE/render/video.mjs" "$DIR" --size 1080x1920 --fps 24 --workers 3

# 3. Mux
ffmpeg -y -i "$DIR/out/video.mp4" -i "$DIR/out/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest "$DIR/anyps5-vertical.mp4"

# 4. Generate Stills & Poster
python "$DIR/generate_sheet.py"

echo "=== Done: $DIR/anyps5-vertical.mp4 ==="
