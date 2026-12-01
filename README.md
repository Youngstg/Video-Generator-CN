# Video Generator Studio — Code-Driven Film & Motion Graphics Workspace

Repositori produksi video berbasis kode (*code-to-video*) untuk **Antigravity / Codex / Claude** (mendukung Windows PowerShell & Unix). Menggabungkan **99 gaya visual Lemo-Opuscar** (HTML5 Canvas2D, WebGL2, Three.js), timeline **Remotion (React/TypeScript)**, narasi Bahasa Indonesia ekspresif **Gemini TTS** (`faster-whisper` / `ffmpeg atempo`), *procedural foley & score*, serta mastering audio standar distribusi **−14 LUFS**.

---

## Arsitektur & Skill di `.agents/skills/`

| Skill | Peran Utama | Komponen Inti di Repo |
|---|---|---|
| **Lemo-Opuscar** | Engine film berbasis kode dengan 99 `STYLE.md` (Swiss Motion Graphics, Glass Product Render, Exploded Teardown, Blueprint, Engraving, Keynote, dll.) | [SKILL.md](.agents/skills/lemo-opuscar/SKILL.md), `scripts/setup.sh`, `scripts/lemo-sh.ps1`, `scripts/shims/` |
| **Opus Studio** | Studio terpadu yang menggabungkan visual Lemo-Opuscar, preview timeline **Remotion Hybrid**, *procedural foley*, dan mastering **−14 LUFS** | [SKILL.md](.agents/skills/opus-studio/SKILL.md), `assets/remotion-hybrid-template/`, `scripts/opus_audio.py`, `scripts/opus_mux.ps1` |
| **Sebentar, Paham.** | Engine video edukasi vertikal IT berbahasa Indonesia (Python Pillow engine + template **Remotion**, linter anti-overflow, TTS hemat kuota) | [SKILL.md](.agents/skills/sebentar-paham-video/SKILL.md), `assets/remotion-template/`, `assets/template/`, `scripts/studio.py`, `scripts/voice.py` |
| **TikTok Research** | Riset konten *outlier* dan formula *hook* dari akun target via Apify | [SKILL.md](.agents/skills/tiktok-research/SKILL.md), `scripts/fetch_tiktok.py`, `scripts/analyze_posts.py`, `.claude/context/tiktok-accounts.md` |
| **Local Video Analyzer** | Ekstraksi frame (`ffmpeg`) & transkripsi lokal (`faster-whisper`) untuk analisis *hook* secara offline tanpa Gemini API | [SKILL.md](.agents/skills/local-video-analyzer/SKILL.md), `scripts/analyze_videos.py` |

---

## Prasyarat & Setup di Mesin Baru

### 1. Prasyarat Sistem
- **Node.js 20+** & **npm**
- **Python 3.11+**
- **FFmpeg / FFprobe 7+**
- **Environment variables** (simpan di `.env` atau shell; `.env` sudah di-ignore di `.gitignore`):
  - `GEMINI_API_KEY` (untuk sintesis suara Gemini TTS & analisis riset)
  - `APIFY_TOKEN` (opsional, untuk skill `tiktok-research`)

### 2. Instalasi Lemo-Opuscar Library (`$LIB`)
Repo ini menyimpan wrapper `.agents/skills/lemo-opuscar/`; library inti (`lemomo-ai/lemo-opuscar` beserta `core/render/`, `styles/`, `node_modules/`, dan `.venv/`) diunduh & disiapkan ke `~/lemo-opuscar` melalui skrip setup:

**Windows (PowerShell):**
```powershell
powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh"
powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh" deps
```

*(Opsional: tambahkan `voice` atau `music` di akhir perintah `deps` bila membutuhkan Kokoro TTS offline atau `numba` untuk `pluck.py`.)*

### 3. Instalasi Template Remotion & Python Engine
Untuk menggunakan template Remotion atau engine *Sebentar, Paham.* secara lokal (`node_modules/` dikecualikan dari Git):

