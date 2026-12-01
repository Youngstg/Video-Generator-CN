import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\first-camera-blueprint"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 56.0
N = int(DUR * SR)
BPM = 108.0
BEAT = 60.0 / BPM  # 0.5555s
BAR = BEAT * 4.0   # 2.222s

rng = np.random.default_rng(1839)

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

# ----------------- FOLEY (BLUEPRINT & 19th CENTURY CAMERA) -----------------
def paper_unroll():
    # Rustle and wooden T-square snap
    d = 0.85
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    rustle = noise(d) * np.sin(np.pi * t / d)**2 * 0.4
    snap = np.sin(2 * np.pi * 320 * t) * env_exp(d, 0.03) * 0.7
    return norm(rustle + snap)

def pen_scratch(d=0.35):
    # Technical pen drawing white line on cyanotype paper (2-6 kHz grain)
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    grain = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 3800 * t))
    env = np.sin(np.pi * t / d)**1.5
    return norm(grain * env) * 0.28

def compass_squeak():
    # Steel compass drawing arc
    d = 0.4
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 2400 + 600 * np.sin(2 * np.pi * 8 * t)
    squeak = np.sin(2 * np.pi * f * t) * env_exp(d, 0.12)
    return norm(squeak) * 0.22

def wood_box_slide():
    # Mahogany nested box sliding with friction clack
    d = 0.65
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    slide = noise(d) * env_exp(d, 0.25) * np.sin(2 * np.pi * 180 * t) * 0.5
    thud = np.sin(2 * np.pi * 120 * t) * env_exp(d, 0.05) * 0.8
    return norm(slide + thud)

def brass_click():
    # Brass Chevalier lens shutter click
    d = 0.22
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    b1 = np.sin(2 * np.pi * 3600 * t) * env_exp(d, 0.015)
    b2 = np.sin(2 * np.pi * 5800 * t) * env_exp(d, 0.008)
    return norm(b1 + b2) * 0.45

def stamp_thud():
    # Authoritative red rubber patent stamp landing on wooden table
    d = 0.6
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 65 * t) * env_exp(d, 0.14) * 0.95
    thud = np.sin(2 * np.pi * 210 * t) * env_exp(d, 0.04) * 0.7
    crack = noise(d) * env_exp(d, 0.006) * 0.5
    return norm(sub + thud + crack)

# ----------------- SCORE: CONTRAPUNTAL BAROQUE INVENTION (108 BPM) -----------------
# G major / E minor: G3 (196.00), B3 (246.94), D4 (293.66), E4 (329.63), G4 (392.00), A4 (440.00), B4 (493.88)
def harpsichord_pluck(freq, d=0.75):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    p1 = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.18)
    p2 = np.sin(2 * np.pi * freq * 2 * t) * env_exp(d, 0.10) * 0.6
    p3 = np.sin(2 * np.pi * freq * 3 * t) * env_exp(d, 0.05) * 0.35
    p4 = np.sin(2 * np.pi * freq * 4 * t) * env_exp(d, 0.02) * 0.2
    pluck = noise(d) * env_exp(d, 0.0015) * 0.25
    return norm(p1 + p2 + p3 + p4 + pluck) * 0.45

def celesta_bell(freq, d=1.4):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f1 = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.45)
    f2 = np.sin(2 * np.pi * freq * 2.756 * t) * env_exp(d, 0.18) * 0.25
    f3 = np.sin(2 * np.pi * freq * 5.4 * t) * env_exp(d, 0.06) * 0.1
    return norm(f1 + f2 + f3) * 0.4

def bassoon_staccato(freq, d=0.35):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Reed buzz
    fund = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.12)
    reed = np.sin(2 * np.pi * freq * 3 * t) * env_exp(d, 0.08) * 0.45
    return norm(fund + reed) * 0.55

# Master buffers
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

# Build Baroque Score (108 BPM, 25 bars @ 2.22s = 55.5s)
harpsi_notes = [392.00, 440.00, 493.88, 587.33, 659.25, 783.99] # G4, A4, B4, D5, E5, G5
bass_notes = [98.00, 123.47, 146.83, 164.81] # G2, B2, D3, E3

