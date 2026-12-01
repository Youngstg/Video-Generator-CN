import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\esp32-teardown"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 69.0
N = int(DUR * SR)
BPM = 96.0
BEAT = 60.0 / BPM  # 0.625s
BAR = BEAT * 4.0   # 2.5s

rng = np.random.default_rng(2024)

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

# ----------------- FOLEY (TEARDOWN MATERIALS) -----------------
def airy_lift(d=0.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Bandpass sweep
    w = noise(d) * np.sin(np.pi * t / d)**2
    return norm(w) * 0.4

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

def mechanical_thud():
    d = 0.45
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f0 = np.sin(2 * np.pi * 65 * t * (1 - 0.25 * t)) * env_exp(d, 0.08)
    f1 = np.sin(2 * np.pi * 170 * t) * env_exp(d, 0.03) * 0.6
    click = noise(d) * env_exp(d, 0.005) * 0.5
    return norm(f0 + f1 + click)

def pen_hiss(d=0.25):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    return norm(noise(d) * np.sin(np.pi * t / d)**2) * 0.3

# ----------------- SCORE (TUNED MALLETS & BASS) -----------------
def synth_marimba(f, vel=0.7):
    d = 0.35
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    fund = np.sin(2 * np.pi * f * t) * env_exp(d, 0.04)
    over = np.sin(2 * np.pi * f * 4 * t) * env_exp(d, 0.006) * 0.2
    return norm(fund + over) * vel

def synth_bass(f, vel=0.75):
    d = 0.5
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    fund = np.sin(2 * np.pi * f * t) * env_exp(d, 0.12)
    harm = np.sin(2 * np.pi * f * 2 * t) * env_exp(d, 0.06) * 0.3
    return norm(fund + harm) * vel

def main():
    print("=== Generating ESP32 Teardown Audio Score & Foley ===", flush=True)
    score = np.zeros((N, 2))
    foley = np.zeros((N, 2))
    
    # D minor / D Dorian mallet progression: D3, F3, G3, A3
    scale = [146.83, 174.61, 196.00, 220.00, 261.63, 293.66]
    
    # 1. Mallet Arpeggio & Bass
    for bar_idx in range(int(66.0 / BAR)):
        t_bar = bar_idx * BAR
        
        # Near silence at t=12.0s to 13.5s (before shield can lift)
        # and t=48.5s to 50.0s (before mechanical closing)
        if (12.0 <= t_bar <= 13.5) or (48.5 <= t_bar <= 50.0):
            continue
            
        # Bass on beat 1 and 3
        root = 73.42 if (bar_idx % 4 < 2) else 65.41  # D2 or C2
        add(score, synth_bass(root, 0.8), t_bar + 0.0, pan=-0.1)
        add(score, synth_bass(root * 1.5, 0.6), t_bar + BEAT * 2, pan=-0.1)
        
        # Mallet 8th-note pattern
        for step in range(4):
            note_f = scale[(bar_idx * 2 + step) % len(scale)]
            add(score, synth_marimba(note_f, 0.55), t_bar + step * BEAT, pan=0.15 * (step % 2 - 0.5))

    # 2. Teardown Foley Events
    # Touch & Hook:
    add(foley, board_tap(), 1.0, 0.4)
    add(foley, lead_tick(), 4.5, 0.3)
    
    # Layer 1: RF Shield Can Lift (t=13.5s)
    add(foley, airy_lift(0.6), 13.2, 0.6)
    add(foley, metallic_ring(), 13.8, 0.5)
    add(foley, lead_tick(), 15.0, 0.4)
    
    # Layer 2: Macro Dive & Silicon Chips (t=25.5s)
    add(foley, airy_lift(0.4), 25.3, 0.5)
    add(foley, lead_tick(), 27.0, 0.4)  # ESP32 SoC
    add(foley, lead_tick(), 30.5, 0.4)  # Flash
    add(foley, lead_tick(), 34.0, 0.4)  # Crystal
    
    # Layer 3: MIFA Antenna & PCB (t=40.0s)
    add(foley, board_tap(), 40.2, 0.5)
    add(foley, lead_tick(), 42.0, 0.4)
    
    # Layer 4: Closing Snap & Dimensions (t=50.0s)
    add(foley, airy_lift(0.3), 49.8, 0.5)
    add(foley, mechanical_thud(), 50.3, 0.8) # Solid module snap
    add(foley, pen_hiss(0.3), 52.0, 0.4)    # Length dimension
    add(foley, pen_hiss(0.3), 54.0, 0.4)    # Width dimension
    add(foley, pen_hiss(0.3), 56.0, 0.4)    # Height dimension
    
    # Outro (t=61.5s)
    add(foley, metallic_ring(), 61.5, 0.4)
    add(foley, board_tap(), 64.0, 0.4)

    # 3. Voice-over Tracks & Ducking
    cues = json.load(open(os.path.join(DIR, "lines.json")))
    vo_track = np.zeros((N, 2))
    duck_env = np.ones(N)
    
    for item in cues:
        vid = item["id"]
        t_start = item["t"]
        wav_path = os.path.join(DIR, "voices", f"{vid}.wav")
        if not os.path.exists(wav_path):
            print(f"Warning: {wav_path} missing!", flush=True)
            continue
        data, fs = sf.read(wav_path)
        if data.ndim == 1:
            data = np.column_stack([data, data])
            
        add(vo_track, data, t_start, 0.88)
        
        i_start = max(0, int((t_start - 0.1) * SR))
        i_end = min(N, int((t_start + len(data) / fs + 0.25) * SR))
        duck_env[i_start:i_end] = 0.35
        
    from scipy.ndimage import gaussian_filter1d
    duck_env = gaussian_filter1d(duck_env, sigma=int(0.08 * SR))
    score[:, 0] *= duck_env
    score[:, 1] *= duck_env
    
    combined = score + foley + vo_track
    peak = np.max(np.abs(combined))
    if peak > 0.98:
        combined = combined * (0.95 / peak)
        
    raw_wav = os.path.join(OUT_DIR, "mix_raw.wav")
    final_wav = os.path.join(OUT_DIR, "mix.wav")
    sf.write(raw_wav, combined, SR)
    print("mix_raw.wav written. Mastering to -14.0 LUFS...", flush=True)
    
    cmd_master = (
        f'ffmpeg -y -i "{raw_wav}" -af '
        f'"loudnorm=I=-14:TP=-1.0:LRA=7" '
        f'-ar 48000 "{final_wav}"'
    )
    subprocess.run(cmd_master, shell=True, check=True)
    print(f"Mastering complete: {final_wav}", flush=True)

if __name__ == "__main__":
    main()
