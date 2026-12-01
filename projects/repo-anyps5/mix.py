"""mix.py — Foley, procedural score, voice ducking, and EBU R128 mastering for "repo-anyps5"
Authentic Dark Tech Keynote (45.0s)
"""
import os
import sys
import json
import numpy as np
import soundfile as sf
import subprocess
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d

D = os.path.dirname(os.path.abspath(__file__))
ROOT = r"C:\Users\USER\lemo-opuscar"
sys.path.insert(0, ROOT)

from core.audio.sfx import (
    SR, t_, env_exp, bp, lp, hp, noise, norm, brown, add, compress, limit
)

# 45.0 seconds total duration
DUR = 45.0
N = int(DUR * SR)
fol = np.zeros((N, 2), dtype=np.float32)
amb = np.zeros((N, 2), dtype=np.float32)
mus = np.zeros((N, 2), dtype=np.float32)
vox = np.zeros((N, 2), dtype=np.float32)

rng = np.random.default_rng(2026)
hz = lambda m: 440.0 * (2.0 ** ((m - 69.0) / 12.0))

# ─────────── Timbres & Synthesizers ───────────
def sine(f, d, tau, ph=0):
    return np.sin(2 * np.pi * f * t_(d) + ph) * env_exp(d, tau)

def caret_tick(v=1.0):
    d = 0.03
    return norm(bp(noise(d), 1800, 3500) * env_exp(d, 0.0025) + sine(2200, d, 0.004) * 0.6) * v

def key(v=1.0, heavy=False):
    d = 0.065
    p = 1.0 + rng.uniform(-0.06, 0.06)
    x = bp(noise(d), 1600 * p, 4800 * p) * env_exp(d, 0.004) + sine(200 * p, d, 0.012) * (0.8 if heavy else 0.4)
    if heavy:
        x = x + lp(noise(d), 450) * env_exp(d, 0.02) * 0.5
    return norm(x) * v

def glass(f, v=1.0, d=0.45, bright=1.0):
    x = sine(f, d, d * 0.35) + sine(2 * f, d, d * 0.18) * 0.35 * bright + sine(2.76 * f, d, d * 0.1) * 0.22 * bright + hp(noise(d), 5000) * env_exp(d, 0.002) * 0.3
    return norm(x) * v

def felt(v=1.0, f=280):
    d = 0.08
    x = sine(f, d, 0.018) + lp(noise(d), 1200) * env_exp(d, 0.006) * 0.6 + sine(f * 2.01, d, 0.01) * 0.25
    return norm(x) * v

def whoosh(d=0.3, lo=500, hi=4000, v=1.0, up=True):
    n = noise(d)
    out = np.zeros_like(n)
    L = len(n)
    step = 480
    for i in range(0, L, step):
        u = i / L
        u = u if up else 1 - u
        f = lo * (hi / lo) ** u
        w = min(step, L - i)
        seg = bp(n[max(0, i - 1500):i + w], f * 0.75, min(f * 1.3, SR / 2 - 100))[-w:]
        out[i:i + w] = seg
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5) * v

# ─────────── 1. Load Voices & Place into Vox Bus ───────────
cues_file = os.path.join(D, "cues.json")
with open(cues_file, "r", encoding="utf-8") as f:
    cues_data = json.load(f)["cues"]

for c in cues_data:
    wav_path = os.path.join(D, "voices", f"{c['id']}.wav")
    if os.path.exists(wav_path):
        data, sr = sf.read(wav_path)
        if data.ndim == 2:
            data = data[:, 0]
        i0 = int(c["t0"] * SR)
        i1 = min(N, i0 + len(data))
        L = i1 - i0
        vox[i0:i1, 0] += data[:L]
        vox[i0:i1, 1] += data[:L]

# ─────────── 2. Ambient Score & Atmosphere ───────────
t_all = np.arange(N) / SR

# Sub-bass drone: D1 (36.7 Hz) + D2 (73.4 Hz)
sub = np.sin(2 * np.pi * 36.7 * t_all) * 0.22 + np.sin(2 * np.pi * 73.4 * t_all) * 0.15
# Tension filter during chaos storm (6.8s to 14.5s)
storm_mask = np.clip((t_all - 6.8) / 2.0, 0, 1) * np.clip((14.5 - t_all) / 1.0, 0, 1)
sub += np.sin(2 * np.pi * 146.8 * t_all) * 0.08 * storm_mask

# High-frequency analog shimmer
shimmer = lp(noise(DUR), 2400) * 0.03
amb[:, 0] = sub + shimmer
amb[:, 1] = sub + np.roll(shimmer, 240)

