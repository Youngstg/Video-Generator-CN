"""NVIDIA RTX GPU Teardown — Score, Foley, Voice, and Mix -> out/mix.wav (+ out/stems/)
96 BPM in D: Mallet-and-pulse groove (marimba, electric bass, kick, hi-hat)
Bowed vibraphone, glass and sub heartbeat for the internal macro stops.
Foley synchronized to layer separation, component dives, snap reassembly, and dimension lines.
Narration: Indonesian Gemini TTS (v1 to v7).
"""
import os, sys, json
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d, maximum_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = r"C:\Users\USER\lemo-opuscar"
sys.path.insert(0, LIB)

from core.audio import sampler as S
from core.audio.sfx import SR, add, noise, lp, hp, bp, env_exp, t_, norm, compress, limit

S.seed(42)
BPM = 96
BEAT = 60 / BPM # 0.625s
BAR = 4 * BEAT  # 2.500s
DUR = 56.25
N = int((DUR + 2.0) * SR)

def buf(): return np.zeros((N, 2), np.float32)
def b(bar, beat=0): return (bar - 1) * BAR + beat * BEAT
rng = np.random.default_rng(42)

# ---------------- SCORE ----------------
CH = [
    ['D3', 'F3', 'A3', 'C4', 'E4'],
    ['A#2', 'D3', 'F3', 'A3', 'C4'],
    ['F2', 'A2', 'C3', 'E3', 'G3'],
    ['C3', 'E3', 'G3', 'B3', 'D4']
]
ROOT = ['D2', 'A#1', 'F1', 'C2']
def up(p, n): return S.name(S.midi(p) + 12 * n)

ev = []          # sampled notes: (t, inst, pitch, dur, vel, pan, gain)
kick_t = []      # synth kick times (with gain)

num_bars = 23 # ~57.5s
for bar in range(1, num_bars + 1):
    t0 = b(bar)
    c = CH[(bar - 1) % 4]
    r = ROOT[(bar - 1) % 4]

    # Section A · Intro Hero (bars 1-2, 0.0s to 5.0s)
    if bar <= 2:
        for i in range(8):
            t = t0 + i * BEAT / 2
            if t >= 4.8: break
            ev.append((t, 'marimba', up(c[(i * 2) % 5], 1), 0.4, 0.32 + 0.08 * (i % 2 == 0), -0.25 + 0.5 * (i % 2), 1.6))
        ev.append((t0, 'vibraphone_bowed', up(c[2], 1), BAR * 0.95, 0.38, 0.2, 1.0))

    # Section B · Explode & 5 Layer Labels (bars 3-6, 5.0s to 15.0s)
    elif 3 <= bar <= 6:
        for i in range(16):
            t = t0 + i * BEAT / 4
            p = up(c[[0, 2, 4, 2, 1, 3, 4, 3][i % 8]], 1 + (i % 8 == 2))
            ev.append((t, 'marimba', p, 0.3, 0.42 + 0.18 * (i % 4 == 0), [-0.35, 0.35][i % 2], 0.9))
        for k in (0, 1.5, 2, 3, 3.5):
            ev.append((t0 + k * BEAT, 'electric_bass', r, BEAT * 0.9, 0.7, 0, 1.1))
        for k in (0, 2):
            kick_t.append((t0 + k * BEAT, 1.0))
        for k in (1, 3):
            ev.append((t0 + k * BEAT, 'claves', None, None, 0.5, 0.2, 0.55))
        for i in range(16):
            ev.append((t0 + i * BEAT / 4, 'hihat', 'closed', None, 0.25 + 0.12 * (i % 2 == 0), -0.3, 0.35))

    # Section C · Inside the Object Macro Dives (bars 7-17, 15.0s to 42.5s)
    elif 7 <= bar <= 17:
        for j, p in enumerate(c[1:4]):
            ev.append((t0 + j * 0.05, 'vibraphone_bowed', up(p, 1), BAR * 1.02, 0.44, -0.4 + 0.4 * j, 0.8))
        for k in range(8):
            t = t0 + k * BEAT / 2
            ev.append((t, 'hihat', 'pedal', None, 0.2, 0.35, 0.25))
        kick_t.append((t0, 0.6))
        motif = [(0, 4), (1.5, 2), (2.5, 3)]
        for k, idx in motif:
            ev.append((t0 + k * BEAT, 'glass', up(c[idx], 2 if idx < 3 else 1), 1.2, 0.38, 0.3 - 0.3 * k / 3, 0.55))

    # Section D · Reassembly & Dimensions (bars 18-21, 42.5s to 52.5s)
    elif 18 <= bar <= 21:
        for i in range(16):
            t = t0 + i * BEAT / 4
            p = up(c[[0, 2, 4, 2, 1, 3, 4, 3][i % 8]], 1 + (i % 8 == 2))
            ev.append((t, 'marimba', p, 0.3, 0.45 + 0.2 * (i % 4 == 0), [-0.35, 0.35][i % 2], 0.95))
            ev.append((t, 'hihat', 'closed', None, 0.28 + 0.15 * (i % 2 == 0), -0.3, 0.38))
        for k in (0, 1.5, 2, 3, 3.5):
            ev.append((t0 + k * BEAT, 'electric_bass', r, BEAT * 0.9, 0.72, 0, 1.15))
        for k in (0, 1, 2, 3):
            kick_t.append((t0 + k * BEAT, 0.9))
        for k in (1, 3):
            ev.append((t0 + k * BEAT, 'claves', None, None, 0.55, 0.2, 0.55))

