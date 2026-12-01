import os
import json
import wave
import subprocess
import numpy as np

DIR = r"c:\Generate Video\projects\zed-editor-swiss"
OUT_DIR = os.path.join(DIR, "out")
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM  # 0.5s
E8 = BEAT / 2.0    # 0.25s
E16 = BEAT / 4.0   # 0.125s
BAR = BEAT * 4.0   # 2.0s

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

# ----------------- DRUMS -----------------
def synth_kick(vel=0.9):
    d = 0.26
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 125.0 * np.exp(-t / 0.032) + 45.0
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.075)
    click = noise(0.012) * env_exp(0.012, 0.0025) * 0.4
    x = np.zeros(n)
    x += body
    x[:len(click)] += click
    return norm(x) * vel

def synth_snare(vel=0.85):
    d = 0.22
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tone = np.sin(2 * np.pi * 185.0 * t) * env_exp(d, 0.04) * 0.45
    r = noise(d) * env_exp(d, 0.065) * 0.8
    # Highpass filtered noise
    r_diff = np.diff(r, prepend=0)
    x = tone + r_diff
    return norm(x) * vel

def synth_hat(vel=0.5):
    d = 0.05
    n = int(d * SR)
    r = noise(d)
    # High frequency metallic bandpass
    r_hp = np.diff(r, prepend=0)
    x = r_hp * env_exp(d, 0.012)
    return norm(x) * vel

# ----------------- FOLEY -----------------
def guillotine_snick():
    d = 0.35
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Sharp metallic slice + low rumble
    metal = np.sin(2 * np.pi * (3200.0 - 1500.0 * t) * t) * env_exp(d, 0.02)
    whoosh = noise(d) * env_exp(d, 0.06) * 0.6
    sub = np.sin(2 * np.pi * 65.0 * t) * env_exp(d, 0.09) * 0.7
    x = metal * 0.8 + whoosh + sub
    return norm(x) * 0.95

def letterpress_clack():
    d = 0.12
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wood = np.sin(2 * np.pi * 580.0 * t) * env_exp(d, 0.018) * 0.6
    metal = np.sin(2 * np.pi * 2400.0 * t) * env_exp(d, 0.008) * 0.4
    transient = noise(0.01) * env_exp(0.01, 0.002) * 0.7
    x = np.zeros(n)
    x += wood + metal
    x[:len(transient)] += transient
    return norm(x) * 0.8

def felt_thump():
    d = 0.3
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 55.0 * t) * env_exp(d, 0.08)
    return norm(sub) * 0.75

def sine_glide(d=4.0):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Easing glide from 220Hz to 660Hz (Zed exception flight)
    f = 220.0 + 440.0 * (t / d)**1.5
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase) * np.sin(np.pi * t / d) * 0.25
    return s

def mech_typing(n_hits=4):
    d = 0.4
    n = int(d * SR)
    x = np.zeros(n)
    for i in range(n_hits):
        pos = int(i * 0.08 * SR)
        hit = letterpress_clack() * 0.5
        L = min(len(hit), n - pos)
        if L > 0:
            x[pos:pos+L] += hit[:L]
    return x

# ----------------- BASS & SYNTH -----------------
def synth_bass_note(freq, d=0.22, vel=0.7):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    # Sawtooth approximation with harmonic decay
    saw = (2 * (t * freq - np.floor(t * freq + 0.5))) * env_exp(d, 0.12)
    sub = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.14)
    x = saw * 0.5 + sub * 0.5
    return norm(x) * vel