# Minimalist Pulse / Clock at 100 BPM (beat interval = 0.60s)
bpm = 100.0
beat_dur = 60.0 / bpm
for b in range(int(DUR / beat_dur)):
    t_beat = b * beat_dur
    if 14.2 <= t_beat <= 15.8:
        continue # Digital freeze silence
    # Soft pulse
    add(mus, felt(0.18, 140 if b % 4 == 0 else 220), t_beat, pan=0.0)
    # Subtle tick
    add(mus, caret_tick(0.08), t_beat + beat_dur * 0.5, pan=0.1)

# Major chord bloom on the Snap and Shipped states
d_major_chords = [24.2, 32.0, 39.0]
for chord_t in d_major_chords:
    if chord_t < DUR - 2.0:
        add(mus, glass(hz(62), 0.35, d=2.5, bright=0.8), chord_t, pan=-0.2) # D4
        add(mus, glass(hz(66), 0.30, d=2.5, bright=0.7), chord_t + 0.05, pan=0.2) # F#4
        add(mus, glass(hz(69), 0.30, d=2.8, bright=0.9), chord_t + 0.10, pan=0.0) # A4

# ─────────── 3. Procedural Foley & UI Sound Effects ───────────

# Typing CLI prompt (Scene 1: 0.5s to 3.2s)
cmd_text = "anyps5 --relink game.elf --target windows --spirv"
t_type = 0.5
for ch in cmd_text:
    add(fol, key(0.24, heavy=(ch in ' -')), t_type, pan=rng.uniform(-0.15, 0.15))
    t_type += rng.uniform(0.045, 0.075)

# Camera Pull-back whoosh at 6.2s
add(fol, whoosh(0.65, 400, 3200, 0.35, up=False), 6.2, pan=-0.1)

# Tension warning glitches during dependency storm (8.5s, 11.2s, 13.5s)
add(fol, bp(noise(0.2), 3200, 6400) * 0.18, 8.5, pan=0.3)
add(fol, bp(noise(0.25), 2800, 5800) * 0.22, 11.2, pan=-0.3)
add(fol, bp(noise(0.3), 3500, 7200) * 0.25, 13.5, pan=0.2)

# Digital Freeze silence at 14.5s
# Vector scanline sweep shimmer at 15.5s
add(fol, glass(hz(86), 0.35, d=1.5, bright=1.4), 15.8, pan=0.25)

# THE SNAP at 24.2s (Sub impact slam + glass ring + whoosh!)
add(fol, felt(0.85, 65), 24.2, pan=0.0)
add(fol, key(0.6, heavy=True), 24.2, pan=0.0)
add(fol, glass(hz(74), 0.65, d=3.2, bright=1.2), 24.22, pan=0.0) # D5 ring
add(fol, whoosh(0.85, 200, 4800, 0.45, up=True), 24.2, pan=0.0)

# Scrambled rolling digits ticker (Scene 5: 32.0s to 34.5s)
for i in range(16):
    add(fol, caret_tick(0.22), 32.0 + i * 0.09, pan=rng.uniform(-0.1, 0.1))
# Lone Giant Stat Lock impact at 34.2s!
add(fol, felt(0.75, 80), 34.2, pan=0.0)
add(fol, glass(hz(74), 0.6, d=2.5, bright=1.0), 34.22, pan=0.0)

# Outro resolution shimmer at 39.0s
add(fol, whoosh(0.7, 300, 2400, 0.28, up=False), 39.0, pan=0.0)
add(fol, glass(hz(62), 0.35, d=3.0), 39.2, pan=-0.1)

# ─────────── 4. Voice Ducking & Bus Summing ───────────
vox_env = uniform_filter1d(np.abs(vox).max(axis=1), size=int(0.12 * SR))
duck = 1.0 - np.clip(vox_env * 2.8, 0.0, 0.65) # Duck by up to -9 dB

mus_ducked = mus * duck[:, None]
amb_ducked = amb * duck[:, None]

mix = vox * 1.1 + fol * 0.85 + mus_ducked * 0.75 + amb_ducked * 0.7

# ─────────── 5. EBU R128 Mastering (-14.0 LUFS) ───────────
out_dir = os.path.join(D, "out")
os.makedirs(out_dir, exist_ok=True)
raw_wav = os.path.join(out_dir, "mix_raw.wav")
out_wav = os.path.join(out_dir, "mix.wav")

sf.write(raw_wav, mix, SR)

cmd = [
    "ffmpeg", "-y", "-i", raw_wav,
    "-af", "loudnorm=I=-14.0:LRA=7.0:TP=-1.0",
    "-ar", "48000", "-c:a", "pcm_s16le",
    out_wav
]
subprocess.run(cmd, check=True)
print(f"Mastered audio saved to {out_wav} (-14.0 LUFS)")