# Section E · Outro / Title Card (bars 22-23, 52.5s to 56.25s) — D major resolution
tc = 53.0
kick_t.append((tc, 1.2))
for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
    ev.append((tc + j * 0.045, 'marimba', p, 2.5, 0.65, -0.5 + 0.2 * j, 1.0))
for p in ['D4', 'F#4', 'A4']:
    ev.append((tc, 'vibraphone_bowed', p, 4.0, 0.45, 0, 0.8))
ev.append((tc, 'electric_bass', 'D2', 3.0, 0.75, 0, 1.0))
for k, p in [(0.5, 'A5'), (1.0, 'F#5'), (1.5, 'D6')]:
    ev.append((tc + k * BEAT * 2, 'glockenspiel', p, 2.0, 0.4, 0.25, 0.5))

# Macro stop pings
macro_stops = [15.0, 23.0, 33.0]
for idx, st in enumerate(macro_stops):
    ev.append((st, 'glockenspiel', ['A5', 'D6', 'E6'][idx], 2.0, 0.5, 0.15, 0.65))

music = S.render([e for e in ev if e[0] < DUR], dur=N / SR, master=False)
music = np.asarray(music, np.float32)
if len(music) < N:
    music = np.pad(music, ((0, N - len(music)), (0, 0)))
music = music[:N]

# Synth Kick Generator
def kick(v=1.0):
    d = 0.45
    tt = t_(d)
    f = 54 + 90 * np.exp(-tt / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env_exp(d, 0.16) + np.sin(2 * ph) * 0.25 * env_exp(d, 0.05) + hp(noise(d), 3000) * env_exp(d, 0.003) * 0.25
    return norm(x) * v

pulse = buf()
for t, v in kick_t:
    add(pulse, kick(v), t, 0.55)

# ---------------- FOLEY ----------------
fol = buf()

def metal(f=2400, v=1.0, d=0.9):
    tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * k * tt) * env_exp(d, tau) for k, a, tau in [(1, 1, 0.35), (2.76, 0.5, 0.18), (5.4, 0.25, 0.09), (8.9, 0.12, 0.05)])
    return norm(x + hp(noise(d), 5000) * env_exp(d, 0.002) * 0.6) * v

def board(v=1.0):
    d = 0.18
    tt = t_(d)
    x = bp(noise(d), 500, 2500) * env_exp(d, 0.012) + np.sin(2 * np.pi * 380 * tt) * env_exp(d, 0.03) * 0.6
    return norm(x) * v

def thud(v=1.0):
    d = 0.4
    tt = t_(d)
    return norm(np.sin(2 * np.pi * 72 * tt * (1 - 0.2 * tt)) * env_exp(d, 0.09) + lp(noise(d), 400) * env_exp(d, 0.025) * 0.6) * v

def swoosh(d=0.6, v=1.0, rise=True):
    n = noise(d)
    out = np.zeros_like(n)
    tt = t_(d)
    for i in range(0, len(n), 480):
        hi = min(len(n), i + 480)
        u = i / len(n)
        u = u if rise else 1 - u
        f = 300 + 3600 * u ** 1.5
        seg_ = bp(n[max(0, i - 2400):hi], f * 0.6, f * 1.4)[-(hi - i):]
        out[i:hi] = seg_
    e = np.sin(np.pi * tt / d) ** 1.5
    return norm(out * e) * v

def tick(v=1.0, f=5200):
    d = 0.03
    tt = t_(d)
    return norm(np.sin(2 * np.pi * f * tt) * env_exp(d, 0.003) + hp(noise(d), 6000) * env_exp(d, 0.001) * 0.4) * v

def pen(v=1.0, d=0.5):
    tt = t_(d)
    return norm(bp(noise(d), 3000, 9000) * np.sin(np.pi * tt / d) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 31 * tt))) * v

# Placement of Foley
# 1. Big Explode at t = 5.0
add(fol, thud(1.3), 5.0, 0.55)
add(fol, metal(1800, 1.0, 1.4), 5.0, 0.12, -0.3)
add(fol, swoosh(1.2, 1.0, True), 4.8, 0.3)

