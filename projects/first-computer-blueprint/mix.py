import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\first-computer-blueprint"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 108.0
BEAT = 60.0 / BPM  # 0.5555s
BAR = BEAT * 4.0   # 2.222s

rng = np.random.default_rng(1943)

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

# ----------------- FOLEY (BLUEPRINT & COLOSSUS COMPUTING) -----------------
def paper_unroll():
    d = 0.85
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    rustle = noise(d) * np.sin(np.pi * t / d)**2 * 0.4
    snap = np.sin(2 * np.pi * 320 * t) * env_exp(d, 0.03) * 0.7
    return norm(rustle + snap)

def pen_scratch(d=0.35):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    grain = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 3800 * t))
    env = np.sin(np.pi * t / d)**1.5
    return norm(grain * env) * 0.28

def tape_spool_flutter(d=1.5):
    # 5,000 characters/second paper tape spool flutter & wind whirr
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tape_flutter = noise(d) * (0.4 + 0.6 * np.sin(2 * np.pi * 83.3 * t)**2) # 83.3 Hz frame sprocket
    pulley_whirr = np.sin(2 * np.pi * 420 * t) * 0.2 + np.sin(2 * np.pi * 840 * t) * 0.1
    env = np.ones(n)
    ramp = int(0.15 * SR)
    env[:ramp] = np.linspace(0, 1, ramp)
    env[-ramp:] = np.linspace(1, 0, ramp)
    return norm((tape_flutter * 0.7 + pulley_whirr * 0.3) * env) * 0.35

def photocell_tick():
    # Selenium photocell reading sprocket holes
    d = 0.02
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    pulse = np.sin(2 * np.pi * 4800 * t) * env_exp(d, 0.003)
    return norm(pulse) * 0.18

def valve_hum(d=4.0):
    # 6.3V heater filament hum and thermal glass ping
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    hum = (np.sin(2 * np.pi * 50 * t) * 0.6 +
           np.sin(2 * np.pi * 100 * t) * 0.3 +
           np.sin(2 * np.pi * 150 * t) * 0.1)
    ping = np.sin(2 * np.pi * 6200 * t) * env_exp(d, 0.01) * 0.3
    env = np.sin(np.pi * t / d)**0.5
    return norm((hum + ping) * env) * 0.22

def teleprinter_clack():
    # Creed teleprinter mechanical hammer clack
    d = 0.08
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    impact = np.sin(2 * np.pi * 1400 * t) * env_exp(d, 0.008)
    rebound = noise(d) * env_exp(d, 0.02) * 0.5
    return norm(impact + rebound) * 0.35

def stamp_thud():
    # Red rubber stamp "TOP SECRET // ULTRA" landing with heavy desk thump
    d = 0.6
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 65 * t) * env_exp(d, 0.14) * 0.95
    thud = np.sin(2 * np.pi * 210 * t) * env_exp(d, 0.04) * 0.7
    paper_whack = noise(d) * env_exp(d, 0.015) * 0.6
    return norm(sub + thud + paper_whack)

# ----------------- CONTRAPUNTAL BAROQUE CRYPTANALYSIS SCORE -----------------
def harpsichord_note(freq, d=0.45):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = (np.sin(2 * np.pi * freq * t) * 1.0 +
            np.sin(2 * np.pi * freq * 2 * t) * 0.7 +
            np.sin(2 * np.pi * freq * 3 * t) * 0.45 +
            np.sin(2 * np.pi * freq * 4 * t) * 0.3 +
            np.sin(2 * np.pi * freq * 5 * t) * 0.2)
    env = env_exp(d, 0.18)
    pluck = noise(d) * env_exp(d, 0.006) * 0.35
    return norm(wave * env + pluck)

def bassoon_staccato(freq, d=0.28):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = (np.sin(2 * np.pi * freq * t) * 1.0 +
            np.sin(2 * np.pi * freq * 2 * t) * 0.5 +
            np.sin(2 * np.pi * freq * 3 * t) * 0.8 +
            np.sin(2 * np.pi * freq * 4 * t) * 0.2 +
            np.sin(2 * np.pi * freq * 5 * t) * 0.4)
    env = np.sin(np.pi * np.clip(t / 0.03, 0, 1) * 0.5) * env_exp(d, 0.10)
    return norm(wave * env)

def celesta_bell(freq, d=0.9):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.756 * t)
    env = env_exp(d, 0.35)
    return norm(wave * env)

