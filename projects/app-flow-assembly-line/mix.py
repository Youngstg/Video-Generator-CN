import os
import json
import wave
import numpy as np
import scipy.signal
import subprocess

DIR = r"c:\Generate Video\projects\app-flow-assembly-line"
OUT_DIR = os.path.join(DIR, "out")
VOICES_DIR = os.path.join(DIR, "voices")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM   # 0.500s

rng = np.random.default_rng(98765)

def write_wav(path, arr, sr=48000):
    arr_clipped = np.clip(arr, -1.0, 1.0)
    int_data = (arr_clipped * 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(int_data.tobytes())

def read_wav(path):
    with wave.open(path, "rb") as wf:
        nch = wf.getnchannels()
        sw = wf.getsampwidth()
        sr = wf.getframerate()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32767.0
        if nch == 2:
            data = data.reshape(-1, 2)
        else:
            data = np.column_stack([data, data])
        return data, sr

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

# ----------------- PROCEDURAL FOLEY -----------------
def client_click(d=0.03):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.003)
    sig += 0.5 * np.sin(2 * np.pi * 5400 * t) * np.exp(-t / 0.002)
    sig += 0.4 * noise(d) * np.exp(-t / 0.005)
    return norm(sig, 0.6)

def padlock_snap(d=0.25):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 1400 * t) * np.exp(-t / 0.015)
    sig += 0.8 * np.sin(2 * np.pi * 2800 * t) * np.exp(-t / 0.008)
    sig += 0.4 * noise(d) * np.exp(-t / 0.02)
    return norm(sig, 0.75)

def laser_scan_hum(d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f_sweep = 1400.0 + 900.0 * np.sin(np.pi * t / d)
    sig = np.sin(2 * np.pi * f_sweep * t) * np.sin(np.pi * t / d)
    return sig * 0.3

def turnstile_ratchet(d=0.3):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 650 * t) * np.exp(-t / 0.02)
    sig += 0.6 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.01)
    return norm(sig, 0.55)

def stamping_press(d=0.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    thud = np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.09)
    ring = np.sin(2 * np.pi * 740 * t) * np.exp(-t / 0.06) + 0.5 * np.sin(2 * np.pi * 1350 * t) * np.exp(-t / 0.03)
    sig = thud + ring * 0.6 + noise(d) * np.exp(-t / 0.015) * 0.3
    return norm(sig, 0.85)

def btree_index_chime(d=0.8, freq=1760.0):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.22)
    sig += 0.5 * np.sin(2 * np.pi * (freq * 2.01) * t) * np.exp(-t / 0.15)
    return norm(sig, 0.45)

def hydraulic_acid_commit(d=1.1):
    # Climax SQL transaction commit impact
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 50 * t) * np.exp(-t / 0.3)
    mid = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.14)
    hiss = noise(d)
    b, a = scipy.signal.butter(2, [1600 / (SR/2), 6500 / (SR/2)], btype='band')
    steam = scipy.signal.lfilter(b, a, hiss) * np.sin(np.pi * (t / d)**0.5)**1.5 * np.exp(-t / 0.38)
    sig = sub * 1.1 + mid * 0.75 + steam * 0.6
    return norm(sig, 1.0)

def whoosh_tube(d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = noise(d)
    b, a = scipy.signal.butter(2, [350 / (SR/2), 3400 / (SR/2)], btype='band')
    filtered = scipy.signal.lfilter(b, a, sig)
    env = np.sin(np.pi * t / d)**2
    return filtered * env * 0.6

def delivery_ping(d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 2093.0 * t) * np.exp(-t / 0.35)
    sig += 0.6 * np.sin(2 * np.pi * 3135.9 * t) * np.exp(-t / 0.25)
    return norm(sig, 0.7)

def nameplate_thump(d=0.8):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sig = np.sin(2 * np.pi * 75 * t) * np.exp(-t / 0.15)
    sig += 0.5 * np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.08)
    sig += 0.4 * noise(d) * np.exp(-t / 0.02)
    return norm(sig, 0.9)

