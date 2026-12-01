import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\harddisk-color-coded"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 112.0
BEAT = 60.0 / BPM  # 0.5357s
BAR = BEAT * 4.0   # 2.1428s

rng = np.random.default_rng(7200)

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

# ----------------- FOLEY (PRECISION HDD MECHANISM) -----------------
def spindle_spinup(d=8.0):
    # 0 to 7,200 RPM (0 to 120 Hz fundamental)
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Ramp frequency from 20 Hz to 120 Hz
    f_inst = 20.0 + 100.0 * (t / d)**1.5
    phase = 2 * np.pi * np.cumsum(f_inst) / SR
    motor = (np.sin(phase) * 0.6 +
             np.sin(phase * 2) * 0.4 +
             np.sin(phase * 3) * 0.2 +
             np.sin(phase * 4) * 0.1)
    air = noise(d) * (0.1 + 0.3 * (t / d)**2)
    env = np.sin(np.pi * np.clip(t / 0.5, 0, 1) * 0.5)
    return norm((motor * 0.7 + air * 0.3) * env) * 0.45

def platter_steady_whirr(d=12.0):
    # Constant 120 Hz spindle motor with aerofoil air whisper
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f0 = 120.0
    hum = (np.sin(2 * np.pi * f0 * t) * 0.5 +
           np.sin(2 * np.pi * f0 * 2 * t) * 0.3 +
           np.sin(2 * np.pi * f0 * 3 * t) * 0.15)
    air_whisper = noise(d) * 0.25
    # Bandpass air whisper to 800 - 3500 Hz
    env = np.ones(n)
    ramp = int(0.3 * SR)
    env[:ramp] = np.linspace(0, 1, ramp)
    env[-ramp:] = np.linspace(1, 0, ramp)
    return norm((hum * 0.6 + air_whisper * 0.4) * env) * 0.35

def vcm_seek_burst(d=0.35):
    # Voice coil microsecond rapid seeks (rapid chatter clicks)
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    chatter = np.zeros(n)
    num_clicks = rng.integers(5, 12)
    for _ in range(num_clicks):
        c_pos = rng.integers(0, n - int(0.01 * SR))
        c_dur = rng.uniform(0.003, 0.008)
        cn = int(c_dur * SR)
        cf = rng.uniform(2800, 4800)
        ct = np.linspace(0, c_dur, cn, endpoint=False)
        click = np.sin(2 * np.pi * cf * ct) * env_exp(c_dur, 0.002)
        chatter[c_pos:c_pos+cn] += click
    return norm(chatter) * 0.4

def section_cut_swish(d=0.4):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    swish = noise(d) * np.sin(np.pi * t / d)**2 * np.sin(2 * np.pi * 3200 * t)
    return norm(swish) * 0.35

def magnetic_bit_pulse(d=0.8):
    # Deep electromagnetic flux inversion pulse at climax
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 55 * t) * env_exp(d, 0.2) * 0.9
    click = np.sin(2 * np.pi * 3500 * t) * env_exp(d, 0.005) * 0.5
    return norm(sub + click) * 0.5

# ----------------- SCORE (MALLET & PIZZICATO MINIMALISM) -----------------
# D major / B minor mallet percussion: D3=146.83, F#3=185.00, A3=220.00, B3=246.94, D4=293.66, E4=329.63, F#4=369.99, A4=440.00, B4=493.88, D5=587.33
def marimba_bar(freq, d=0.45):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = (np.sin(2 * np.pi * freq * t) * 1.0 +
            np.sin(2 * np.pi * freq * 3.0 * t) * 0.25 +
            np.sin(2 * np.pi * freq * 4.0 * t) * 0.1)
    env = env_exp(d, 0.12)
    thump = noise(d) * env_exp(d, 0.008) * 0.3
    return norm(wave * env + thump)

