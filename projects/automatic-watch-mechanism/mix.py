import os
import json
import numpy as np
import soundfile as sf
import scipy.signal
import subprocess

DIR = r"c:\Generate Video\projects\automatic-watch-mechanism"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 112.0
BEAT = 60.0 / BPM  # 0.5357s
BAR = BEAT * 4.0   # 2.1428s

rng = np.random.default_rng(21600)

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

# ----------------- FOLEY (PRECISION HOROLOGICAL SOUNDS) -----------------
def watch_tick_click(pitch=3800.0, d=0.018):
    # A triple-transient micro click: unlock (high click), impulse (ping), drop (thud)
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * pitch * t) * np.exp(-t / 0.0025)
    sig += 0.6 * np.sin(2 * np.pi * (pitch * 1.6) * t) * np.exp(-t / 0.0015)
    sig += 0.3 * noise(d) * np.exp(-t / 0.004)
    return norm(sig, 0.45)

def macro_ruby_lock(d=0.35):
    # Climax slow-motion 1/50x ruby impact: deep resonant metallic clack with acoustic tail
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 520.0 * t) * np.exp(-t / 0.08)
    sig += 0.8 * np.sin(2 * np.pi * 1240.0 * t) * np.exp(-t / 0.04)
    sig += 0.5 * np.sin(2 * np.pi * 2800.0 * t) * np.exp(-t / 0.02)
    sig += 0.4 * noise(d) * np.exp(-t / 0.015)
    return norm(sig, 0.9)

def rotor_bearing_whir(d=3.0):
    # Miniature ball-bearing smooth whir when rotor swings
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    n_sig = noise(d)
    b, a = scipy.signal.butter(3, [400 / (SR/2), 2200 / (SR/2)], btype='band')
    filtered = scipy.signal.lfilter(b, a, n_sig)
    env = np.sin(np.pi * t / d)**2
    return filtered * env * 0.25

def reverser_ratchet(d=2.0, rate=14.0):
    # Micro ratchet clicks from reverser winding wheels
    n = int(d * SR)
    out = np.zeros(n)
    dt = 1.0 / rate
    curr_t = 0.0
    while curr_t < d:
        idx = int(curr_t * SR)
        click = watch_tick_click(pitch=4800.0, d=0.01) * 0.3
        L = min(len(click), n - idx)
        if L > 0:
            out[idx:idx+L] += click[:L]
        curr_t += dt
    return out

def section_cut_swish(d=0.6):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = noise(d)
    b, a = scipy.signal.butter(2, [1200 / (SR/2), 6500 / (SR/2)], btype='band')
    filtered = scipy.signal.lfilter(b, a, sig)
    env = np.sin(np.pi * t / d)**1.5
    return filtered * env * 0.35

# ----------------- INSTRUMENTS (HARP, MARIMBA, VIBES, CELLO) -----------------
def synth_harp(f, d=2.0):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7)
    sig += 0.35 * np.sin(2 * np.pi * (2 * f) * t) * np.exp(-t / 0.45)
    sig += 0.15 * np.sin(2 * np.pi * (3 * f) * t) * np.exp(-t / 0.25)
    return norm(sig, 0.4)

def synth_marimba(f, d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.22)
    sig += 0.25 * np.sin(2 * np.pi * (3 * f) * t) * np.exp(-t / 0.08)
    return norm(sig, 0.5)

def synth_vibraphone(f, d=3.0):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tremolo = 1.0 + 0.15 * np.sin(2 * np.pi * 5.2 * t)
    sig = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.5) * tremolo
    sig += 0.2 * np.sin(2 * np.pi * (2 * f) * t) * np.exp(-t / 0.9)
    return norm(sig, 0.4)

def synth_cello(f, d=1.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.6)
    sig += 0.4 * np.sin(2 * np.pi * (2 * f) * t) * np.exp(-t / 0.4)
    sig += 0.2 * np.sin(2 * np.pi * (3 * f) * t) * np.exp(-t / 0.25)
    return norm(sig, 0.6)

