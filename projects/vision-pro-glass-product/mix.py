import os
import json
import wave
import subprocess
import numpy as np

DIR = r"c:\Generate Video\projects\vision-pro-glass-product"
OUT_DIR = os.path.join(DIR, "out")
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 64.0  # 32 bars @ 120 BPM
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM  # 0.5s
E8 = BEAT / 2.0    # 0.25s
E16 = BEAT / 4.0   # 0.125s
BAR = BEAT * 4.0   # 2.0s
NUM_BARS = int(DUR / BAR)  # 32 bars

rng = np.random.default_rng(2026)

def env_exp(d, tau):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    return np.exp(-t / tau)

def noise(d):
    return rng.standard_normal(int(d * SR))

def norm(x, target=1.0):
    m = np.max(np.abs(x))
    return x * (target / m) if m > 0 else x

def add_audio(target, src, t_start, gain=1.0, pan=0.0):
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

# ----------------- FOLEY: GLASS & MAGNETIC -----------------
def glass_shimmer(d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Band-passed granular noise + inharmonic partials
    r = noise(d)
    r_filt = np.diff(r, prepend=0)
    p1 = np.sin(2 * np.pi * 3240.0 * t)
    p2 = np.sin(2 * np.pi * 5890.0 * t) * 0.5
    env = np.sin(np.pi * t / d) ** 2
    x = (r_filt * 0.4 + p1 * 0.3 + p2 * 0.2) * env
    return norm(x) * 0.65

def magnetic_click():
    d = 0.08
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    click = noise(d) * env_exp(d, 0.002) * 0.8
    res = np.sin(2 * np.pi * 3800.0 * t) * env_exp(d, 0.012) * 0.5
    thump = np.sin(2 * np.pi * 120.0 * t) * env_exp(d, 0.02) * 0.6
    x = click + res + thump
    return norm(x) * 0.8

def air_puff(d=0.25):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    w = noise(d) * np.sin(np.pi * t / d) ** 1.8
    return norm(w) * 0.45

def caustic_ripple(d=2.0):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 520.0 - 180.0 * (t / d)
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase) * env_exp(d, 0.6)
    return norm(s) * 0.5

def snap_cluster():
    # 6 magnetic clicks 15ms apart + inharmonic glass chord (partials x2.76, x5.4)
    d = 0.6
    n = int(d * SR)
    x = np.zeros(n)
    for i in range(6):
        pos = int(i * 0.015 * SR)
        c = magnetic_click() * 0.7
        L = min(len(c), n - pos)
        if L > 0: x[pos:pos+L] += c[:L]
    
    t = np.linspace(0, d, n, endpoint=False)
    chord = (np.sin(2 * np.pi * 620.0 * t) * 0.6 +
             np.sin(2 * np.pi * 620.0 * 2.76 * t) * 0.4 +
             np.sin(2 * np.pi * 620.0 * 5.4 * t) * 0.25) * env_exp(d, 0.18)
    x += chord
    return norm(x) * 0.95

def reverse_whoosh(d=1.2):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    env = (t / d) ** 3
    f = 120.0 + 1200.0 * (t / d) ** 2
    phase = 2 * np.pi * np.cumsum(f) / SR
    w = noise(d) * env * 0.6 + np.sin(phase) * env * 0.4
    return norm(w) * 0.8

# ----------------- SYNTH: BASS, PLUCKS & BELLS -----------------
def synth_808(freq=42.0, d=0.7, vel=0.9):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Pitch bend down
    f_env = freq * (1.0 + 2.5 * np.exp(-t / 0.025))
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    body = np.sin(phase) * np.exp(-t / 0.22)
    sat = np.tanh(body * 1.6)
    click = noise(0.01) * env_exp(0.01, 0.002) * 0.4
    x = np.zeros(n)
    x += sat
    x[:len(click)] += click
    return norm(x) * vel