# ----------------- SCORE SYNTHESIS (120 BPM MARCH) -----------------
def synth_note(freq, d, instrument="marimba"):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    if freq <= 0:
        return np.zeros(n)
        
    if instrument == "marimba":
        sig = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.08)
        sig += 0.4 * np.sin(2 * np.pi * freq * 3.8 * t) * np.exp(-t / 0.03)
        return sig * 0.5
    elif instrument == "bassoon":
        sig = np.sin(2 * np.pi * freq * t) + 0.8 * np.sin(2 * np.pi * 2 * freq * t) + 0.5 * np.sin(2 * np.pi * 3 * freq * t)
        env = np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.18)
        return sig * env * 0.4
    elif instrument == "clarinet":
        sig = np.sin(2 * np.pi * freq * t) + 0.7 * np.sin(2 * np.pi * 3 * freq * t) + 0.3 * np.sin(2 * np.pi * 5 * freq * t)
        env = np.clip(t / 0.04, 0, 1) * np.exp(-t / 0.25)
        return sig * env * 0.35
    elif instrument == "glockenspiel":
        sig = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.4)
        sig += 0.5 * np.sin(2 * np.pi * freq * 2.75 * t) * np.exp(-t / 0.2)
        return sig * 0.45
    elif instrument == "woodblock":
        sig = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.015)
        sig += 0.4 * noise(d) * np.exp(-t / 0.008)
        return sig * 0.35
    else:
        return np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.1)

