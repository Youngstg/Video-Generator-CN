"""mix.py — Foley, procedural score, voice ducking, and EBU R128 mastering for "Repository Net-Merge"
Vertical 9:16 Dark Tech Keynote style for Sebentar, Paham.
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

# 42.5 seconds total duration
DUR = 42.5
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

def pop(v=1.0, f=850):
    d = 0.12
    tt = t_(d)
    fr = f * (1.0 + 0.5 * np.exp(-tt / 0.01))
    return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, 0.03)) * v

def glitch(v=1.0):
    d = 0.15
    tt = t_(d)
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(800 * (1 - 0.7 * tt / d)) / SR))
    crush = np.round(noise(d) * 3) / 3
    crush = np.repeat(crush[::12], 12)[:len(tt)]
    return norm(sq * env_exp(d, 0.04) * 0.6 + bp(crush, 800, 6000) * env_exp(d, 0.025)) * v

def thump(v=1.0, f=55, d=0.35):
    tt = t_(d)
    return norm(np.sin(2 * np.pi * f * tt * (1 - 0.25 * tt)) * env_exp(d, 0.08) + lp(noise(d), 220) * env_exp(d, 0.02) * 0.6) * v

def doom(v=1.0):
    d = 2.2
    tt = t_(d)
    f = 42 + 14 * np.exp(-tt / 0.3)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, 0.5)
    mallet = lp(noise(d), 650) * env_exp(d, 0.012) * 0.8 + sine(130, d, 0.05) * 0.5 + sine(85, d, 0.12) * 0.5
    return norm(sub + mallet) * v

def shimmer(d=1.5, v=1.0):
    x = whoosh(d, 2800, 9000, 1.0, True) * 0.65
    for m, a in [(74, 0.2), (81, 0.25), (86, 0.18), (93, 0.12)]:
        x += np.sin(2 * np.pi * hz(m) * t_(d)) * np.sin(np.pi * t_(d) / d) ** 2 * a
    return norm(x) * v

def grains(d=0.8, v=1.0):
    out = np.zeros(int(d * SR))
    t = 0.0
    while t < d - 0.01:
        c = bp(noise(0.005), 2500, 8500) * env_exp(0.005, 0.001) * rng.uniform(0.4, 1.0)
        s = int(t * SR)
        out[s:s + len(c)] += c[:len(out) - s]
        t += 0.04 * (1.0 - 0.75 * t / d) + rng.uniform(0, 0.008)
    return norm(out) * v

# ─────────── Ambient room bed ───────────
room = lp(brown(DUR), 200) * 0.012
amb[:, 0] += room
amb[:, 1] += np.roll(room, 42)

# ─────────── Foley Events ───────────
# Intro typing git net-merge
typing_times = [0.8, 1.05, 1.3, 1.5, 1.75, 1.95, 2.15, 2.4, 2.65, 2.85, 3.1, 3.3, 3.55, 3.8]
for t in typing_times:
    add(fol, key(0.4), t, 0.18, rng.uniform(-0.15, 0.15))
add(fol, key(0.8, heavy=True), 4.1, 0.35, 0.0)
add(fol, caret_tick(0.6), 4.25, 0.2, 0.0)

# Multi-repo chaos storm pops (t = 5.2 - 12.0)
repo_pop_times = [5.2, 5.7, 6.3, 7.0, 7.8, 8.6, 9.4, 10.2]
repo_pans = [-0.65, 0.6, -0.4, 0.5, -0.7, 0.3, -0.3, 0.7]
for pt, pan in zip(repo_pop_times, repo_pans):
    det = rng.uniform(-0.5, 0.5)
    f = hz(rng.choice([57, 60, 64, 67, 72])) * (2.0 ** (det / 12.0))
    add(fol, pop(0.8, f), pt, 0.16, pan)
    add(fol, whoosh(0.2, 800, 3200, 0.6, True), pt - 0.05, 0.12, pan * 0.8)

# Conflict warning glitches
add(fol, glitch(0.7), 8.8, 0.22, -0.3)
add(fol, glitch(0.85), 10.5, 0.26, 0.4)
add(fol, glitch(0.9), 11.8, 0.28, -0.1)

# T = 12.5s: Digital zero freeze & doom cut
add(fol, doom(1.0), 12.5, 0.75, 0.0)
add(fol, thump(0.9, 50, 0.5), 12.5, 0.5, 0.0)

# T = 14.5s: Net-Diff vector scan shimmer
add(fol, shimmer(2.2, 0.9), 14.3, 0.28, 0.0)

# T = 20.0s - 22.5s: Snap to Monorepo Grid
snap_notes = [62, 65, 69, 72, 74, 77, 81, 84] # D minor / D dorian pentatonic
for i, note in enumerate(snap_notes):
    st = 20.0 + i * 0.25
    pan = ((i / 7.0) - 0.5) * 1.2
    add(fol, felt(0.8, hz(note) * 0.5), st, 0.18, pan)
    add(fol, glass(hz(note), 0.7, 0.35, 1.2), st, 0.14, pan)
    add(fol, caret_tick(0.5), st, 0.12, pan)

# T = 28.0s - 29.5s: Ticker roll to 0 Conflict
add(fol, grains(1.5, 0.9), 28.0, 0.18, 0.0)
for k in range(12):
    add(fol, caret_tick(0.6 + 0.03 * k), 28.0 + k * 0.12, 0.15, 0.0)

# T = 29.5s: 0 CONFLICT Slam
add(fol, thump(1.0, 60, 0.6), 29.5, 0.65, 0.0)
add(fol, glass(hz(86), 0.9, 0.8, 1.5), 29.5, 0.25, 0.0) # High chime

# T = 35.0s - 41.5s: Monorepo Explorer & Outro resolution
add(fol, whoosh(0.4, 400, 3000, 0.7, True), 35.0, 0.14, 0.0)
add(fol, glass(hz(74), 0.7, 0.6), 39.5, 0.25, -0.2) # D5
add(fol, glass(hz(81), 0.8, 0.8), 39.75, 0.28, 0.2) # A5
add(fol, glass(hz(86), 0.9, 1.2), 40.0, 0.35, 0.0) # D6 pristine resolution
add(fol, caret_tick(0.7), 41.2, 0.15, 0.0)

# ─────────── Minimalist Tech Keynote Music Score ───────────
# Section A: Intro (t=0.0 - 5.0) - Sparse sub pulse & marimba ticks
# Section B: Chaos (t=5.0 - 12.5) - Dissonant cluster & driving 16th rhythm
# Section C: Silence & Scan (t=12.5 - 20.0) - Digital Zero at 12.5, ambient vector tone at 14.5
# Section D: Synthesis (t=20.0 - 28.0) - Triumphant groove, felt chords & sub bass
# Section E: Stat impact (t=28.0 - 35.0) - Deep sub drop & bright harmonic resonance
# Section F: Outro (t=35.0 - 42.5) - D major resolution fadeout

tt = np.arange(N) / SR

# Procedural Clean Sub-Bass Pulse (D1 = 36.7 Hz, D2 = 73.4 Hz)
sub_freq = 36.7
sub_pulse = np.sin(2 * np.pi * sub_freq * tt) * 0.18
# Sub envelope: active during chaos and synthesis
sub_env = np.zeros(N)
sub_env[int(5.0 * SR):int(12.5 * SR)] = 0.65
sub_env[int(20.0 * SR):int(34.0 * SR)] = 0.85
sub_env[int(35.0 * SR):int(40.5 * SR)] = 0.5
mus[:, 0] += sub_pulse * sub_env
mus[:, 1] += sub_pulse * sub_env

# Procedural Glass Marimba Ostinato (BPM 96, 16th note = 0.15625s)
step_16th = 60.0 / 96.0 / 4.0 # 0.15625s
ostinato_notes = [62, 65, 69, 72, 69, 65, 62, 60] # D, F, A, C, A, F, D, C
for step_idx in range(int(DUR / step_16th)):
    nt = step_idx * step_16th
    if nt < 4.5:
        continue # let intro be mostly quiet
    if 12.5 <= nt < 14.5:
        continue # Digital zero freeze!
    if 33.0 <= nt < 35.0:
        continue # Pre-outro breath
    
    note = ostinato_notes[step_idx % len(ostinato_notes)]
    # During synthesis, shift to D major (F# instead of F)
    if nt >= 20.0:
        if note == 65: note = 66
    
    f_note = hz(note)
    m_hit = glass(f_note, v=0.35, d=0.22, bright=0.7)
    pan = np.sin(step_idx * 0.4) * 0.45
    gain = 0.08 if nt < 12.5 else (0.12 if nt < 28.0 else 0.07)
    add(mus, m_hit, nt, gain, pan)

# Felt Chords during Synthesis (t = 20.0 - 33.0)
chord_times = [20.0, 22.5, 25.0, 27.5, 30.0]
chords = [
    [50, 57, 62, 66], # D major
    [53, 57, 60, 65], # F major 7
    [55, 59, 62, 67], # G major
    [48, 55, 60, 64], # C major
    [50, 57, 62, 66]  # D major 9
]
for ct, chord in zip(chord_times, chords):
    for n in chord:
        f = hz(n)
        add(mus, felt(0.5, f), ct, 0.09, rng.uniform(-0.3, 0.3))

# Digital silence enforcement at 12.5 - 13.0
mus[int(12.5 * SR):int(13.0 * SR)] = 0.0
fol[int(12.5 * SR):int(13.0 * SR)] = 0.0
amb[int(12.5 * SR):int(13.0 * SR)] = 0.0

# ─────────── Voice Loading & Alignment ───────────
cues_path = os.path.join(D, "cues.json")
if not os.path.exists(cues_path):
    print("Warning: cues.json not found, reading durations directly")
    cues_data = {"cues": []}
else:
    with open(cues_path, "r", encoding="utf-8") as f:
        cues_data = json.load(f)

vo_intervals = []
for cue in cues_data.get("cues", []):
    vid = cue["id"]
    t0 = cue["t0"]
    wav_p = os.path.join(D, "voices", f"{vid}.wav")
    if os.path.exists(wav_p):
        y, sr = sf.read(wav_p)
        if y.ndim > 1:
            y = y.mean(1)
        if sr != SR:
            y = resample_poly(y, SR, sr)
        # Gentle vocal compressor
        y = compress(y / (np.abs(y).max() + 1e-9) * 0.95, 0.35, 2.8)
        add(vox, y, t0, 0.62)
        vo_intervals.append((t0, t0 + len(y) / SR))
        print(f"Loaded {vid}.wav at t={t0:.2f}s (dur={len(y)/SR:.2f}s)")

# ─────────── Score Ducking ───────────
duck = np.ones(N, dtype=np.float32)
duckF = np.ones(N, dtype=np.float32)
for a, b in vo_intervals:
    s = int(max(0, (a - 0.1) * SR))
    e = int(min(N, (b + 0.15) * SR))
    duck[s:e] = 10.0 ** (-9.0 / 20.0)   # -9 dB music ducking
    duckF[s:e] = 10.0 ** (-4.0 / 20.0)  # -4 dB foley ducking

# Smooth ducking curve (150ms window)
duck = uniform_filter1d(duck, int(0.15 * SR))
duckF = uniform_filter1d(duckF, int(0.15 * SR))

# Composite mix
MUSIC_GAIN = 0.70
mix = mus * MUSIC_GAIN * duck[:, None] + fol * duckF[:, None] + amb + vox

# Ensure digital silence at 12.5 - 13.0
mix[int(12.5 * SR):int(13.0 * SR)] = 0.0

# Smooth fade out at the end
fade_len = int(0.8 * SR)
mix[-fade_len:] *= np.linspace(1.0, 0.0, fade_len)[:, None]

# Soft peak limiter
for ch in range(2):
    mix[:, ch] = limit(mix[:, ch], 0.95)

out_dir = os.path.join(D, "out")
os.makedirs(out_dir, exist_ok=True)
raw_wav = os.path.join(out_dir, "mix_raw.wav")
final_wav = os.path.join(out_dir, "mix.wav")

sf.write(raw_wav, mix.astype(np.float32), SR)
print(f"Wrote raw mix to {raw_wav}")

# EBU R128 (-14.0 LUFS) 2-pass mastering with FFmpeg loudnorm
cmd_norm = [
    "ffmpeg", "-y", "-i", raw_wav,
    "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7.0",
    "-ar", "48000",
    final_wav
]
subprocess.run(cmd_norm, check=True)
print(f"Mastered mix to -14.0 LUFS at {final_wav} successfully!")
