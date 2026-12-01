import os
import json
import numpy as np
import soundfile as sf
import subprocess

DIR = r"c:\Generate Video\projects\artcraft-swiss"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM  # 0.5s
E8 = BEAT / 2.0    # 0.25s
E16 = BEAT / 4.0   # 0.125s
BAR = BEAT * 4.0   # 2.0s

rng = np.random.default_rng(1961)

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

# ----------------- DRUMS -----------------
def synth_kick(vel=0.9):
    d = 0.28
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 110.0 * np.exp(-t / 0.035) + 48.0
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.08)
    click = noise(0.015) * env_exp(0.015, 0.003) * 0.4
    x = np.zeros(n)
    x[:len(click)] += click
    x += body
    return norm(x) * vel

def synth_snare(vel=0.7):
    d = 0.22
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    body = np.sin(2 * np.pi * 185.0 * t) * np.exp(-t / 0.03) * 0.5
    sn = noise(d) * np.exp(-t / 0.06) * 0.8
    x = body + sn
    return norm(x) * vel

def synth_hat(vel=0.4):
    d = 0.05
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    x = noise(d) * np.exp(-t / 0.012)
    x = np.diff(x, prepend=0)
    return norm(x) * vel

# ----------------- FOLEY -----------------
def type_clack(big=False):
    d = 0.12 if big else 0.07
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    metal = (0.5 * np.sin(2 * np.pi * 3400 * t) + 0.3 * np.sin(2 * np.pi * 5200 * t)) * env_exp(d, 0.008)
    wood = np.sin(2 * np.pi * (160 if big else 440) * t) * env_exp(d, 0.02)
    click = noise(d) * env_exp(d, 0.002) * 0.7
    return norm(metal + wood + click)

def knife_cut():
    d = 0.35
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sweep = np.sin(2 * np.pi * (1200 + 3800 * (t / d)**1.5) * t) * env_exp(d, 0.1) * 0.4
    snick_n = int(0.08 * SR)
    t_sn = np.linspace(0, 0.08, snick_n, endpoint=False)
    snick = np.sin(2 * np.pi * 4200 * t_sn) * env_exp(0.08, 0.01) * 0.8
    out = np.zeros(n)
    out[:len(sweep)] += sweep
    out[max(0, n - snick_n):] += snick[:min(snick_n, n)]
    return norm(out)

def paper_slap():
    d = 0.22
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    thud = np.sin(2 * np.pi * 115 * t) * env_exp(d, 0.035) * 0.7
    slap = noise(d) * env_exp(d, 0.008) * 0.5
    return norm(thud + slap)

def thunk_step():
    d = 0.14
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    thud = np.sin(2 * np.pi * 85 * t) * env_exp(d, 0.03) * 0.8
    click = noise(d) * env_exp(d, 0.004) * 0.3
    return norm(thud + click)

def orange_thump():
    d = 0.45
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    deep = np.sin(2 * np.pi * 58 * t * (1 - 0.2 * t)) * env_exp(d, 0.09) * 0.9
    return norm(deep)

def main():
    print("=== Generating Motorik Score & Foley Mix (60.0s with Hook) ===", flush=True)
    score = np.zeros((N, 2))
    foley = np.zeros((N, 2))
    
    kick_sample = synth_kick(0.85)
    snare_sample = synth_snare(0.65)
    hat_sample = synth_hat(0.35)
    
    # 1. Motorik Drums (120 BPM)
    for bar_idx in range(int(58.0 / BAR)):
        t_bar = bar_idx * BAR
        
        # Exception break during Act 4 MCP breakout (approx 36.0s to 39.0s)
        is_break = (36.0 <= t_bar <= 39.0)
        
        if is_break:
            for step in range(4):
                add(score, hat_sample, t_bar + step * BEAT, 0.25)
            continue
            
        add(score, kick_sample, t_bar + 0.0, 0.85)
        add(score, kick_sample, t_bar + 1.0, 0.80)
        add(score, kick_sample, t_bar + 1.25, 0.65)
        
        add(score, snare_sample, t_bar + 0.5, 0.70)
        add(score, snare_sample, t_bar + 1.5, 0.70)
        
        for step in range(8):
            vel = 0.45 if step % 2 == 0 else 0.30
            add(score, hat_sample, t_bar + step * E8, vel)
            
    # 2. Bass Pulse
    d_bass = 0.20
    n_bass = int(d_bass * SR)
    t_bass = np.linspace(0, d_bass, n_bass, endpoint=False)
    bass_note_A = np.sin(2 * np.pi * 110.0 * t_bass) * env_exp(d_bass, 0.05)
    bass_note_E = np.sin(2 * np.pi * 164.8 * t_bass) * env_exp(d_bass, 0.05)
    
    for bar_idx in range(int(58.0 / BAR)):
        t_bar = bar_idx * BAR
        if 36.0 <= t_bar <= 39.0:
            continue
        for step in range(8):
            note = bass_note_E if step == 7 else bass_note_A
            add(score, note, t_bar + step * E8, 0.45, pan=-0.1)

    # 3. Foley Events
    # Opening / Hook:
    add(foley, type_clack(True), 0.5, 0.5)
    add(foley, paper_slap(), 4.0, 0.4)
    add(foley, type_clack(), 8.0, 0.4)
    
    # Act 1: Buang Web Wrapper (t=13.5s)
    for i in range(4):
        add(foley, thunk_step(), 13.5 + i * 0.25, 0.5)
    add(foley, knife_cut(), 16.5, 0.6)
    add(foley, type_clack(True), 18.0, 0.45)
    
    # Act 2: Rekonstruksi Rust (t=21.5s)
    for i in range(4):
        add(foley, thunk_step(), 21.5 + i * 0.25, 0.5)
    for i in range(6):
        add(foley, paper_slap(), 23.5 + i * 0.5, 0.35)
    add(foley, type_clack(True), 28.5, 0.45)
    
    # Act 3: Otonomi AI via MCP (t=33.0s)
    for i in range(4):
        add(foley, thunk_step(), 33.0 + i * 0.25, 0.5)
    add(foley, orange_thump(), 38.5, 0.7)
    add(foley, type_clack(True), 40.5, 0.5)
    
    # Act 4: Nilai Utama & Matrix (t=44.5s)
    add(foley, type_clack(True), 44.5, 0.5)
    add(foley, type_clack(True), 47.5, 0.5)
    
    # Act 5: Outro & Signature (t=53.0s)
    add(foley, knife_cut(), 53.0, 0.6)
    add(foley, type_clack(True), 53.5, 0.5)
    add(foley, type_clack(), 55.5, 0.4)

    # 4. Voice-over Tracks & Ducking Envelope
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
            
        add(vo_track, data, t_start, 0.85)
        
        i_start = max(0, int((t_start - 0.1) * SR))
        i_end = min(N, int((t_start + len(data) / fs + 0.25) * SR))
        duck_env[i_start:i_end] = 0.32
        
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
    print("mix_raw.wav written. Mastering to -14.0 LUFS via ffmpeg loudnorm...", flush=True)
    
    cmd_master = (
        f'ffmpeg -y -i "{raw_wav}" -af '
        f'"loudnorm=I=-14:TP=-1.0:LRA=7" '
        f'-ar 48000 "{final_wav}"'
    )
    subprocess.run(cmd_master, shell=True, check=True)
    print(f"Mastering complete: {final_wav}", flush=True)

if __name__ == "__main__":
    main()
