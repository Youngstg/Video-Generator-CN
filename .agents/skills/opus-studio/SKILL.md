---
name: opus-studio
description: >-
  Unified high-craft video studio combining Lemo-Opuscar's 99 visual styles,
  WebGL/Canvas2D/Three.js engines, procedural foley, sampled music, and -14 LUFS
  mastering with Remotion's live timeline preview and Sebentar, Paham.'s
  expressive Indonesian TTS (Gemini + Whisper word alignment), Hit Narrative
  Formula, and visual QA guardrails. Use when the user asks for a high-quality,
  bespoke, visually pleasing video (9:16 or 16:9) using the unified/combined
  studio engine rather than fast mass-production templates.
---

# Opus Studio (Unified Cinema-Grade Video Engine)

Built for **maximum visual and audio craft**—not mass production or token-saving shortcuts. Every film receives bespoke direction (`TREATMENT.md`), custom code-driven visuals, frame-synced sound design, and broadcast-standard mastering.

## Architecture Overview

| Layer | Engine Used | Source in Workspace |
|---|---|---|
| **1. Story & Direction** | `DIRECTOR.md` (3 candidate structures, benchmark, shot list, cue map, 4+ camera moves) + *Sebentar, Paham.* Hit Formula (3s paradox hook, physical metaphor, aha-moment, anti-AI-slop) | `C:\Users\USER\lemo-opuscar\DIRECTOR.md` & [sebentar-paham-video](file:///c:/Generate%20Video/.agents/skills/sebentar-paham-video/SKILL.md) |
| **2. Voice & Timing** | Indonesian/EN expressive single-take TTS via `voice.py` (`gemini` + `faster-whisper` `align-full`) OR Lemo-Opuscar `tts.py` (Kokoro) / `tts_zh.py` (`edge-tts`) | [voice.py](file:///c:/Generate%20Video/.agents/skills/sebentar-paham-video/scripts/voice.py) & `$LIB/core/tts/` |
| **3. Visual Engine A (Cinema / 3D / Painterly)** | Pure Lemo-Opuscar HTML5 Canvas2D / WebGL2 / Three.js r170 (`core/render/video.mjs`, `still.mjs`, `readcheck.mjs`) across 99 `STYLE.md`s or custom `MY-STYLES.md` | [lemo-opuscar skill](file:///c:/Generate%20Video/.agents/skills/lemo-opuscar/SKILL.md) & `$LIB/styles/` |
| **4. Visual Engine B (Remotion Hybrid)** | Remotion Studio (`localhost:3000` live scrubbing) + React/CSS Flexbox typography + `<SubtitleKaraoke>` + `<LemoCanvas>` deterministic Canvas2D (`lemoLib.ts`) | [remotion-hybrid-template](file:///c:/Generate%20Video/.agents/skills/opus-studio/assets/remotion-hybrid-template/package.json) |
| **5. Audio & Mastering** | Procedural foley (`sfx.py` via `events.json`), sampled/synthesized score (`sampler.py`/`pluck.py`), auto-ducking (`opus_audio.py`), two-pass **−14 LUFS** + true-peak ≤ −1 dBTP (`mux.sh`) | [opus_audio.py](file:///c:/Generate%20Video/.agents/skills/opus-studio/scripts/opus_audio.py) & [opus_mux.ps1](file:///c:/Generate%20Video/.agents/skills/opus-studio/scripts/opus_mux.ps1) |

## Which Visual Engine to Choose per Film

- **Use Engine A (Lemo-Opuscar `video.mjs`)** when the style relies heavily on painterly strokes (`watercolor`, `impasto`, `ukiyoe`, `ink-wash`), WebGL2 shaders (`crt`, `silent-film`), or Three.js 3D (`tilt-shift`, `brick-toy`, `glass-product`, `lidar`).
- **Use Engine B (Remotion Hybrid)** when the film benefits from live browser timeline scrubbing, complex responsive UI/typography/cards, or word-by-word `<SubtitleKaraoke>` layered seamlessly over `<LemoCanvas>` procedural artwork (`1080×1920` portrait or `1920×1080` landscape).

## 7-Step Unified Production Workflow

1. **Brief & Style Selection (1 message):**
   - Clarify topic, target aspect ratio (`1080x1920` for TikTok/Reels/Shorts or `1920x1080` for YouTube), language (default Indonesian), style slug from `$LIB/styles/README.md` (or saved style in `~/lemo-my-styles/`), and whether the user wants a storyboard approval stop.
   - Verify `$LIB` (`C:\Users\USER\lemo-opuscar`) is ready via:
     ```powershell
     powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh"
     ```
2. **Research & `TREATMENT.md` (Before reading demo code):**
   - For factual/IT topics, verify primary sources and log claims in `sources.md` / `FACTS.md`.
   - Write `TREATMENT.md` in `projects/<name>/` with: 3 candidate structures + chosen arc, benchmark (learn / don't learn), Shot List (with camera moves & framing), Beat Sheet, Cue Map, and Sound Design Table.
   - Only *after* `TREATMENT.md` is written, fetch the style's demo (`setup.sh demo <slug>`) to inspect rendering techniques.
3. **Narration & Word Alignment (If film has voice):**
   - For **Indonesian**: generate a single-take narration with `voice.py` (or import user's WAV) and align word timestamps using `faster-whisper` (`align-full`), exporting `words.json` / `cues.json`. Never burn 7 separate API calls for 1 episode.
   - For **English / Chinese**: use `$LIB/.venv/Scripts/python.exe` with `core/tts/tts.py` / `tts_zh.py` + `asr_check.py`.
4. **Look Proof & Storyboard:**
   - Render key style frames (`still.mjs` + `sheet.py` for Engine A, or `npx remotion still` / `remotion preview` for Engine B).
   - Check silhouette/object recognizability, zero AI slop (no fake pulsing LIVE dots or generic glowing orbs), and zero text overflow.
   - **Typography & Subtitle Rules:**
     - Always self-host and `FontFace`-load fonts (`public/fonts/Inter.ttf`, `JetBrainsMono.ttf`, or the style's OFL font via `delayRender`/`continueRender` or `window.READY`) so Chromium never falls back to system `Courier New`/`Arial`.
     - Avoid thin low-contrast colored monospace text on dark backgrounds; prefer clean high-contrast sans/display faces (`Inter`, etc.).
     - **Subtitles must be boxless by default** (`SubtitleKaraoke.tsx` uses stroke + layered drop shadow without a clunky rounded rectangle box obscuring the artwork), unless the chosen `STYLE.md` explicitly calls for broadcast lower-thirds or title cards.
5. **Render Picture:**
   - **Engine A:** Run from `$LIB`:
     `node core/render/events.mjs "<abs-project>"`
     `node core/render/readcheck.mjs "<abs-project>"`
     `node core/render/video.mjs "<abs-project>" --fps 24 --workers 3 --out "<abs-project>\out\video.mp4"`
   - **Engine B:** Copy `assets/remotion-hybrid-template` to `<project>\remotion`, link `node_modules` (`cmd /c mklink /J "<project>\remotion\node_modules" "c:\Generate Video\.agents\skills\sebentar-paham-video\assets\remotion-template\node_modules"`), preview with `npx remotion preview src/index.ts`, and render video-only (`OpusFilmPortrait` or `OpusFilmLandscape`) to `<project>\out\video.mp4`.
6. **Mix Audio & Broadcast Mastering (Both Engines):**
   - Generate 48 kHz stereo `out/mix.wav` combining compressed voice, auto-ducked score, and procedural foley:
     ```powershell
     $env:PYTHONUTF8 = "1"
     & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" ".agents/skills/opus-studio/scripts/opus_audio.py" --events "<project>\events.json" --voice "<project>\voice.wav" --out "<project>\out\mix.wav"
     ```
     *(Add `--score "<project>\score.py"` when using `core/audio/sampler.py` or `pluck.py`, or `--dur <sec>` if there is no `events.json`.)*
   - Master to **−14 LUFS / TP ≤ −1 dBTP** via Lemo-Opuscar's `mux.sh`:
     ```powershell
     powershell -ExecutionPolicy Bypass -File ".agents/skills/opus-studio/scripts/opus_mux.ps1" -Video "<project>\out\video.mp4" -Audio "<project>\out\mix.wav" -Out "<project>\<name>.mp4" -Fps 30 -Grain 0
     ```
     *(Use `-Grain 2` for painterly/film styles, `-Grain 0` for crisp vector/UI styles.)*
7. **Final QA & Delivery:**
   - Extract keyframes across every scene with `ffmpeg` or `still.mjs` + `sheet.py` and visually inspect every frame for zero text overflow, zero collision, and crisp framing.
   - Verify `ebur128` loudness and `blackdetect`, ensure `CREDITS` lists all third-party assets/fonts/samples, and deliver `<name>.mp4`, `poster.jpg`, `TREATMENT.md`, `CREDITS`, and `subtitles_<lang>.srt` (if subtitles are burned in).
