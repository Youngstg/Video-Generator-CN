import os
import json
import wave
import subprocess
import numpy as np

DIR = r"c:\Generate Video\projects\discord-rust-swiss"
OUT_DIR = os.path.join(DIR, "out")
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 86.0  # Relaxed natural duration (43 bars @ 120 BPM)
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM  # 0.5s
E8 = BEAT / 2.0    # 0.25s
E16 = BEAT / 4.0   # 0.125s
BAR = BEAT * 4.0   # 2.0s
NUM_BARS = int(DUR / BAR)  # 43 bars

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
    d = 0.28
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 130.0 * np.exp(-t / 0.032) + 40.0
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.08)
    click = noise(0.012) * env_exp(0.012, 0.002) * 0.45
    x = np.zeros(n)
    x += body
    x[:len(click)] += click
    return norm(x) * vel

def synth_snare(vel=0.85):
    d = 0.22
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tone = np.sin(2 * np.pi * 185.0 * t) * env_exp(d, 0.04) * 0.4
    r = noise(d) * env_exp(d, 0.06) * 0.8
    r_diff = np.diff(r, prepend=0)
    x = tone + r_diff
    return norm(x) * vel

def synth_hat(vel=0.5):
    d = 0.045
    n = int(d * SR)
    r = noise(d)
    r_hp = np.diff(r, prepend=0)
    x = r_hp * env_exp(d, 0.01)
    return norm(x) * vel

# ----------------- SWISS & DISCORD FOLEY -----------------
def discord_chime():
    # Two-tone notification chime (F5 698.46 Hz -> C6 1046.50 Hz)
    d = 0.5
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    t1 = t[:int(0.12*SR)]
    t2 = t[int(0.12*SR):]
    note1 = np.sin(2 * np.pi * 698.46 * t1) * env_exp(len(t1)/SR, 0.08)
    note2 = np.sin(2 * np.pi * 1046.50 * (t2 - 0.12)) * env_exp(len(t2)/SR, 0.18)
    x = np.zeros(n)
    x[:len(note1)] += note1 * 0.7
    x[len(note1):len(note1)+len(note2)] += note2 * 0.85
    return norm(x) * 0.75

def crt_power_surge():
    d = 0.75
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    whine = np.sin(2 * np.pi * 15734.0 * t) * env_exp(d, 0.22) * 0.25
    hum = np.sin(2 * np.pi * (50.0 + 150.0 * t) * t) * env_exp(d, 0.38) * 0.5
    static = noise(d) * env_exp(d, 0.06) * 0.4
    x = whine + hum + static
    return norm(x) * 0.7

def guillotine_snick():
    d = 0.38
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    metal = np.sin(2 * np.pi * (3600.0 - 1800.0 * t) * t) * env_exp(d, 0.02)
    whoosh = noise(d) * env_exp(d, 0.07) * 0.65
    sub = np.sin(2 * np.pi * 60.0 * t) * env_exp(d, 0.10) * 0.8
    x = metal * 0.8 + whoosh + sub
    return norm(x) * 0.95

def letterpress_clack():
    d = 0.12
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wood = np.sin(2 * np.pi * 560.0 * t) * env_exp(d, 0.018) * 0.6
    metal = np.sin(2 * np.pi * 2200.0 * t) * env_exp(d, 0.008) * 0.4
    transient = noise(0.01) * env_exp(0.01, 0.002) * 0.7
    x = np.zeros(n)
    x += wood + metal
    x[:len(transient)] += transient
    return norm(x) * 0.8

def felt_thump():
    d = 0.3
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    sub = np.sin(2 * np.pi * 50.0 * t) * env_exp(d, 0.08)
    return norm(sub) * 0.75

def webrtc_carrier_glide(d=3.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 220.0 + 440.0 * (t / d)**1.5
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase) * np.sin(np.pi * t / d) * 0.22
    return s

# ----------------- BASS & SYNTH -----------------
def synth_bass_note(freq, d=0.22, vel=0.7):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    saw = (2 * (t * freq - np.floor(t * freq + 0.5))) * env_exp(d, 0.12)
    sub = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.15)
    x = saw * 0.5 + sub * 0.5
    return norm(x) * vel

