import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\arduino-teardown"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 69.0
N = int(DUR * SR)
BPM = 96.0
BEAT = 60.0 / BPM  # 0.625s
BAR = BEAT * 4.0   # 2.5s

rng = np.random.default_rng(2025)

def env_exp(d, tau):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    return np.exp(-t / tau)

def noise(d):
    return rng.standard_normal(int(d * SR))

def norm(x, target=1.0):
    m = np.max(np.abs(x))
    return x * (target / m) if m > 0 else x

def add(target, src, t_start, gain=1.0, pan=0.0):
    i0 = int(t_start * SR)
    if i0 >= len(target) or i0 < 0:
        return
    L = min(len(src), len(target) - i0)
    if L <= 0:
        return
    
    if src.ndim == 1:
        left = src[:L] * gain * (1.0 - max(0.0, pan))
        right = src[:L] * gain * (1.0 + min(0.0, pan))
        target[i0:i0+L, 0] += left
        target[i0:i0+L, 1] += right
    else:
        target[i0:i0+L, 0] += src[:L, 0] * gain * (1.0 - max(0.0, pan))
        target[i0:i0+L, 1] += src[:L, 1] * gain * (1.0 + min(0.0, pan))

# ----------------- FOLEY (ARDUINO TEARDOWN MATERIALS) -----------------
def airy_lift(d=0.55):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    w = noise(d) * np.sin(np.pi * t / d)**2
    return norm(w) * 0.4

def dip_unseat():
    # Socket pin friction release clack
    d = 0.25
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    c1 = np.sin(2 * np.pi * 1800 * t) * env_exp(d, 0.015)
    c2 = np.sin(2 * np.pi * 3400 * t) * env_exp(d, 0.008)
    thud = np.sin(2 * np.pi * 220 * t) * env_exp(d, 0.04)
    clack = noise(d) * env_exp(d, 0.003) * 0.4
    return norm(c1 + c2 + thud + clack)

def metallic_ring():
    d = 0.35
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    m1 = np.sin(2 * np.pi * 3200 * t) * env_exp(d, 0.04)
    m2 = np.sin(2 * np.pi * 4850 * t) * env_exp(d, 0.02)
    click = noise(d) * env_exp(d, 0.002) * 0.3
    return norm(m1 + m2 + click)

def lead_tick():
    d = 0.04
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tick = np.sin(2 * np.pi * 5200 * t) * env_exp(d, 0.005) + noise(d) * env_exp(d, 0.001) * 0.5
    return norm(tick)

def board_tap():
    d = 0.12
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wood = np.sin(2 * np.pi * 280 * t) * env_exp(d, 0.02)
    tap = noise(d) * env_exp(d, 0.003) * 0.4
    return norm(wood + tap)

def servo_whir(d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 440 + 200 * np.sin(2 * np.pi * 6 * t)
    sig = np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / d) * 0.15
    return norm(sig) * 0.25

def dock_thud():
    d = 0.45
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 75 * t) * env_exp(d, 0.09) * 0.8
    snap = np.sin(2 * np.pi * 1400 * t) * env_exp(d, 0.015) * 0.5
    hf = noise(d) * env_exp(d, 0.004) * 0.3
    return norm(sub + snap + hf)

def dim_hiss(d=0.35):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    hiss = noise(d) * env_exp(d, 0.08) * (t / d)
    return norm(hiss) * 0.18

# ----------------- SCORE: TUNED MALLET & BASS (96 BPM) -----------------
# D minor pentatonic: D3 (146.83), F3 (174.61), G3 (196.00), A3 (220.00), C4 (261.63), D4 (293.66)
def mallet(freq, d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    fund = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.22)
    harm2 = np.sin(2 * np.pi * freq * 2.76 * t) * env_exp(d, 0.08) * 0.3
    harm3 = np.sin(2 * np.pi * freq * 5.4 * t) * env_exp(d, 0.03) * 0.1
    strike = noise(d) * env_exp(d, 0.002) * 0.2
    return norm(fund + harm2 + harm3 + strike) * 0.5

def bass_note(freq, d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    fund = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.45)
    harm = np.sin(2 * np.pi * freq * 2 * t) * env_exp(d, 0.25) * 0.25
    return norm(fund + harm) * 0.65

# Build Master Buffers
mix = np.zeros((N, 2), dtype=np.float32)
music_buf = np.zeros((N, 2), dtype=np.float32)
foley_buf = np.zeros((N, 2), dtype=np.float32)
vo_buf = np.zeros((N, 2), dtype=np.float32)

# Load cues
cues_path = os.path.join(DIR, "cues.json")
cues = []
if os.path.exists(cues_path):
    with open(cues_path, "r", encoding="utf-8") as f:
        cues = json.load(f)

# Insert Voice Lines
for c in cues:
    wav_path = os.path.join(DIR, "voices", f"{c['id']}.wav")
    if os.path.exists(wav_path):
        data, fs = sf.read(wav_path)
        add(vo_buf, data, c["start"], gain=1.0, pan=0.0)