# Layer separation launches
for l_t in [5.0, 5.35, 5.7, 6.0, 6.3]:
    add(fol, swoosh(0.5, 0.8, True), l_t - 0.05, 0.2)
    add(fol, metal(2800, 0.6, 0.5), l_t + 0.15, 0.1, 0.2)

# Label ticks
for lt in [5.5, 5.85, 6.2, 6.55, 6.9, 15.4, 16.2, 23.3, 24.6, 33.3, 34.2]:
    add(fol, tick(1.0, 4800), lt, 0.08, 0.4)

# Snap Reassembly at t = 42.0
add(fol, swoosh(1.1, 1.0, False), 41.6, 0.35)
add(fol, thud(1.4), 42.0, 0.5)
add(fol, board(1.2), 42.25, 0.35)
add(fol, metal(2200, 1.0, 1.0), 42.75, 0.25)
add(fol, thud(1.2), 43.1, 0.45)

# Dimension lines pen hiss at t ~ 44.5, 45.3, 45.9
add(fol, pen(1.0, 0.55), 44.7, 0.12, 0.3)
add(fol, tick(1.0, 5800), 45.2, 0.08, 0.3)
add(fol, pen(1.0, 0.55), 45.3, 0.12, 0.3)
add(fol, pen(1.0, 0.55), 45.9, 0.12, 0.3)

# End Card hit at t = 53.0
add(fol, thud(1.1), 53.0, 0.35)

# Room Tone Bed
bed = lp(np.cumsum(noise(N / SR)) * 0.002, 300)
bed -= np.convolve(bed, np.ones(4800) / 4800, 'same')
bed = norm(bed) * 0.5
hum = np.sin(2 * np.pi * 50 * np.arange(N) / SR) * 0.15 + np.sin(2 * np.pi * 100 * np.arange(N) / SR) * 0.06
tt = np.arange(N) / SR
inside = np.clip((tt - 15.0) / 0.8, 0, 1) * np.clip((42.0 - tt) / 0.6, 0, 1)
bedmix = (bed * (0.02 + 0.03 * inside) + hum * 0.004 * inside)[:, None] * np.ones((1, 2))

# ---------------- NARRATION VOICE ----------------
voice = buf()
starts = {
  "v1": 0.40,
  "v2": 5.50,
  "v3": 15.00,
  "v4": 23.25,
  "v5": 33.25,
  "v6": 42.50,
  "v7": 48.75
}

for vid, st in starts.items():
    vpath = os.path.join(HERE, 'voices', f"{vid}.wav")
    x, sr = sf.read(vpath, dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = soxr.resample(x, sr, SR)
    x = hp(x, 80)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.92, thr=0.22, ratio=3.0)
    add(voice, x, st, 0.55, 0)

# Music Ducking Envelope
venv = np.abs(voice).mean(1)
venv = uniform_filter1d(maximum_filter1d(venv, int(0.25 * SR)), int(0.2 * SR))
duck = 1.0 - 0.55 * np.clip(venv / (venv.max() + 1e-9) * 4, 0, 1)

mus = music * 0.9 + pulse
mus[:, 0] = hp(mus[:, 0], 44, 4)
mus[:, 1] = hp(mus[:, 1], 44, 4)
for c in range(2): fol[:, c] = hp(fol[:, c], 36, 2)
mus *= duck[:, None]

mix = voice * 1.0 + mus * 0.44 + fol * 0.92 + bedmix
for c in range(2):
    mix[:, c] = limit(mix[:, c], 0.92)

os.makedirs(os.path.join(HERE, 'out', 'stems'), exist_ok=True)
end = int(DUR * SR)
tail = int(0.6 * SR)
mix = mix[:end]
mix[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 2

out_raw_mix = os.path.join(HERE, 'out', 'mix_raw.wav')
sf.write(out_raw_mix, mix, SR, subtype='PCM_24')

for nm, x in [('voice', voice), ('music', mus * 0.44), ('foley', fol * 0.92)]:
    sf.write(os.path.join(HERE, 'out', 'stems', f"{nm}.wav"), x[:end], SR, subtype='PCM_24')

# Two-pass Loudnorm Mastering with ffmpeg to EBU R128 (-14.0 LUFS)
out_mix = os.path.join(HERE, 'out', 'mix.wav')
import subprocess

cmd = [
    "ffmpeg", "-y", "-i", out_raw_mix,
    "-af", "loudnorm=I=-14:LRA=7:tp=-1.5",
    "-ar", "48000", "-c:a", "pcm_s24le",
    out_mix
]
subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

print("Mix completed and mastered to -14 LUFS:", out_mix)