for bar in range(25):
    t_bar = bar * BAR
    if t_bar >= DUR - 1.0:
        break
    
    # Climax wonder pause: bar 19 to 21 (t=42.2s to 48.8s) - suspend into celestial bell chord!
    if 19 <= bar <= 21:
        # Held suspended chord on celesta & harp (Dsus4 -> G)
        add(music_buf, celesta_bell(293.66, d=3.5), t_bar, gain=0.55, pan=-0.2)
        add(music_buf, celesta_bell(392.00, d=3.5), t_bar, gain=0.55, pan=0.2)
        add(music_buf, celesta_bell(440.00, d=3.5), t_bar, gain=0.55, pan=0.0)
        continue
    
    # Bassoon on beat 1 and 3
    b_freq = bass_notes[bar % len(bass_notes)]
    add(music_buf, bassoon_staccato(b_freq, d=BEAT * 0.8), t_bar, gain=0.42, pan=-0.25)
    if bar % 2 == 1:
        add(music_buf, bassoon_staccato(b_freq * 1.5, d=BEAT * 0.8), t_bar + BEAT * 2.0, gain=0.35, pan=-0.25)
    
    # Harpsichord 16th-note mechanical running pattern
    for beat in range(4):
        for sub in range(2): # 8th notes
            t_note = t_bar + beat * BEAT + sub * (BEAT / 2.0)
            n_idx = (bar * 3 + beat * 2 + sub) % len(harpsi_notes)
            freq = harpsi_notes[n_idx]
            pan = 0.25 if sub == 0 else -0.25
            add(music_buf, harpsichord_pluck(freq, d=0.45), t_note, gain=0.32, pan=pan)

# Foley hits
add(foley_buf, paper_unroll(), 0.5, gain=0.6, pan=0.0)
add(foley_buf, pen_scratch(0.4), 1.8, gain=0.35, pan=-0.2)
add(foley_buf, pen_scratch(0.5), 3.2, gain=0.35, pan=0.2)

# Fig 1: Sliding box drawing
add(foley_buf, pen_scratch(0.6), 8.5, gain=0.4, pan=0.0)
add(foley_buf, wood_box_slide(), 11.0, gain=0.6, pan=-0.15)
add(foley_buf, compass_squeak(), 14.5, gain=0.35, pan=0.2)

# Fig 2: Chevalier Lens & Shutter
add(foley_buf, brass_click(), 19.8, gain=0.55, pan=0.2)
add(foley_buf, pen_scratch(0.5), 22.0, gain=0.35, pan=0.1)
add(foley_buf, brass_click(), 25.5, gain=0.5, pan=0.2)

# Fig 3: Optical ray-tracing & section
add(foley_buf, pen_scratch(0.7), 30.2, gain=0.4, pan=-0.2)
add(foley_buf, compass_squeak(), 34.0, gain=0.35, pan=0.1)

# Climax: Latent image appears on plate (t=42.0s)
add(foley_buf, celesta_bell(587.33, d=2.5), 41.8, gain=0.4, pan=0.0)

# Verdict: Stamp thud (t=50.2s)
add(foley_buf, stamp_thud(), 50.2, gain=0.95, pan=0.0)
add(foley_buf, pen_scratch(0.4), 52.5, gain=0.35, pan=0.2)

# Duck Music under VO
duck_env = np.ones(N, dtype=np.float32)
vo_envelope = np.abs(vo_buf[:, 0]) + np.abs(vo_buf[:, 1])
kernel_size = int(0.25 * SR)
kernel = np.ones(kernel_size, dtype=np.float32) / kernel_size
smoothed = np.convolve(vo_envelope, kernel, mode='same')
duck_mask = smoothed > 0.015
duck_env[duck_mask] = 0.28  # -11 dB ducking

music_buf[:, 0] *= duck_env
music_buf[:, 1] *= duck_env

raw_mix = music_buf * 0.78 + foley_buf * 0.85 + vo_buf * 1.05
raw_mix_path = os.path.join(OUT_DIR, "mix_raw.wav")
sf.write(raw_mix_path, raw_mix, SR, subtype='PCM_16')
print(f"Written raw mix to {raw_mix_path}")

# Master to EBU R128 (-14.0 LUFS)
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