def generate_mix():
    print("Building horological foley and acoustic chamber score...")
    mix = np.zeros((N, 2), dtype=np.float32)
    
    # 1. Foley Layer
    # Continuous watch ticking at 6 beats/sec (21,600 bph)
    # Active from 0.0s to 43.5s, and 51.5s to 60.0s
    tick_sound_1 = watch_tick_click(pitch=3600.0)
    tick_sound_2 = watch_tick_click(pitch=4100.0)
    
    # Normal ticking
    t_tick = 0.0
    step = 1.0 / 6.0 # 6 beats per sec
    tick_count = 0
    while t_tick < 60.0:
        if (0.0 <= t_tick <= 43.5) or (51.5 <= t_tick <= 59.5):
            s = tick_sound_1 if (tick_count % 2 == 0) else tick_sound_2
            add(mix, s, t_tick, gain=0.28, pan=0.05 if (tick_count % 2 == 0) else -0.05)
        tick_count += 1
        t_tick += step
        
    # Section cut at 7.0s
    add(mix, section_cut_swish(), 7.0, gain=0.7, pan=0.0)
    
    # Rotor bearing swish at 10.5s and 15.0s
    add(mix, rotor_bearing_whir(3.2), 10.5, gain=0.45, pan=-0.2)
    add(mix, rotor_bearing_whir(2.8), 15.0, gain=0.40, pan=0.2)
    
    # Reverser ratchet clicks at 12.5s and 17.5s
    add(mix, reverser_ratchet(2.5, rate=16.0), 12.5, gain=0.35, pan=0.1)
    add(mix, reverser_ratchet(2.0, rate=18.0), 17.5, gain=0.35, pan=-0.1)
    
    # Gear train high speed buzz at 25.0s - 32.0s
    n_buzz = int(7.0 * SR)
    t_b = np.linspace(0, 7.0, n_buzz, endpoint=False)
    buzz = 0.12 * np.sin(2 * np.pi * 720.0 * t_b) * (1.0 + 0.3 * np.sin(2 * np.pi * 6.0 * t_b))
    add(mix, buzz, 25.0, gain=0.25, pan=0.0)
    
    # CLIMAX (44.0s - 51.5s): Slow-motion 1/50x
    # Slowed bass ticks at 44.5s, 46.2s
    slow_tick = watch_tick_click(pitch=850.0, d=0.1)
    add(mix, slow_tick, 44.5, gain=0.4, pan=-0.1)
    add(mix, slow_tick, 46.2, gain=0.45, pan=0.1)
    
    # THE MONUMENTAL RUBY LOCK CLACK at 48.0s
    add(mix, macro_ruby_lock(0.4), 48.0, gain=1.0, pan=0.0)
    
    # Post-climax recovery tick at 50.0s
    add(mix, watch_tick_click(pitch=2200.0, d=0.04), 50.0, gain=0.5, pan=0.0)
    
    # 2. Musical Score Layer
    # Progression: D major (D - Bm - G - A)
    # Chord frequencies
    d_major = [146.83, 220.00, 293.66, 369.99, 440.00, 587.33] # D3, A3, D4, F#4, A4, D5
    bm = [123.47, 220.00, 293.66, 369.99, 493.88]             # B2, A3, D4, F#4, B4
    g_major = [98.00, 196.00, 293.66, 392.00, 493.88]          # G2, G3, D4, G4, B4
    a_major = [110.00, 220.00, 329.63, 440.00, 554.37]         # A2, A3, E4, A4, C#5
    
    chords = [d_major, bm, g_major, a_major]
    
    # Play gentle chamber acoustic accompaniment
    for bar in range(28):
        t_bar = bar * BAR
        if t_bar >= 59.0:
            break
            
        chord = chords[bar % 4]
        
        # In climax (43.0s - 51.0s), music is muted / silenced
        if 42.5 <= t_bar <= 50.5:
            continue
            
        # Cello on beat 1
        root = chord[0]
        add(mix, synth_cello(root, d=BAR*0.9), t_bar, gain=0.35, pan=-0.15)
        
        # Harp broken arpeggios on quarter notes
        for b in range(4):
            t_beat = t_bar + b * BEAT
            note = chord[(b + 1) % len(chord)]
            add(mix, synth_harp(note, d=1.2), t_beat, gain=0.25, pan=0.2)
            
        # Color cue rings:
        # Amber (10.0s): Vibraphone high D5
        if abs(t_bar - 10.7) < 1.0:
            add(mix, synth_vibraphone(587.33, d=2.5), 10.8, gain=0.45, pan=-0.2)
            
        # Green (22.0s): Marimba run
        if abs(t_bar - 21.4) < 1.0:
            add(mix, synth_marimba(369.99, d=0.8), 22.0, gain=0.4, pan=0.1)
            add(mix, synth_marimba(440.00, d=0.8), 22.3, gain=0.4, pan=0.2)
            add(mix, synth_marimba(587.33, d=1.2), 22.6, gain=0.45, pan=0.3)
            
        # Violet (33.0s): Vibraphone F#5 chime
        if abs(t_bar - 32.1) < 1.0:
            add(mix, synth_vibraphone(739.99, d=3.0), 33.2, gain=0.45, pan=-0.1)
            
    # Resolution chord at 52.0s to 58.0s
    add(mix, synth_cello(146.83, d=5.0), 52.0, gain=0.45, pan=0.0)
    add(mix, synth_vibraphone(293.66, d=5.0), 52.0, gain=0.4, pan=-0.2)
    add(mix, synth_vibraphone(369.99, d=5.0), 52.2, gain=0.4, pan=0.0)
    add(mix, synth_vibraphone(440.00, d=5.0), 52.4, gain=0.4, pan=0.2)
    
    # 3. Voice Ducking and Assembly
    print("Ducking score under narration and mixing voices...")
    with open(os.path.join(DIR, "cues.json"), "r", encoding="utf-8") as f:
        cues = json.load(f)
        
    ducking = np.ones(N, dtype=np.float32)
    for c in cues:
        i0 = max(0, int((c["start"] - 0.25) * SR))
        i1 = min(N, int((c["end"] + 0.35) * SR))
        ducking[i0:i1] = 0.25 # -12 dB ducking
        
    # Smooth ducking envelope with FFT convolution (0.05s)
    kernel_len = int(0.2 * SR)
    kernel = np.hanning(kernel_len)
    kernel /= np.sum(kernel)
    ducking = scipy.signal.fftconvolve(ducking, kernel, mode='same')
    
    mix[:, 0] *= ducking
    mix[:, 1] *= ducking
    
    # Add narration voice lines
    for c in cues:
        wav_path = os.path.join(DIR, "voices", f"{c['id']}.wav")
        v_data, v_sr = sf.read(wav_path)
        if v_sr != SR:
            raise ValueError(f"Sample rate mismatch for {wav_path}: {v_sr} != {SR}")
        add(mix, v_data, c["start"], gain=1.1, pan=0.0)
        
    raw_path = os.path.join(OUT_DIR, "mix_raw.wav")
    sf.write(raw_path, mix, SR)
    print(f"Raw mix saved: {raw_path}")
    
    # 4. Mastering to -14.0 LUFS via ffmpeg loudnorm
    master_path = os.path.join(OUT_DIR, "mix.wav")
    print("Mastering mix to -14.0 LUFS with ffmpeg loudnorm...")
    cmd = [
        "ffmpeg", "-y", "-i", raw_path,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=7",
        "-ar", "48000",
        master_path
    ]
    subprocess.run(cmd, check=True)
    print(f"Mastered audio ready: {master_path}")

if __name__ == "__main__":
    generate_mix()
