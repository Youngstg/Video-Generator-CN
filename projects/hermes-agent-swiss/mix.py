import os
import json
import wave
import subprocess
import numpy as np

DIR = r"c:\Generate Video\projects\hermes-agent-swiss"
OUT_DIR = os.path.join(DIR, "out")
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(OUT_DIR, exist_ok=True)

with open(os.path.join(DIR, "timing.json"), "r", encoding="utf-8") as f:
    TIMING = json.load(f)

SR = 48000
DUR = float(TIMING["dur"])  # 88.0s (44 bars @ 120 BPM)
N = int(DUR * SR)
BPM = 120.0
BEAT = 60.0 / BPM   # 0.5s
E8 = BEAT / 2.0     # 0.25s
E16 = BEAT / 4.0    # 0.125s
BAR = BEAT * 4.0    # 2.0s
NUM_BARS = int(DUR / BAR)

rng = np.random.default_rng(4242)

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
        target[i0:i0+L, 0] += src[:L] * gain * (1.0 - max(0.0, pan))
        target[i0:i0+L, 1] += src[:L] * gain * (1.0 + min(0.0, pan))
    else:
        target[i0:i0+L, 0] += src[:L, 0] * gain * (1.0 - max(0.0, pan))
        target[i0:i0+L, 1] += src[:L, 1] * gain * (1.0 + min(0.0, pan))

# ----------------- MOTORIK KIT -----------------
def synth_kick(vel=0.9):
    d = 0.26
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 125.0 * np.exp(-t / 0.030) + 42.0
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.075)
    click = noise(0.010) * env_exp(0.010, 0.002) * 0.40
    x = body.copy()
    x[:len(click)] += click
    return norm(x) * vel

def synth_snare(vel=0.82):
    d = 0.20
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tone = np.sin(2 * np.pi * 195.0 * t) * env_exp(d, 0.035) * 0.35
    r = noise(d) * env_exp(d, 0.055) * 0.8
    r_hp = np.diff(r, prepend=0)
    return norm(tone + r_hp) * vel

def synth_hat(vel=0.45):
    d = 0.04
    r = noise(d)
    r_hp = np.diff(r, prepend=0) * env_exp(d, 0.009)
    return norm(r_hp) * vel

# ----------------- DRY PRINT & CLI FOLEY -----------------
def letterpress_clack():
    d = 0.11
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    wood = np.sin(2 * np.pi * 580.0 * t) * env_exp(d, 0.016) * 0.65
    metal = np.sin(2 * np.pi * 2400.0 * t) * env_exp(d, 0.007) * 0.42
    trans = noise(0.01) * env_exp(0.01, 0.002) * 0.7
    x = wood + metal
    x[:len(trans)] += trans
    return norm(x) * 0.85

def guillotine_snick():
    d = 0.34
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    metal = np.sin(2 * np.pi * (3800.0 - 2000.0 * t) * t) * env_exp(d, 0.018)
    whoosh = noise(d) * env_exp(d, 0.06) * 0.6
    sub = np.sin(2 * np.pi * 58.0 * t) * env_exp(d, 0.09) * 0.8
    return norm(metal * 0.8 + whoosh + sub) * 0.95

def felt_thump():
    d = 0.28
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    return norm(np.sin(2 * np.pi * 52.0 * t) * env_exp(d, 0.07)) * 0.78

def key_click():
    d = 0.035
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    pop = np.sin(2 * np.pi * 1650.0 * t) * env_exp(d, 0.005)
    tick = noise(0.006) * env_exp(0.006, 0.0015) * 0.8
    x = pop.copy()
    x[:len(tick)] += tick
    return norm(x) * 0.5

def exception_sine_glide(d=3.6):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    f = 261.63 + 261.63 * (t / d) ** 1.35
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.sin(np.pi * t / d) * 0.24

# ----------------- BASS & MARIMBA-LIKE PLUCK -----------------
def synth_bass_note(freq, d=0.22, vel=0.68):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    saw = (2 * (t * freq - np.floor(t * freq + 0.5))) * env_exp(d, 0.11)
    sub = np.sin(2 * np.pi * freq * t) * env_exp(d, 0.14)
    return norm(saw * 0.45 + sub * 0.55) * vel

def synth_pluck_note(freq, d=0.11, vel=0.45):
    n = int(d * SR)
    t = np.linspace(0, d, n, endpoint=False)
    tri = 2 * np.abs(2 * (t * freq - np.floor(t * freq + 0.5))) - 1
    tone = tri * 0.65 + np.sin(2 * np.pi * freq * 2.0 * t) * 0.25
    return norm(tone * env_exp(d, 0.042)) * vel

