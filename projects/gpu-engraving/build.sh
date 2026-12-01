#!/bin/sh
# Build script for The Graphics Processor (Copperplate Engraving style)
set -e
cd "$(dirname "$0")"

LEMO_HOME="${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}"
if [ -d "C:/Users/USER/lemo-opuscar" ]; then
  LEMO_HOME="C:/Users/USER/lemo-opuscar"
fi

echo "==> 1. Exporting events"
node "$LEMO_HOME/core/render/events.mjs" .

echo "==> 2. Synthesizing Baroque chamber score"
ENG_WORK="$(pwd)" "$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/styles/engraving/demo/music/score.py"

echo "==> 3. Mixing foley and dialogue"
ENG_WORK="$(pwd)" "$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/styles/engraving/demo/mix.py"

echo "==> 4. Rendering frames"
node "$LEMO_HOME/core/render/video.mjs" . --fps 24 --workers 4 --out ./out/video.mp4

echo "==> 5. Muxing & ITU-R BS.1770-4 mastering"
sh "$LEMO_HOME/core/render/mux.sh" ./out/video.mp4 ./mix.wav ./gpu-engraving.mp4 24 2

echo "==> 6. Rendering stills & poster"
node "$LEMO_HOME/core/render/still.mjs" . 28.0 --out ./poster.jpg
node "$LEMO_HOME/core/render/still.mjs" . 2.0 5.0 16.0 28.0 34.0
"$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/core/render/sheet.py" ./stills/contact_sheet.jpg ./stills/t_2.0.jpg ./stills/t_5.0.jpg ./stills/t_16.0.jpg ./stills/t_28.0.jpg ./stills/t_34.0.jpg --cols 5

echo "==> Build complete: gpu-engraving.mp4"