def vibraphone_tone(freq, d=2.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tremolo = 1.0 + 0.15 * np.sin(2 * np.pi * 4.5 * t)
    wave = np.sin(2 * np.pi * freq * t) * tremolo
    env = env_exp(d, 0.65)
    return norm(wave * env)

def cello_pizz(freq, d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = (np.sin(2 * np.pi * freq * t) * 1.0 +
            np.sin(2 * np.pi * freq * 2 * t) * 0.6 +
            np.sin(2 * np.pi * freq * 3 * t) * 0.3)
    env = env_exp(d, 0.22)
    return norm(wave * env)

def glock_bell(freq, d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wave = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.76 * t)
    env = env_exp(d, 0.45)
    return norm(wave * env)

print("Synthesizing Harddisk Mechanism score and foley...")
foley_track = np.zeros((N, 2), dtype=np.float32)
music_track = np.zeros((N, 2), dtype=np.float32)

# Foley: Spindle spinup at opening
add(foley_track, spindle_spinup(7.5), 1.0, gain=0.65, pan=0.0)
add(foley_track, section_cut_swish(0.4), 8.5, gain=0.6, pan=-0.2)

# Steady platter whirr across the film
add(foley_track, platter_steady_whirr(15.0), 8.0, gain=0.45, pan=0.0)
add(foley_track, platter_steady_whirr(15.0), 22.0, gain=0.45, pan=0.0)
add(foley_track, platter_steady_whirr(15.0), 36.0, gain=0.40, pan=0.0)
add(foley_track, platter_steady_whirr(12.0), 48.0, gain=0.40, pan=0.0)

# Voice coil seek bursts during System 2
vcm_times = [23.5, 24.2, 25.1, 26.5, 27.8, 29.0, 30.5, 31.8, 33.0, 36.5, 38.0, 40.5]
for vt in vcm_times:
    add(foley_track, vcm_seek_burst(rng.uniform(0.2, 0.38)), vt, gain=0.55, pan=0.25)

# Magnetic bit pulse at climax (t=48.0s)
add(foley_track, magnetic_bit_pulse(1.2), 48.0, gain=0.85, pan=0.0)

# Score placement
freqs = {
    'D3': 146.83, 'F#3': 185.00, 'A3': 220.00, 'B3': 246.94,
    'D4': 293.66, 'E4': 329.63, 'F#4': 369.99, 'A4': 440.00,
    'B4': 493.88, 'C#5': 554.37, 'D5': 587.33, 'F#5': 739.99, 'A5': 880.00
}

# Marimba ostinato pulses
marimba_seq = ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'B4', 'A4', 'F#4', 'E4', 'F#4', 'A4']
for rep in range(18):
    t_bar = rep * BAR + 0.8
    if t_bar < 44.0:
        for s_idx, note in enumerate(marimba_seq):
            t_note = t_bar + s_idx * (BEAT * 0.333)
            if t_note < 44.0:
                f_n = freqs.get(note, 293.66)
                add(music_track, marimba_bar(f_n, 0.28), t_note, gain=0.38, pan=rng.uniform(-0.25, 0.25))

# Cello pizzicato walking downbeats
pizz_notes = ['D3', 'B3', 'G3', 'A3']
for bar_idx in range(20):
    t_b = bar_idx * BAR + 0.8
    if t_b < 44.0:
        p_note = freqs.get(pizz_notes[bar_idx % 4], 146.83)
        add(music_track, cello_pizz(p_note, 0.65), t_b, gain=0.55, pan=-0.2)

# Dye accent bells (Glockenspiel)
add(music_track, glock_bell(freqs['D5'], 1.2), 11.5, gain=0.7, pan=-0.1) # System 1 (Yellow)
add(music_track, glock_bell(freqs['F#5'], 1.2), 23.0, gain=0.7, pan=0.2)  # System 2 (Green)
add(music_track, glock_bell(freqs['A5'], 1.4), 35.0, gain=0.75, pan=-0.2) # System 3 (Violet)

# CLIMAX (44.5s - 52.0s): Pure Slow-Motion Wonder
# Luminous vibraphone sustained chord ringing out in the quiet
add(music_track, vibraphone_tone(freqs['D4'], 6.5), 45.0, gain=0.65, pan=-0.2)
add(music_track, vibraphone_tone(freqs['F#4'], 6.0), 45.3, gain=0.65, pan=0.2)
add(music_track, vibraphone_tone(freqs['A4'], 5.8), 45.6, gain=0.60, pan=0.0)
add(music_track, vibraphone_tone(freqs['D5'], 5.5), 46.0, gain=0.70, pan=0.1)
add(music_track, glock_bell(freqs['F#5'], 2.5), 48.2, gain=0.85, pan=0.0) # Bell when bit flips!

# Outro chords (52.0s - 59.5s)
add(music_track, cello_pizz(freqs['D3'], 1.2), 52.2, gain=0.6, pan=-0.1)
add(music_track, vibraphone_tone(freqs['D4'], 4.5), 52.5, gain=0.55, pan=0.0)
add(music_track, glock_bell(freqs['D5'], 2.5), 53.0, gain=0.6, pan=0.1)
add(music_track, glock_bell(freqs['A4'], 3.0), 55.5, gain=0.5, pan=-0.1)

print("Score and foley synthesized.")

def mix_with_voices():
    cues_file = os.path.join(DIR, "cues.json")
    if not os.path.exists(cues_file):
        print("cues.json not ready.")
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
        
        # Apply ducking around voice (music drops to 0.32x, foley to 0.55x)
        d_start = max(0, int((t_start - 0.25) * SR))
        d_end = min(N, int((c["end"] + 0.35) * SR))
        ducking[d_start:d_end] = 0.32
        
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
    
    # Master to -14.0 LUFS with EBU R128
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