def synth_arp_note(freq, d=0.10, vel=0.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    saw = (2 * (t * freq - np.floor(t * freq + 0.5))) * env_exp(d, 0.045)
    return norm(saw) * vel

def main():
    print("Synthesizing Motorik 120 BPM score, foley, and voice mix...")
    mix = np.zeros((N, 2), dtype=np.float32)
    music = np.zeros((N, 2), dtype=np.float32)

    # 1. GENERATE MUSIC SCORE (120 BPM, 30 bars = 60s)
    # Bass progression in D minor: D2 (73.42Hz), F2 (87.31Hz), G2 (98.0Hz), A2 (110.0Hz)
    bass_notes = [73.42, 73.42, 87.31, 98.0, 73.42, 73.42, 110.0, 98.0]
    arp_notes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 587.33, 440.0]

    for bar in range(30):
        t_bar = bar * BAR
        root_freq = bass_notes[bar % len(bass_notes)]
        
        # Check if this bar is the "break" (S3 / GPUI exception: 32.5s - 37.0s, bar 16 & 17)
        is_break = (16 <= bar <= 17)

        for beat in range(4):
            t_beat = t_bar + beat * BEAT
            
            # Drums (Drop during break)
            if not is_break:
                # Kick on beat 1 and 3
                if beat in (0, 2):
                    add_audio(music, synth_kick(0.85), t_beat, gain=0.85)
                # Snare on beat 2 and 4
                if beat in (1, 3):
                    add_audio(music, synth_snare(0.8), t_beat, gain=0.8)
                # Closed hats on eighth notes
                add_audio(music, synth_hat(0.4), t_beat, gain=0.4, pan=-0.2)
                add_audio(music, synth_hat(0.35), t_beat + E8, gain=0.35, pan=0.2)

            # Bass on eighth notes
            add_audio(music, synth_bass_note(root_freq, d=0.22, vel=0.65), t_beat, gain=0.7)
            add_audio(music, synth_bass_note(root_freq * 1.5 if beat == 3 else root_freq, d=0.18, vel=0.55), t_beat + E8, gain=0.6)

            # Arp sixteenth notes (build-up after bar 4)
            if bar >= 4 and not is_break:
                for sixteenth in range(4):
                    t_six = t_beat + sixteenth * E16
                    note_idx = (bar * 16 + beat * 4 + sixteenth) % len(arp_notes)
                    add_audio(music, synth_arp_note(arp_notes[note_idx], d=0.08, vel=0.3), t_six, gain=0.35, pan=0.3 * (1 if sixteenth % 2 == 0 else -1))

    # 2. FOLEY EVENTS
    # Rule numerals arrivals (letterpress clacks)
    rule_times = [0.8, 12.8, 22.0, 32.5, 43.5, 52.5]
    for rt in rule_times:
        add_audio(music, letterpress_clack(), rt, gain=0.9)
        add_audio(music, felt_thump(), rt + 0.05, gain=0.8)

    # Guillotine cut in S1 (around 15.5s)
    add_audio(music, guillotine_snick(), 15.5, gain=1.1)

    # Sine glide for the GPUI Exception (32.5s to 37.0s)
    add_audio(music, sine_glide(4.5), 32.5, gain=0.75, pan=0.2)

    # Keyboard typing during S0 & S3
    add_audio(music, mech_typing(6), 4.5, gain=0.5)
    add_audio(music, mech_typing(8), 37.5, gain=0.6)

    # 3. LOAD VOICE CLIPS & CALCULATE DUCKING ENVELOPE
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
            
            # Place in voice track
            add_audio(voice_track, v_data, t0, gain=1.0)

            # Ducking: duck music to 0.28 (~ -11 dB) during speech
            i_start = max(0, int((t0 - 0.15) * SR))
            i_end = min(N, int((c["t1"] + 0.25) * SR))
            ramp = int(0.12 * SR)
            
            # Smooth ramp down
            if i_start + ramp < N:
                duck_env[i_start:i_start+ramp] = np.minimum(duck_env[i_start:i_start+ramp], np.linspace(1.0, 0.28, ramp))
            duck_env[i_start+ramp:max(i_start+ramp, i_end-ramp)] = 0.28
            # Smooth ramp up
            if i_end < N:
                duck_env[i_end-ramp:i_end] = np.minimum(duck_env[i_end-ramp:i_end], np.linspace(0.28, 1.0, ramp))

    # Apply ducking to music
    music[:, 0] *= duck_env
    music[:, 1] *= duck_env

    # Combine voice and ducked music
    mix += music * 0.65
    mix += voice_track * 1.15

    # Clip safely before normalization
    mix = np.clip(mix, -0.98, 0.98)

    # Save raw mix wav
    raw_mix_path = os.path.join(OUT_DIR, "mix_raw.wav")
    final_mix_path = os.path.join(OUT_DIR, "mix.wav")

    mix_int16 = (mix * 32767.0).astype(np.int16)
    with wave.open(raw_mix_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    # 4. LOUDNORM TO EXACT -14.0 LUFS
    print("Normalizing master mix to -14.0 LUFS with ffmpeg loudnorm...")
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
