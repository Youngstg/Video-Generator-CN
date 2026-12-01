#!/bin/sh
# Build script for The Graphics Processor (Vertical Folio Edition - Gemini TTS)
set -e
cd "$(dirname "$0")"

LEMO_HOME="${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}"
if [ -d "C:/Users/USER/lemo-opuscar" ]; then
  LEMO_HOME="C:/Users/USER/lemo-opuscar"
fi

echo "==> 1. Generating Indonesian voice lines with Gemini 3.8 Flash TTS"
"$LEMO_HOME/.venv/bin/python" ./gen_gemini_voice.py

echo "==> 2. Exporting events"
node "$LEMO_HOME/core/render/events.mjs" .

echo "==> 3. Synthesizing Baroque chamber score"
ENG_WORK="$(pwd)" "$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/styles/engraving/demo/music/score.py"

echo "==> 4. Mixing foley and dialogue"
ENG_WORK="$(pwd)" "$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/styles/engraving/demo/mix.py"

echo "==> 5. Rendering vertical frames (1080x1920 @ 24fps)"
node "$LEMO_HOME/core/render/video.mjs" . --size 1080x1920 --fps 24 --workers 4 --out ./out/video.mp4

echo "==> 6. Muxing & ITU-R BS.1770-4 mastering"
sh "$LEMO_HOME/core/render/mux.sh" ./out/video.mp4 ./mix.wav ./gpu-engraving-vertical.mp4 24 2

echo "==> 7. Rendering stills & poster"
node "$LEMO_HOME/core/render/still.mjs" . 2.0 5.0 20.0 38.0 46.0 --size 1080x1920 --out ./stills
cp ./stills/t_38.0.jpg ./poster.jpg
"$LEMO_HOME/.venv/bin/python" "$LEMO_HOME/core/render/sheet.py" ./stills/contact_sheet.jpg ./stills/t_2.0.jpg ./stills/t_5.0.jpg ./stills/t_20.0.jpg ./stills/t_38.0.jpg ./stills/t_46.0.jpg --cols 5

echo "==> Vertical film build complete: gpu-engraving-vertical.mp4"
