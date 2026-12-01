---
name: lemo-opuscar
description: >-
  Direct and produce a short film made entirely in code using the Lemo-Opuscar
  style library (99 styles across 15 categories, e.g. Impasto Oil Painting,
  Watercolor Brush, Ukiyo-e, Satellite Briefing, Exploded Teardown, Whiteboard,
  Swiss Motion Graphics). Use when the user asks for a video, short film, promo,
  explainer, or animation in a Lemo-Opuscar style, wants help choosing a style,
  wants to customize or create their own style (MY-STYLES), or asks which
  Lemo-Opuscar film styles exist. Not for plain editing, trimming, or converting
  existing video files, and not for the Sebentar, Paham. series (use
  sebentar-paham-video for that).
---

# Lemo-Opuscar (Antigravity + Windows Adaptation)

The styles, guides, and rendering tools live in the Lemo-Opuscar library (`$LIB`, default `~/lemo-opuscar`, e.g. `C:\Users\USER\lemo-opuscar`). This skill wraps setup, tool execution, and Antigravity conventions so the upstream Lemo-Opuscar workflow runs cleanly on Antigravity (including Windows PowerShell).

## 1. Setup & Library Sync

Run all `.sh` scripts from Windows PowerShell through this skill's wrapper (`scripts/lemo-sh.ps1`), which locates Git's `sh.exe`, exposes `/usr/bin` utilities and POSIX shims (`cksum`, `chmod`, `bash`), sets `PYTHONUTF8=1`, and defaults `LEMO_OPUSCAR_HOME` to `$env:USERPROFILE\lemo-opuscar`:

```powershell
powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh"
```

- It clones or updates `$LIB` and prints `packages: ...` and `LIB=<path>`.
- **Install dependencies by tier** (only when needed; `core` is required for rendering):
  - Core tier (Node packages, headless Chromium shell, Python `.venv`):
    ```powershell
    powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh" deps
    ```
  - Optional voice tier (Kokoro offline English TTS, `edge-tts`, `faster-whisper`) or music tier (`numba` for `pluck.py`):
    ```powershell
    powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh" deps voice
    powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh" deps music
    ```
- **Fetch a demo's source** (only *after* writing `TREATMENT.md`, unless using an Edit & Documentary style that needs `demo/tools/` before treatment):
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ".agents/skills/lemo-opuscar/scripts/setup.sh" demo <slug>
  ```

## 2. Antigravity & Windows Command Mapping

When following `$LIB/AGENTS.md`, `$LIB/DIRECTOR.md`, `$LIB/TECHNIQUE.md`, `$LIB/MY-STYLES.md`, and `$LIB/core/README.md`, apply these exact Antigravity + Windows equivalents:

| Upstream Guide Convention | Antigravity on Windows Equivalent |
|---|---|
| `AskUserQuestion` tool | Use Antigravity's `ask_question` tool (prefix recommended option with `(Recommended)`). When listing all 99 styles, write plain markdown text in chat instead of `ask_question`. |
| `sh .../setup.sh ...` | Run via `powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" ...` |
| `sh core/render/mux.sh ...` / `sh tools/fetch.sh ...` / `sh build.sh` | Run via `lemo-sh.ps1` with the script's path, e.g. `powershell -ExecutionPolicy Bypass -File ".agents/skills/lemo-opuscar/scripts/lemo-sh.ps1" "$env:USERPROFILE\lemo-opuscar\core\render\mux.sh" ...` |
| `.venv/bin/python ...` or `python3 ...` in PowerShell | **Never** call `python3` (hits Windows Store stub) or `.venv/bin/python` directly in PowerShell. Use `$env:PYTHONUTF8="1"; & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" ...` (with `Cwd` = `$LIB`). |
| `cd "$LIB" && node core/render/...` | Run `node core/render/... "<absolute-project-path>" ...` with `Cwd` set to `$LIB` (e.g. `C:\Users\USER\lemo-opuscar`). |
| Project folder (`films/<name>/` or `<name>/`) | Create projects in `projects/<name>/` (or `<name>/`) inside the active workspace (lowercase letters, digits, hyphens; avoid `#` and `?`). Always pass the **absolute path** to `core/render/*.mjs`. |
| Library assets inside `index.html` | Keep absolute URLs (`/core/lib.js`, `/node_modules/three/...`). `serve.mjs` mounts external project directories at `/@film/`. |
| Styles marked `✦` (`image-generation`) | Check `& "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" core/image/gen_image.py --check`. If Codex CLI is unavailable, note that Antigravity has `generate_image` or ask the user per `AGENTS.md` before generating. |

## 3. Workflow Entrypoint

1. Ensure `$LIB` is ready (`setup.sh`) and core `deps` are installed (start `deps` in the background if not already installed).
2. Use `view_file` to read `$LIB\AGENTS.md` (`C:\Users\USER\lemo-opuscar\AGENTS.md`) and follow its **Start** -> **Style and story** -> **Workflow** instructions:
   - Check `~/lemo-my-styles/README.md` first for user-saved styles.
   - If the user started the skill without specifying a topic/style, ask language + ways-in using `ask_question`.
   - Before writing `TREATMENT.md`, read `$LIB\DIRECTOR.md` and the chosen `$LIB\styles\<slug>\STYLE.md`.
   - Before building/rendering, read `$LIB\TECHNIQUE.md` and `$LIB\core\README.md`.
3. Deliver all files listed in `$LIB\DIRECTOR.md` §11 inside the project folder and report their paths clearly to the user.