def synth_glass_pluck(freq, d=0.35, vel=0.6):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    mod = np.sin(2 * np.pi * freq * 3.5 * t) * np.exp(-t / 0.04) * 2.0
    carrier = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t / 0.09)
    ping = np.sin(2 * np.pi * freq * 5.2 * t) * np.exp(-t / 0.03) * 0.25
    x = carrier + ping
    return norm(x) * vel

def synth_glass_bell(freq, d=2.2, vel=0.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    p1 = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.6)
    p2 = np.sin(2 * np.pi * freq * 2.76 * t) * env_exp(d, 0.35) * 0.45
    p3 = np.sin(2 * np.pi * freq * 5.4 * t) * env_exp(d, 0.18) * 0.2
    x = p1 + p2 + p3
    return norm(x) * vel

def synth_pad_chord(freqs, d=3.5, vel=0.4):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    env = np.sin(np.pi * t / d) ** 1.5
    x = np.zeros(n)
    for f in freqs:
        tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)
        x += tone
    return norm(x) * env * vel

def main():
    print(f"Synthesizing Apple Vision Pro Glass Product 120 BPM score ({NUM_BARS} bars = {DUR}s)...")
    mix = np.zeros((N, 2), dtype=np.float32)
    music = np.zeros((N, 2), dtype=np.float32)

    # Glass bell notes (C# minor: C#5=554.37, E5=659.25, F#5=739.99, G#5=830.61, B5=987.77)
    bell_notes = [554.37, 659.25, 830.61, 739.99]
    pluck_notes = [277.18, 329.63, 415.30, 369.99, 493.88, 554.37, 659.25, 415.30]

    # 1. MUSIC SCORE ACROSS 32 BARS
    for bar in range(NUM_BARS):
        t_bar = bar * BAR
        
        # Total silence window before drop at t = 38.0s (bar 18, 36.0s - 38.0s)
        is_pre_drop_silence = (bar == 18)
        
        if is_pre_drop_silence:
            continue

        # Ethereal Pad Chord on even bars
        if bar % 2 == 0:
            chord = [138.59, 207.65, 277.18, 329.63] if bar < 19 else [110.0, 164.81, 220.0, 277.18]
            add_audio(music, synth_pad_chord(chord, d=3.8, vel=0.35), t_bar, gain=0.6)

        # Glass Plucks (16th notes arpeggios after bar 2)
        if bar >= 2:
            for s in range(8):
                t_s = t_bar + s * E8
                if t_s < DUR:
                    n_idx = (bar * 8 + s) % len(pluck_notes)
                    add_audio(music, synth_glass_pluck(pluck_notes[n_idx], d=0.25, vel=0.35), t_s, gain=0.45, pan=0.25 * (1 if s % 2 == 0 else -1))

        # Bass & Kick:
        # Pre-drop: subtle sub drone.
        # Post-drop (bar 19+): heavy syncopated 808 drop on downbeats [0, 0.75, 1.0, 1.5]
        if bar < 18:
            add_audio(music, synth_808(44.0, d=0.4, vel=0.5), t_bar, gain=0.5)
            if bar >= 6:
                add_audio(music, synth_808(44.0, d=0.3, vel=0.4), t_bar + 2 * BEAT, gain=0.4)
        elif bar >= 19:
            # Drop section!
            add_audio(music, synth_808(38.89, d=0.8, vel=0.9), t_bar, gain=0.9)
            add_audio(music, synth_808(38.89, d=0.5, vel=0.7), t_bar + 1.5 * BEAT, gain=0.75)
            add_audio(music, synth_808(43.65, d=0.6, vel=0.8), t_bar + 2 * BEAT, gain=0.8)
            add_audio(music, synth_808(38.89, d=0.4, vel=0.6), t_bar + 3 * BEAT, gain=0.65)

        # Glass Bell Motif every 4 bars
        if bar % 4 == 0 and bar != 18:
            for b_idx, bn in enumerate(bell_notes):
                add_audio(music, synth_glass_bell(bn, d=1.8, vel=0.45), t_bar + b_idx * BEAT, gain=0.6, pan=0.2 * (b_idx - 1.5))

    # 2. KEY EVENTS & FOLEY
    # Opening Shimmer
    add_audio(music, glass_shimmer(1.8), 0.2, gain=0.85)

    # Scene strip-light sweeps (shimmer)
    sweep_times = [1.2, 5.0, 12.5, 18.0, 26.5, 40.5, 52.5]
    for st in sweep_times:
        add_audio(music, glass_shimmer(1.2), st, gain=0.7)

    # Exploded view air puffs (Scene 2)
    for puff_t in [27.0, 27.8, 28.6, 29.4]:
        add_audio(music, air_puff(0.3), puff_t, gain=0.6)

    # Total silence & Reverse whoosh before drop (36.8s - 38.0s)
    add_audio(music, reverse_whoosh(1.2), 36.8, gain=1.0)

    # SNAP ON DOWNBEAT DROP at t = 38.0s!
    add_audio(music, snap_cluster(), 38.0, gain=1.2)
    add_audio(music, synth_808(36.7, d=1.2, vel=1.0), 38.0, gain=1.1)

    # Caustic ripples in Scene 3
    add_audio(music, caustic_ripple(2.2), 41.2, gain=0.8)
    add_audio(music, caustic_ripple(2.2), 45.2, gain=0.8)

    # Final glass settle ding at outro (61.5s)
    add_audio(music, synth_glass_bell(987.77, d=2.5, vel=0.7), 61.5, gain=0.8)
    add_audio(music, magnetic_click(), 61.5, gain=0.6)

    # 3. DUCKING UNDER VOICE TRACK
    with open(os.path.join(DIR, "cues.json"), "r", encoding="utf-8") as f:
        cues = json.load(f)

    duck_env = np.ones(N, dtype=np.float32)
    voice_track = np.zeros((N, 2), dtype=np.float32)

    for c in cues:
        vid = c["id"]
        t0 = c["t0"]
        wav_path = os.path.join(VOICE_DIR, f"{vid}.wav")
        with wave.open(wav_path, "rb") as wf:
            n_frames = wf.getnframes()
            audio_bytes = wf.readframes(n_frames)
            v_data = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0
            if wf.getnchannels() == 2:
                v_data = v_data.reshape(-1, 2)
            else:
                v_data = np.column_stack([v_data, v_data])
            
            add_audio(voice_track, v_data, t0, gain=1.0)

            # Ducking window
            i_start = max(0, int((t0 - 0.15) * SR))
            i_end = min(N, int((c["t1"] + 0.25) * SR))
            ramp = int(0.12 * SR)
            
            if i_start + ramp < N:
                duck_env[i_start:i_start+ramp] = np.minimum(duck_env[i_start:i_start+ramp], np.linspace(1.0, 0.25, ramp))
            duck_env[i_start+ramp:max(i_start+ramp, i_end-ramp)] = 0.25
            if i_end < N:
                duck_env[i_end-ramp:i_end] = np.minimum(duck_env[i_end-ramp:i_end], np.linspace(0.25, 1.0, ramp))

    music[:, 0] *= duck_env
    music[:, 1] *= duck_env

    mix += music * 0.70
    mix += voice_track * 1.15
    mix = np.clip(mix, -0.98, 0.98)

    raw_mix_path = os.path.join(OUT_DIR, "mix_raw.wav")
    final_mix_path = os.path.join(OUT_DIR, "mix.wav")

    mix_int16 = (mix * 32767.0).astype(np.int16)
    with wave.open(raw_mix_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    # 4. LOUDNORM TO EXACT -14.0 LUFS
    print(f"Normalizing master mix ({DUR}s) to -14.0 LUFS with ffmpeg loudnorm...")
    cmd = [
        "ffmpeg", "-y", "-i", raw_mix_path,
        "-filter:a", "loudnorm=I=-14.0:LRA=7.0:TP=-1.5",
        "-ar", "48000", "-c:a", "pcm_s16le",
        final_mix_path
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(raw_mix_path):
        os.remove(raw_mix_path)

    print(f"Master audio mix ready at: {final_mix_path}")

if __name__ == "__main__":
    main()