def generate_full_score():
    score = np.zeros((N, 2))
    
    bass_notes = [146.83, 146.83, 174.61, 196.00, 220.00, 196.00, 174.61, 164.81]
    marimba_ostinato = [293.66, 349.23, 440.00, 392.00, 349.23, 293.66, 329.63, 261.63]
    
    t = 0.0
    beat_idx = 0
    while t < 56.5:
        # Woodblock ticking
        wb = synth_note(880.0 if (beat_idx % 2 == 0) else 1050.0, 0.05, "woodblock")
        add(score, wb, t, gain=0.25, pan=0.2)
        
        # Bassoon bass
        if beat_idx % 2 == 0:
            b_freq = bass_notes[(beat_idx // 2) % len(bass_notes)]
            bn = synth_note(b_freq, 0.25, "bassoon")
            add(score, bn, t, gain=0.35, pan=-0.2)
            
        # Marimba eighth-notes
        m_freq1 = marimba_ostinato[beat_idx % len(marimba_ostinato)]
        m_freq2 = marimba_ostinato[(beat_idx + 2) % len(marimba_ostinato)]
        mn1 = synth_note(m_freq1, 0.15, "marimba")
        mn2 = synth_note(m_freq2, 0.15, "marimba")
        add(score, mn1, t, gain=0.3, pan=0.1)
        add(score, mn2, t + BEAT * 0.5, gain=0.28, pan=-0.1)
        
        # Clarinet melody during Foundry and Gateway
        if 11.5 <= t <= 32.0:
            if beat_idx % 4 == 0:
                c_freq = m_freq1 * 1.5
                cn = synth_note(c_freq, 0.45, "clarinet")
                add(score, cn, t, gain=0.28, pan=0.25)
                
        # Grand climax glockenspiel arpeggio
        if 50.0 <= t <= 56.0:
            glk_freqs = [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66]
            gf = glk_freqs[beat_idx % len(glk_freqs)]
            gn = synth_note(gf, 0.6, "glockenspiel")
            add(score, gn, t, gain=0.45, pan=(beat_idx % 2) * 0.4 - 0.2)
            
        t += BEAT
        beat_idx += 1
        
    return score

def main():
    print("Generating Assembly-Line V2 procedural score & foley...")
    master = np.zeros((N, 2))
    
    score = generate_full_score()
    
    # Foley Events matching the dynamic 2D journey
    # Station 1: Client Packaging & TLS (0 - 10.5s)
    add(master, client_click(), 1.2, gain=0.75, pan=-0.2)
    add(master, padlock_snap(), 4.8, gain=0.8, pan=0.0)
    
    # Station 2: Gateway Customs (11.5 - 21.0s)
    add(master, laser_scan_hum(1.0), 13.5, gain=0.5, pan=0.2)
    add(master, turnstile_ratchet(), 16.0, gain=0.6, pan=-0.1)
    
    # Station 3: Backend Transformation Foundry (22.0 - 31.0s)
    add(master, stamping_press(), 26.5, gain=0.85, pan=-0.1)
    
    # Station 4: Database Vault & ACID Storage (32.0 - 43.0s)
    add(master, btree_index_chime(1.0, 1320.0), 34.0, gain=0.55, pan=0.3)
    add(master, btree_index_chime(1.0, 1760.0), 35.5, gain=0.6, pan=-0.3)
    # CLIMAX ACID COMMIT at 38.0s!
    add(master, hydraulic_acid_commit(), 38.0, gain=1.1, pan=0.0)
    add(master, btree_index_chime(1.5, 2093.0), 38.5, gain=0.65, pan=0.1)
    
    # Station 5 & 6: Express Canister Rocket & DOM Paint (44.0 - 52.0s)
    add(master, whoosh_tube(1.0), 44.8, gain=0.8, pan=0.2)
    add(master, delivery_ping(), 50.8, gain=0.85, pan=0.0)
    
    # Grand Finale Node Chimes (51.5s - 55.0s)
    for idx, t_light in enumerate([51.2, 51.9, 52.6, 53.3, 54.0, 54.7]):
        freq = [587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66][idx]
        add(master, btree_index_chime(0.6, freq), t_light, gain=0.65, pan=(idx - 2.5) * 0.15)
        
    add(master, nameplate_thump(), 56.0, gain=1.0, pan=0.0)
    
    # Read cues.json and apply Voice + Ducking
    cues_path = os.path.join(DIR, "cues.json")
    with open(cues_path, "r", encoding="utf-8") as f:
        cues = json.load(f)
        
    duck_envelope = np.ones(N)
    for c in cues:
        vid = c["id"]
        wav_file = os.path.join(VOICES_DIR, f"{vid}.wav")
        if os.path.exists(wav_file):
            v_data, v_sr = read_wav(wav_file)
            add(master, v_data, c["start"], gain=1.25, pan=0.0)
            
            i_start = int(max(0, (c["start"] - 0.2)) * SR)
            i_end = int(min(DUR, (c["end"] + 0.3)) * SR)
            ramp = int(0.2 * SR)
            
            duck_envelope[i_start + ramp:i_end - ramp] = 0.22
            if ramp > 0:
                duck_envelope[i_start:i_start + ramp] = np.linspace(1.0, 0.22, ramp)
                duck_envelope[i_end - ramp:i_end] = np.linspace(0.22, 1.0, ramp)
                
    score[:, 0] *= duck_envelope
    score[:, 1] *= duck_envelope
    master += score
    
    # Master fade out (57.5s - 60.0s)
    fade_start = int(57.5 * SR)
    fade_len = N - fade_start
    if fade_len > 0:
        fade = np.linspace(1.0, 0.0, fade_len)**2
        master[fade_start:, 0] *= fade
        master[fade_start:, 1] *= fade
        
    raw_wav = os.path.join(OUT_DIR, "mix_raw.wav")
    final_wav = os.path.join(OUT_DIR, "mix.wav")
    write_wav(raw_wav, master, SR)
    
    print("Mastering mix to -14.0 LUFS...")
    subprocess.run([
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=7",
        "-ar", "48000",
        final_wav
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    
    if os.path.exists(raw_wav):
        os.remove(raw_wav)
        
    print(f"Mix complete -> {final_wav}")

if __name__ == "__main__":
    main()