def strings_swell(freq, d=3.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    vib = 1.0 + 0.006 * np.sin(2 * np.pi * 5.2 * t)
    wave = (np.sin(2 * np.pi * freq * vib * t) +
            0.5 * np.sin(2 * np.pi * freq * 2 * vib * t) +
            0.25 * np.sin(2 * np.pi * freq * 3 * vib * t))
    env = np.sin(np.pi * t / d)**1.2
    return norm(wave * env)

print("Synthesizing Colossus score and foley layers...")
foley_track = np.zeros((N, 2), dtype=np.float32)
music_track = np.zeros((N, 2), dtype=np.float32)

# 1. Foley Placement
add(foley_track, paper_unroll(), 0.3, gain=0.85, pan=-0.1)

# Drawing pen scratches
scratch_times = [
    0.8, 1.4, 2.1, 3.2, 5.0, 6.2, 7.8,
    11.2, 12.8, 14.5, 16.0, 18.2,
    21.0, 22.4, 24.2, 26.0, 28.1,
    31.2, 33.0, 35.2, 37.4, 38.8
]
for st in scratch_times:
    dur_sc = rng.uniform(0.2, 0.45)
    add(foley_track, pen_scratch(dur_sc), st, gain=0.65, pan=rng.uniform(-0.3, 0.3))

# High-speed tape spools during FIG. 1
for t_tape in [11.5, 14.0, 16.5, 18.5]:
    add(foley_track, tape_spool_flutter(2.2), t_tape, gain=0.55, pan=-0.2)
    for p_tick in np.linspace(t_tape, t_tape + 2.0, 12):
        add(foley_track, photocell_tick(), p_tick, gain=0.4, pan=-0.15)

# Vacuum tube hum during FIG. 2 & Climax
add(foley_track, valve_hum(5.0), 24.5, gain=0.6, pan=0.2)
add(foley_track, valve_hum(7.5), 44.5, gain=0.85, pan=0.0) # Warm cathode hum at climax!

# Creed teleprinter clack-clacks during FIG. 3
for t_clack in [36.0, 36.3, 36.6, 37.1, 38.0, 38.4, 39.2, 40.0, 40.5, 41.2, 42.0, 42.5]:
    add(foley_track, teleprinter_clack(), t_clack, gain=0.6, pan=0.25)

# Red stamp thump at t=51.8s
add(foley_track, stamp_thud(), 51.8, gain=1.4, pan=0.1)

# 2. Contrapuntal Music Placement
# D minor scale frequencies: D3=146.83, E3=164.81, F3=174.61, G3=196.00, A3=220.00, Bb3=233.08, C#4=277.18, D4=293.66, E4=329.63, F4=349.23, A4=440.00
# D major (climax): D3, F#3=185.00, A3, D4, F#4=369.99, A4
freqs_dmin = {
    'D2': 73.42, 'A2': 110.00, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
    'A3': 220.00, 'Bb3': 233.08, 'C#4': 277.18, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
    'G4': 392.00, 'A4': 440.00, 'Bb4': 466.16, 'C#5': 554.37, 'D5': 587.33
}

# Bassoon walking bass line (staccato pulses)
bass_pattern = ['D3', 'D3', 'F3', 'D3', 'G3', 'D3', 'A3', 'D3', 'Bb3', 'A3', 'G3', 'F3', 'E3', 'A2', 'D3', 'A2']
for i, note in enumerate(bass_pattern * 6):
    t_note = 0.5 + i * (BEAT * 0.5)
    if t_note < 40.0:
        f_note = freqs_dmin.get(note, 146.83)
        add(music_track, bassoon_staccato(f_note, 0.25), t_note, gain=0.45, pan=-0.25)

# Harpsichord algorithmic arpeggios
harps_pattern = [
    ('D4', 0.0), ('F4', 0.25), ('A4', 0.5), ('D5', 0.75),
    ('C#5', 1.0), ('A4', 1.25), ('F4', 1.5), ('E4', 1.75),
    ('D4', 2.0), ('G4', 2.25), ('Bb4', 2.5), ('D5', 2.75),
    ('A4', 3.0), ('F4', 3.25), ('E4', 3.5), ('C#4', 3.75)
]
for rep in range(10):
    t_bar = rep * BAR + 0.5
    if t_bar < 40.0:
        for note, offset in harps_pattern:
            t_note = t_bar + offset * BEAT
            if t_note < 40.0:
                f_note = freqs_dmin.get(note, 293.66)
                add(music_track, harpsichord_note(f_note, 0.35), t_note, gain=0.38, pan=0.2)

# Celesta bell accents on downbeats
for i in range(18):
    t_bar = i * BAR + 0.5
    if t_bar < 40.0:
        bell_note = 'D5' if i % 2 == 0 else 'A4'
        add(music_track, celesta_bell(freqs_dmin[bell_note], 0.9), t_bar, gain=0.45, pan=0.1)

# CLIMAX (44.5s - 51.5s): Luminous D Major Resolution (No Voice, Pure Triumph)
# D Major chord: D4 (293.66), F#4 (369.99), A4 (440.00), D5 (587.33)
add(music_track, strings_swell(146.83, 7.5), 44.5, gain=0.75, pan=0.0) # Low D3
add(music_track, strings_swell(293.66, 7.0), 44.8, gain=0.65, pan=-0.2) # D4
add(music_track, strings_swell(369.99, 6.8), 45.0, gain=0.65, pan=0.2)  # F#4
add(music_track, strings_swell(440.00, 6.5), 45.2, gain=0.60, pan=-0.1) # A4
add(music_track, celesta_bell(587.33, 2.5), 45.5, gain=0.85, pan=0.0)   # D5 chime
add(music_track, celesta_bell(739.99, 2.2), 47.0, gain=0.75, pan=0.15)  # F#5 chime
add(music_track, celesta_bell(880.00, 2.8), 49.0, gain=0.90, pan=0.0)   # A5 chime

# Outro resolution chords (52.0s - 59.5s)
add(music_track, strings_swell(146.83, 6.0), 52.0, gain=0.55, pan=0.0)
add(music_track, celesta_bell(587.33, 2.5), 52.2, gain=0.70, pan=0.1)
add(music_track, celesta_bell(440.00, 3.5), 55.0, gain=0.55, pan=-0.1)

print("Score and foley synthesized successfully.")

def mix_with_voices():
    cues_file = os.path.join(DIR, "cues.json")
    if not os.path.exists(cues_file):
        print("cues.json not ready yet.")
        return False
        
    with open(cues_file, "r", encoding="utf-8") as f:
        cues = json.load(f)
        
    voice_track = np.zeros((N, 2), dtype=np.float32)
    ducking = np.ones(N, dtype=np.float32)
    
    for c in cues:
        vid = c["id"]
        v_wav = os.path.join(DIR, "voices", f"{vid}.wav")
        if not os.path.exists(v_wav):
            print(f"Voice file {v_wav} not found!")
            return False
        data, fs = sf.read(v_wav)
        if data.ndim == 1:
            data = np.column_stack([data, data])
            
        t_start = c["start"]
        i0 = int(t_start * SR)
        L = min(len(data), N - i0)
        voice_track[i0:i0+L] += data[:L] * 0.95
        
        # Apply ducking around voice (music drops to 0.35x, foley to 0.55x)
        d_start = max(0, int((t_start - 0.25) * SR))
        d_end = min(N, int((c["end"] + 0.35) * SR))
        ducking[d_start:d_end] = 0.35
        
    # Smooth ducking envelope
    kernel_size = int(0.2 * SR)
    kernel = np.ones(kernel_size) / kernel_size
    ducking_smooth = np.convolve(ducking, kernel, mode='same')
    ducking_smooth = np.column_stack([ducking_smooth, ducking_smooth])
    
    # Combined mix
    final_mix = voice_track + (music_track * ducking_smooth) + (foley_track * (0.55 + 0.45 * ducking_smooth))
    
    # Save intermediate mix
    raw_mix_path = os.path.join(OUT_DIR, "raw_mix.wav")
    sf.write(raw_mix_path, final_mix, SR, subtype='PCM_16')
    print(f"Saved raw mix: {raw_mix_path}")
    
    # Master to -14.0 LUFS with EBU R128 via ffmpeg loudnorm
    master_path = os.path.join(OUT_DIR, "mix.wav")
    print("Mastering audio to -14.0 LUFS...")
    cmd = [
        "ffmpeg", "-y", "-i", raw_mix_path,
        "-af", "loudnorm=I=-14:LRA=7:tp=-1.0",
        "-ar", "48000",
        master_path
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    print(f"=== Audio Mastered to -14.0 LUFS: {master_path} ===")
    return True

if __name__ == "__main__":
    mix_with_voices()