# Generate Mallet & Bass Progression (16 bars @ 2.5s = 40s + variations = 68s)
pitches_mallet = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33] # D4, F4, G4, A4, C5, D5
bass_freqs = [73.42, 87.31, 98.00, 110.00] # D2, F2, G2, A2

for bar in range(27):
    t_bar = bar * BAR
    if t_bar >= DUR - 1.5:
        break
    
    # Bass on beat 1 and 3
    b_freq = bass_freqs[bar % len(bass_freqs)]
    add(music_buf, bass_note(b_freq, d=BEAT * 1.8), t_bar, gain=0.45, pan=0.0)
    if bar % 2 == 1:
        add(music_buf, bass_note(b_freq * 1.5, d=BEAT * 1.2), t_bar + BEAT * 2.0, gain=0.35, pan=0.0)
    
    # Mallet arpeggio pattern
    for beat in range(4):
        t_note = t_bar + beat * BEAT
        p_idx = (bar * 3 + beat * 2) % len(pitches_mallet)
        freq = pitches_mallet[p_idx]
        pan = -0.3 if beat % 2 == 0 else 0.3
        add(music_buf, mallet(freq, d=0.7), t_note, gain=0.32, pan=pan)

# Add Foley Hits Anchored to 3D Keyframes
# 1. Opening reveal (t=1.5s, 4.0s)
add(foley_buf, board_tap(), 1.0, gain=0.5, pan=0.0)
add(foley_buf, lead_tick(), 2.5, gain=0.4, pan=-0.2)

# 2. ATmega328P DIP unseating and lift (t=11.5s, 12.0s, 14.0s)
add(foley_buf, dip_unseat(), 11.8, gain=0.8, pan=0.0)
add(foley_buf, airy_lift(0.7), 12.0, gain=0.6, pan=0.1)
add(foley_buf, lead_tick(), 14.5, gain=0.5, pan=0.2)
add(foley_buf, metallic_ring(), 16.0, gain=0.4, pan=0.3)

# 3. USB Type-B and ATmega16U2 macro (t=23.5s, 24.5s)
add(foley_buf, metallic_ring(), 23.8, gain=0.6, pan=-0.3)
add(foley_buf, airy_lift(0.5), 24.2, gain=0.5, pan=-0.2)
add(foley_buf, lead_tick(), 26.0, gain=0.4, pan=-0.3)

# 4. Power Section & Regulators lift (t=36.0s, 37.0s)
add(foley_buf, airy_lift(0.6), 36.5, gain=0.55, pan=-0.25)
add(foley_buf, lead_tick(), 38.5, gain=0.45, pan=-0.2)
add(foley_buf, metallic_ring(), 41.0, gain=0.35, pan=-0.15)

# 5. Component snap-back & Re-assembly (t=50.0s to 52.0s)
add(foley_buf, dip_unseat(), 50.8, gain=0.75, pan=0.0)
add(foley_buf, dock_thud(), 51.5, gain=0.9, pan=0.0)

# Dimension lines drawing (t=53.0s, 54.5s, 56.0s)
add(foley_buf, dim_hiss(0.4), 52.8, gain=0.45, pan=-0.2)
add(foley_buf, dim_hiss(0.4), 54.2, gain=0.45, pan=0.2)
add(foley_buf, dim_hiss(0.4), 55.8, gain=0.45, pan=0.0)

# Final hero orbit & signoff (t=61.5s)
add(foley_buf, metallic_ring(), 61.8, gain=0.4, pan=0.1)
add(foley_buf, board_tap(), 62.2, gain=0.5, pan=0.0)

# Duck Music under VO
duck_env = np.ones(N, dtype=np.float32)
vo_envelope = np.abs(vo_buf[:, 0]) + np.abs(vo_buf[:, 1])
# Smooth vo envelope
kernel_size = int(0.25 * SR)
kernel = np.ones(kernel_size, dtype=np.float32) / kernel_size
smoothed = np.convolve(vo_envelope, kernel, mode='same')
duck_mask = smoothed > 0.015
duck_env[duck_mask] = 0.28  # -11 dB ducking

music_buf[:, 0] *= duck_env
music_buf[:, 1] *= duck_env

# Combine into master mix
raw_mix = music_buf * 0.75 + foley_buf * 0.85 + vo_buf * 1.05

raw_mix_path = os.path.join(OUT_DIR, "mix_raw.wav")
sf.write(raw_mix_path, raw_mix, SR, subtype='PCM_16')
print(f"Written raw mix to {raw_mix_path}")

# Master to EBU R128 (-14.0 LUFS) using ffmpeg loudnorm
out_wav = os.path.join(OUT_DIR, "mix.wav")
cmd = [
    "ffmpeg", "-y", "-i", raw_mix_path,
    "-af", "loudnorm=I=-14.0:LRA=7.0:TP=-1.0",
    "-ar", "48000",
    out_wav
]
print("Mastering audio to -14.0 LUFS...")
subprocess.run(cmd, check=True)
print(f"Mastered audio saved to: {out_wav}")