def synth_arp_note(freq, d=0.09, vel=0.5):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    saw = (2 * (t * freq - np.floor(t * freq + 0.5))) * env_exp(d, 0.04)
    return norm(saw) * vel

def main():
    print(f"Synthesizing Discord Rust Motorik 120 BPM score ({NUM_BARS} bars = {DUR}s)...")
    mix = np.zeros((N, 2), dtype=np.float32)
    music = np.zeros((N, 2), dtype=np.float32)

    # 1. GENERATE MUSIC SCORE (120 BPM, 43 bars = 86s)
    # Key of D minor / G minor driving pulse
    bass_notes = [98.0, 98.0, 116.54, 130.81, 98.0, 98.0, 146.83, 130.81]
    arp_notes = [392.0, 466.16, 523.25, 587.33, 523.25, 466.16, 698.46, 587.33]

    for bar in range(NUM_BARS):
        t_bar = bar * BAR
        root_freq = bass_notes[bar % len(bass_notes)]
        
        # Break during WebRTC bare-metal exception: bars 24 to 26 (48.0s - 52.0s)
        is_break = (24 <= bar <= 26)

        for beat in range(4):
            t_beat = t_bar + beat * BEAT
            if t_beat >= DUR:
                break
            
            # Drums (Drop during break)
            if not is_break:
                if beat in (0, 2):
                    add_audio(music, synth_kick(0.85), t_beat, gain=0.85)
                if beat in (1, 3):
                    add_audio(music, synth_snare(0.8), t_beat, gain=0.8)
                add_audio(music, synth_hat(0.4), t_beat, gain=0.4, pan=-0.2)
                add_audio(music, synth_hat(0.35), t_beat + E8, gain=0.35, pan=0.2)

            # Bass on eighth notes
            add_audio(music, synth_bass_note(root_freq, d=0.22, vel=0.65), t_beat, gain=0.7)
            add_audio(music, synth_bass_note(root_freq * 1.5 if beat == 3 else root_freq, d=0.18, vel=0.55), t_beat + E8, gain=0.6)

            # Arp sixteenth notes
            if bar >= 2 and not is_break:
                for sixteenth in range(4):
                    t_six = t_beat + sixteenth * E16
                    if t_six < DUR:
                        note_idx = (bar * 16 + beat * 4 + sixteenth) % len(arp_notes)
                        add_audio(music, synth_arp_note(arp_notes[note_idx], d=0.08, vel=0.3), t_six, gain=0.35, pan=0.3 * (1 if sixteenth % 2 == 0 else -1))

    # 2. FOLEY EVENTS
    add_audio(music, crt_power_surge(), 0.1, gain=0.8)
    add_audio(music, discord_chime(), 0.5, gain=0.85)

    # Scene transitions (letterpress clacks + felt thump)
    rule_times = [1.0, 15.5, 31.5, 45.5, 61.5, 75.5]
    for rt in rule_times:
        add_audio(music, letterpress_clack(), rt, gain=0.9)
        add_audio(music, felt_thump(), rt + 0.05, gain=0.8)

    # Guillotine snick at 31.5s (Scene 2 Chromium cut)
    add_audio(music, guillotine_snick(), 32.2, gain=1.15)

    # WebRTC Carrier Glide in Scene 3 (46.0s - 49.5s)
    add_audio(music, webrtc_carrier_glide(3.5), 46.5, gain=0.75, pan=0.2)

    # Discord chime celebration at outro (75.8s)
    add_audio(music, discord_chime(), 75.8, gain=0.9)

    # 3. LOAD VOICE CLIPS & DUCKING ENVELOPE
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

            i_start = max(0, int((t0 - 0.15) * SR))
            i_end = min(N, int((c["t1"] + 0.25) * SR))
            ramp = int(0.12 * SR)
            
            if i_start + ramp < N:
                duck_env[i_start:i_start+ramp] = np.minimum(duck_env[i_start:i_start+ramp], np.linspace(1.0, 0.28, ramp))
            duck_env[i_start+ramp:max(i_start+ramp, i_end-ramp)] = 0.28
            if i_end < N:
                duck_env[i_end-ramp:i_end] = np.minimum(duck_env[i_end-ramp:i_end], np.linspace(0.28, 1.0, ramp))

    music[:, 0] *= duck_env
    music[:, 1] *= duck_env

    mix += music * 0.65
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
