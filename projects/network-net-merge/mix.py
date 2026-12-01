"""mix.py — Foley, procedural score, voice ducking, and EBU R128 mastering for "network-net-merge"
Showcasing rohit267/net-merge (Dark Tech Keynote)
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

# 56.5 seconds total duration
DUR = 56.5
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
# Intro 3 Network Cards entering (t = 0.6, 0.85, 1.1)
add(fol, whoosh(0.3, 600, 3000, 0.5, True), 0.55, 0.12, -0.4)
add(fol, glass(hz(62), 0.7, 0.3), 0.6, 0.14, -0.5)

add(fol, whoosh(0.3, 700, 3500, 0.5, True), 0.8, 0.12, 0.0)
add(fol, glass(hz(65), 0.7, 0.3), 0.85, 0.14, 0.0)

add(fol, whoosh(0.3, 800, 4000, 0.5, True), 1.05, 0.12, 0.4)
add(fol, glass(hz(69), 0.7, 0.3), 1.1, 0.14, 0.5)

# Beat 2: Default gateway bottleneck & warning glitch (t = 7.2 - 15.6)
add(fol, whoosh(0.4, 1200, 400, 0.7, False), 7.4, 0.15, 0.0)
add(fol, glitch(0.8), 8.8, 0.22, 0.2)
add(fol, glitch(0.9), 11.2, 0.25, -0.2)
add(fol, glitch(0.95), 13.8, 0.28, 0.1)

# T = 15.6s: Digital zero freeze & doom cut
add(fol, doom(1.0), 15.6, 0.75, 0.0)
add(fol, thump(0.9, 50, 0.5), 15.6, 0.5, 0.0)

# T = 16.0s: rohit267/net-merge Reveal Shimmer
add(fol, shimmer(2.2, 0.9), 16.0, 0.32, 0.0)
add(fol, glass(hz(86), 0.8, 0.8, 1.4), 16.8, 0.22, 0.0)

# T = 26.0s: Wintun virtual adapter activation & packet flow
add(fol, whoosh(0.5, 400, 4500, 0.8, True), 26.0, 0.22, 0.0)
add(fol, felt(1.0, 240), 26.2, 0.28, 0.0)
for k in range(8):
    st = 26.4 + k * 0.22
    add(fol, caret_tick(0.5), st, 0.12, np.sin(k * 0.8) * 0.5)

# T = 36.0s: Speed Ticker roll to 120 Mbps
add(fol, grains(1.8, 0.85), 36.0, 0.22, 0.0)
for k in range(12):
    add(fol, caret_tick(0.6 + 0.03 * k), 36.0 + k * 0.14, 0.16, 0.0)

# T = 37.8s: 120 Mbps Impact
add(fol, thump(1.0, 55, 0.6), 37.8, 0.7, 0.0)
add(fol, glass(hz(86), 0.95, 1.0, 1.5), 37.8, 0.3, 0.0)

# T = 46.0s: Outro resolution
add(fol, whoosh(0.4, 400, 3000, 0.6, True), 46.0, 0.15, 0.0)
add(fol, glass(hz(74), 0.7, 0.6), 51.5, 0.25, -0.2)
add(fol, glass(hz(81), 0.8, 0.8), 52.0, 0.28, 0.2)
add(fol, glass(hz(86), 0.9, 1.2), 52.5, 0.35, 0.0)

# ─────────── Procedural Keynote Score ───────────
tt = np.arange(N) / SR
sub_pulse = np.sin(2 * np.pi * 36.7 * tt) * 0.18
sub_env = np.zeros(N)
sub_env[int(7.2 * SR):int(15.6 * SR)] = 0.6
sub_env[int(26.0 * SR):int(45.0 * SR)] = 0.85
sub_env[int(46.0 * SR):int(54.5 * SR)] = 0.5
mus[:, 0] += sub_pulse * sub_env
mus[:, 1] += sub_pulse * sub_env

step_16th = 60.0 / 96.0 / 4.0
ostinato_notes = [62, 65, 69, 72, 69, 65, 62, 60]
for step_idx in range(int(DUR / step_16th)):
    nt = step_idx * step_16th
    if nt < 4.5 or (15.6 <= nt < 16.0) or (45.0 <= nt < 46.0):
        continue
    note = ostinato_notes[step_idx % len(ostinato_notes)]
    if nt >= 26.0 and note == 65:
        note = 66
    f_note = hz(note)
    m_hit = glass(f_note, v=0.35, d=0.22, bright=0.7)
    pan = np.sin(step_idx * 0.4) * 0.45
    gain = 0.08 if nt < 15.6 else (0.12 if nt < 36.0 else 0.07)
    add(mus, m_hit, nt, gain, pan)

# Digital silence at 15.6 - 16.0
mus[int(15.6 * SR):int(16.0 * SR)] = 0.0
fol[int(15.6 * SR):int(16.0 * SR)] = 0.0
amb[int(15.6 * SR):int(16.0 * SR)] = 0.0

# ─────────── Voice Loading & Ducking ───────────
cues_path = os.path.join(D, "cues.json")
if not os.path.exists(cues_path):
    print("Warning: cues.json not found yet")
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
        if y.ndim > 1: y = y.mean(1)
        if sr != SR: y = resample_poly(y, SR, sr)
        y = compress(y / (np.abs(y).max() + 1e-9) * 0.95, 0.35, 2.8)
        add(vox, y, t0, 0.62)
        vo_intervals.append((t0, t0 + len(y) / SR))
        print(f"Loaded {vid}.wav at t={t0:.2f}s (dur={len(y)/SR:.2f}s)")

duck = np.ones(N, dtype=np.float32)
duckF = np.ones(N, dtype=np.float32)
for a, b in vo_intervals:
    s = int(max(0, (a - 0.1) * SR))
    e = int(min(N, (b + 0.15) * SR))
    duck[s:e] = 10.0 ** (-9.0 / 20.0)
    duckF[s:e] = 10.0 ** (-4.0 / 20.0)

duck = uniform_filter1d(duck, int(0.15 * SR))
duckF = uniform_filter1d(duckF, int(0.15 * SR))

MUSIC_GAIN = 0.70
mix = mus * MUSIC_GAIN * duck[:, None] + fol * duckF[:, None] + amb + vox
mix[int(12.5 * SR):int(13.0 * SR)] = 0.0

fade_len = int(0.8 * SR)
mix[-fade_len:] *= np.linspace(1.0, 0.0, fade_len)[:, None]

for ch in range(2):
    mix[:, ch] = limit(mix[:, ch], 0.95)

out_dir = os.path.join(D, "out")
os.makedirs(out_dir, exist_ok=True)
raw_wav = os.path.join(out_dir, "mix_raw.wav")
final_wav = os.path.join(out_dir, "mix.wav")

sf.write(raw_wav, mix.astype(np.float32), SR)

cmd_norm = [
    "ffmpeg", "-y", "-i", raw_wav,
    "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7.0",
    "-ar", "48000",
    final_wav
]
subprocess.run(cmd_norm, check=True)
print(f"Mastered mix to -14.0 LUFS at {final_wav} successfully!")
