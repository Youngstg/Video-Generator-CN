#!/usr/bin/env bash
# Reproducible build script for NVIDIA RTX GPU Teardown
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
LIB="${LIB:-$(cd "$HERE/../../.." && pwd)}"

echo "==> Synthesizing score and mastering mix (-14 LUFS)..."
python mix.py

echo "==> Rendering 1080x1920 video at 24 fps..."
node "$LIB/core/render/video.mjs" "$HERE" --size 1080x1920 --fps 24 --workers 3

echo "==> Muxing final master MP4..."
ffmpeg -y -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" -c:v copy -c:a aac -b:a 320k -movflags +faststart "$HERE/gpu-teardown-vertical.mp4"

echo "==> Generating poster..."
node "$LIB/core/render/still.mjs" "$HERE" 8.0 --q "nosub=1" --out "$HERE" --prefix "poster_" --size 1080x1920
mv "$HERE/poster_8.0.jpg" "$HERE/poster.jpg"

echo "==> Generating contact sheet..."
node "$LIB/core/render/still.mjs" "$HERE" 2.0 8.0 18.0 26.0 36.0 46.0 --out "$HERE/stills" --size 1080x1920
python "$LIB/core/render/sheet.py" "$HERE/stills/contact_sheet.jpg" \
  "$HERE/stills/t_2.0.jpg" "$HERE/stills/t_8.0.jpg" "$HERE/stills/t_18.0.jpg" \
  "$HERE/stills/t_26.0.jpg" "$HERE/stills/t_36.0.jpg" "$HERE/stills/t_46.0.jpg" \
  --cols 3 --w 360

echo "==> Build complete! Output: $HERE/gpu-teardown-vertical.mp4"
