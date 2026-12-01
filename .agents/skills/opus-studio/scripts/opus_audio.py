"""Unified audio engine for Opus Studio (48 kHz stereo).

Combines:
- Optional narration stem (voice.wav), compressed and used to auto-duck music
- Optional custom score module (--score score.py with render_score(dur, sr))
- Procedural foley events from events.json via Lemo-Opuscar core/audio/sfx.py
- Peak safety limiting ready for Lemo-Opuscar mux.sh (-14 LUFS mastering)
"""
import argparse
import importlib.util
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import soxr

LIB = os.environ.get("LEMO_OPUSCAR_HOME") or os.path.join(os.path.expanduser("~"), "lemo-opuscar")
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio import sfx  # noqa: E402

SR = sfx.SR  # 48000 Hz


def load_mono_48k(path: str) -> np.ndarray:
    data, file_sr = sf.read(path, dtype="float32", always_2d=True)
    mono = data.mean(axis=1)
    if file_sr != SR:
        mono = soxr.resample(mono, file_sr, SR).astype(np.float32)
    return mono


def build_sfx(kind: str, ev: dict) -> np.ndarray | None:
    gain_v = float(ev.get("v", 1.0))
    dur = float(ev.get("dur", 0.35))
    pitch = float(ev.get("pitch", 1.0))
    dispatch = {
        "click": lambda: sfx.click(pitch=pitch, v=gain_v),
        "clack": lambda: sfx.clack(pitch=pitch, v=gain_v),
        "crash": lambda: sfx.crash(v=gain_v),
        "whoosh": lambda: sfx.whoosh(d=dur, v=gain_v),
        "creak": lambda: sfx.creak(v=gain_v),
        "thump": lambda: sfx.thump(v=gain_v, f=float(ev.get("freq", 70))),
        "step": lambda: sfx.step(v=gain_v),
        "ding": lambda: sfx.ding(v=gain_v),
        "pop": lambda: sfx.pop(v=gain_v),
        "quindar": lambda: sfx.quindar(v=gain_v, f=float(ev.get("freq", 2525))),
        "rumble": lambda: sfx.rumble(d=float(ev.get("dur", 1.5)), v=gain_v),
        "ignite": lambda: sfx.ignite(v=gain_v),
        "roar": lambda: sfx.roar(d=float(ev.get("dur", 1.5)), v=gain_v),
        "heartbeat": lambda: sfx.heartbeat(v=gain_v),
    }
    fn = dispatch.get(kind)
    return fn() if fn else None


def compute_duck_envelope(voice: np.ndarray, n_samples: int, duck_db: float = -10.0) -> np.ndarray:
    """Smooth gain envelope that ducks music under active narration."""
    from scipy.ndimage import uniform_filter1d

    v = np.zeros(n_samples, dtype=np.float32)
    take = min(len(voice), n_samples)
    v[:take] = np.abs(voice[:take])
    # ~180 ms RMS-like smooth follower
    win = max(1, int(0.18 * SR))
    env = uniform_filter1d(v, size=win)
    # Threshold speech presence (-36 dB approx 0.015)
    speech_mask = np.clip((env - 0.012) / 0.03, 0.0, 1.0)
    speech_mask = uniform_filter1d(speech_mask, size=int(0.25 * SR))
    target_gain = 10.0 ** (duck_db / 20.0)
    return 1.0 - (1.0 - target_gain) * speech_mask


def main() -> None:
    p = argparse.ArgumentParser(description="Opus Studio unified audio mixer")
    p.add_argument("--events", help="Path to events.json from core/render/events.mjs")
    p.add_argument("--dur", type=float, help="Duration in seconds (overrides events.json)")
    p.add_argument("--voice", help="Path to single-take narration WAV/audio")
    p.add_argument("--score", help="Path to Python score script with render_score(dur, sr)")
    p.add_argument("--ambient", choices=["warm", "none"], default="warm", help="Fallback room tone if no score")
    p.add_argument("--duck-db", type=float, default=-10.0, help="Music ducking depth under voice (dB)")
    p.add_argument("--out", required=True, help="Output stereo 48kHz WAV path")
    args = p.parse_args()

    events = []
    dur = args.dur
    if args.events and os.path.isfile(args.events):
        with open(args.events, "r", encoding="utf-8") as f:
            ev_data = json.load(f)
        events = ev_data.get("ev", [])
        if dur is None:
            dur = float(ev_data["dur"])

    voice = None
    if args.voice and os.path.isfile(args.voice):
        voice = load_mono_48k(args.voice)
        if dur is None:
            dur = len(voice) / SR

    if dur is None or dur <= 0:
        raise SystemExit("Must provide --dur, --events with dur, or --voice")

    n_samples = int(round(dur * SR))
    music_buf = np.zeros((n_samples, 2), dtype=np.float32)
    foley_buf = np.zeros((n_samples, 2), dtype=np.float32)
    voice_buf = np.zeros((n_samples, 2), dtype=np.float32)

    # 1. Score or subtle ambient bed
    if args.score and os.path.isfile(args.score):
        spec = importlib.util.spec_from_file_location("opus_score", args.score)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        scored = np.asarray(mod.render_score(dur, SR), dtype=np.float32)
        if scored.ndim == 1:
            scored = np.column_stack([scored, scored])
        take = min(len(scored), n_samples)
        music_buf[:take] += scored[:take, :2]
    elif args.ambient == "warm":
        bed = sfx.lp(sfx.brown(dur), 320) * 0.035
        sfx.add(music_buf, bed, 0.0, gain=1.0, pan=0.0)

    # 2. Procedural foley from events.json
    for ev in events:
        t = float(ev.get("t", 0.0))
        kind = str(ev.get("type", ""))
        sound = build_sfx(kind, ev)
        if sound is not None:
            sfx.add(foley_buf, sound, t, gain=float(ev.get("gain", 0.75)), pan=float(ev.get("pan", 0.0)))

    # 3. Narration stem + auto-ducking
    if voice is not None:
        v_comp = sfx.norm(sfx.compress(voice, thr=0.22, ratio=3.5), p=0.78)
        sfx.add(voice_buf, v_comp, 0.0, gain=1.0, pan=0.0)
        duck = compute_duck_envelope(v_comp, n_samples, duck_db=args.duck_db)
        music_buf *= duck[:, None]

    mix = voice_buf + foley_buf + music_buf
    for ch in (0, 1):
        mix[:, ch] = sfx.limit(mix[:, ch], ceil=0.9)

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), mix, SR, subtype="PCM_16")
    print(f"opus_audio: wrote {out_path} ({dur:.2f}s, events={len(events)}, voice={'yes' if voice is not None else 'no'})")


if __name__ == "__main__":
    main()