def main():
    print(f"Synthesizing Hermes Agent Swiss 120 BPM score ({NUM_BARS} bars = {DUR}s)...")
    music = np.zeros((N, 2), dtype=np.float32)

    # E minor / B minor crisp driving pulse
    bass_notes = [82.41, 82.41, 98.00, 110.00, 82.41, 82.41, 123.47, 110.00]
    arp_notes = [329.63, 392.00, 493.88, 587.33, 493.88, 392.00, 659.25, 587.33]

    # S3 (03 Multi-Platform Gateway, The Exception) spans 48.0s..62.0s -> drum drop on bars 25..27 (50.0s..56.0s)
    for bar in range(NUM_BARS):
        t_bar = bar * BAR
        root_freq = bass_notes[bar % len(bass_notes)]
        is_break = (25 <= bar <= 27)

        for beat in range(4):
            t_beat = t_bar + beat * BEAT
            if t_beat >= DUR:
                break

            if not is_break:
                if beat in (0, 2):
                    add_audio(music, synth_kick(0.85), t_beat, gain=0.82)
                if beat in (1, 3):
                    add_audio(music, synth_snare(0.78), t_beat, gain=0.78)
                add_audio(music, synth_hat(0.40), t_beat, gain=0.40, pan=-0.2)
                add_audio(music, synth_hat(0.32), t_beat + E8, gain=0.32, pan=0.2)

            add_audio(music, synth_bass_note(root_freq, d=0.22, vel=0.65), t_beat, gain=0.68)
            add_audio(music, synth_bass_note(root_freq * 1.5 if beat == 3 else root_freq, d=0.18, vel=0.52), t_beat + E8, gain=0.58)

            if bar >= 2 and not is_break:
                for sixteenth in range(4):
                    t_six = t_beat + sixteenth * E16
                    if t_six < DUR:
                        note_idx = (bar * 16 + beat * 4 + sixteenth) % len(arp_notes)
                        add_audio(music, synth_pluck_note(arp_notes[note_idx], d=0.09, vel=0.34), t_six, gain=0.35, pan=0.28 * (1 if sixteenth % 2 == 0 else -1))

    # FOLEY EVENTS SYNCED TO SCENE SNAP & CUTS
    scenes = TIMING["scenes"]
    for st in scenes:
        add_audio(music, letterpress_clack(), st, gain=0.90)
        add_audio(music, felt_thump(), st + 0.04, gain=0.80)

    # Knife cuts:
    # S0 chatbot cut at 8.0s, S2 black-box vector cut at 38.0s
    add_audio(music, guillotine_snick(), 8.0, gain=1.10)
    add_audio(music, guillotine_snick(), 38.0, gain=1.12)

    # Subtle CLI keystrokes during S1 (20..24s) and S4 (64..68s)
    for k in range(6):
        add_audio(music, key_click(), 19.5 + k * 0.25, gain=0.45, pan=-0.15)
        add_audio(music, key_click(), 63.5 + k * 0.25, gain=0.45, pan=0.15)

    # Exception linear sine glide during S3 drum drop (50.0s - 53.6s)
    add_audio(music, exception_sine_glide(3.6), 50.0, gain=0.80, pan=0.15)

    # LOAD VOICE CLIPS & APPLY CLEAN -11dB DUCKING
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
            v_data = np.frombuffer(wf.readframes(n_frames), dtype=np.int16).astype(np.float32) / 32768.0
            if wf.getnchannels() == 2:
                v_data = v_data.reshape(-1, 2)
            else:
                v_data = np.column_stack([v_data, v_data])

            add_audio(voice_track, v_data, t0, gain=1.0)

            i_start = max(0, int((t0 - 0.15) * SR))
            i_end = min(N, int((c["t1"] + 0.25) * SR))
            ramp = int(0.12 * SR)

            if i_start + ramp < N:
                duck_env[i_start:i_start+ramp] = np.minimum(duck_env[i_start:i_start+ramp], np.linspace(1.0, 0.26, ramp))
            duck_env[i_start+ramp:max(i_start+ramp, i_end-ramp)] = 0.26
            if i_end < N:
                duck_env[i_end-ramp:i_end] = np.minimum(duck_env[i_end-ramp:i_end], np.linspace(0.26, 1.0, ramp))

    music[:, 0] *= duck_env
    music[:, 1] *= duck_env

    mix = np.clip(music * 0.62 + voice_track * 1.18, -0.98, 0.98)

    raw_mix_path = os.path.join(OUT_DIR, "mix_raw.wav")
    final_mix_path = os.path.join(OUT_DIR, "mix.wav")

    mix_int16 = (mix * 32767.0).astype(np.int16)
    with wave.open(raw_mix_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(mix_int16.tobytes())

    print(f"Normalizing master mix ({DUR}s) to -14.0 LUFS with ffmpeg loudnorm...")
    subprocess.run([
        "ffmpeg", "-y", "-i", raw_mix_path,
        "-filter:a", "loudnorm=I=-14.0:LRA=7.0:TP=-1.5",
        "-ar", "48000", "-c:a", "pcm_s16le",
        final_mix_path
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(raw_mix_path):
        os.remove(raw_mix_path)

    print(f"Master audio mix ready: {final_mix_path}")

if __name__ == "__main__":
    main()