```bash
# Remotion Template (Sebentar, Paham.)
(cd .agents/skills/sebentar-paham-video/assets/remotion-template && npm install)

# Remotion Hybrid Template (Opus Studio)
(cd .agents/skills/opus-studio/assets/remotion-hybrid-template && npm install)

# Python dependencies untuk Sebentar, Paham.
python -m pip install -r .agents/skills/sebentar-paham-video/scripts/requirements.txt
python .agents/skills/sebentar-paham-video/scripts/studio.py doctor
```

---

## Daftar Proyek Video (`projects/`)

Repo ini menyimpan kode sumber lengkap tiap film (`film.js` / `engine.js`, `index.html`, `ease.js`, `gen_gemini_voice.py` / `gen_voice.py`, `process_voice.py`, `mix.py`, `FACTS.md`, `TREATMENT.md`, dan `subtitles_id.srt`):

- **Swiss Motion Graphics:**
  - `zed-editor-swiss` — Zed Editor (Rust & GPU acceleration vs VS Code)
  - `ghostty-terminal-swiss` — Ghostty Terminal (Zig & tipografi terminal)
  - `discord-rust-swiss` — Migrasi Discord ke Rust dari Electron
  - `hermes-agent-swiss` — Hermes Agent (Nous Research: self-improving skills, Markdown + SQLite FTS5, gateway lintas platform, model-agnostic)
  - `artcraft-swiss` — Swiss Motion showcase
- **Glass Product Render (3D Three.js):**
  - `bitchord-glass-product` — BitChord Audio Engine
  - `vision-pro-glass-product` — Apple Vision Pro (kaca laminasi 3D kurva, Dual Knit Band, exploded view, optik pancake, audio spasial)
- **Teardown, Blueprint, Engraving & Lainnya:**
  - `arduino-teardown`, `esp32-teardown`, `gpu-teardown`
  - `first-camera-blueprint`, `first-computer-blueprint`
  - `cpu-engraving-vertical`, `gpu-engraving`, `gpu-engraving-vertical`
  - `automatic-watch-mechanism`, `harddisk-color-coded`, `dongle-connection`
  - `9router-keynote`, `app-flow-assembly-line`, `network-net-merge`, `repo-anyps5`, `repo-net-merge`

---

## Cara Render Ulang Proyek

Contoh untuk proyek Lemo-Opuscar (misal `hermes-agent-swiss` atau `vision-pro-glass-product`):

1. **Generate & proses narasi suara** (membutuhkan `GEMINI_API_KEY`):
   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" "projects/hermes-agent-swiss/gen_gemini_voice.py"
   & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" "projects/hermes-agent-swiss/process_voice.py"
   & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" "projects/hermes-agent-swiss/mix.py"
   ```
2. **Render still preview & video penuh (24 fps, 1080×1920):**
   ```powershell
   node "$env:USERPROFILE\lemo-opuscar\core\render\still.mjs" "$PWD\projects\hermes-agent-swiss" 6.0 24.0 53.0 --size 1080x1920
   node "$env:USERPROFILE\lemo-opuscar\core\render\video.mjs" "$PWD\projects\hermes-agent-swiss" --size 1080x1920 --fps 24 --workers 3
   ```
3. **Mux audio + video ke MP4 final:**
   ```powershell
   ffmpeg -y -i "projects/hermes-agent-swiss/out/video.mp4" -i "projects/hermes-agent-swiss/out/mix.wav" -c:v copy -c:a aac -b:a 320k -shortest "projects/hermes-agent-swiss/out/final.mp4"
   ```

---

## Kebijakan `.gitignore` & Keamanan
- File sensitif (`.env`, `.env.*`, `tiktok_tokens.json`, `*token*.json`) selalu di-ignore; API key hanya dibaca dari *environment variable* saat runtime.
- File media hasil render dan dependensi berat (`*.mp4`, `*.wav`, `OUTPUT_VIDEO_FINAL/`, `out/`, `voices/`, `stills/`, `node_modules/`, `__pycache__/`, `temp/`) dikecualikan agar repositori tetap ringkas dan cepat di-clone.
