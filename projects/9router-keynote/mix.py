import os
import sys
import json
import numpy as np
from scipy.io import wavfile
import scipy.signal
import subprocess

DIR = "c:/Generate Video/projects/9router-keynote"
OUT_DIR = os.path.join(DIR, "out")
os.makedirs(OUT_DIR, exist_ok=True)

SR = 48000
DUR = 60.0
TOTAL_SAMPLES = int(SR * DUR)

def synth_foley_and_score():
    t = np.linspace(0, DUR, TOTAL_SAMPLES, endpoint=False)
    left = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    right = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    def add_sine_pulse(pitch_hz, start_s, dur_s, amp=0.15, pan=0.0):
        idx0 = int(start_s * SR)
        n = int(dur_s * SR)
        if idx0 >= TOTAL_SAMPLES: return
        n = min(n, TOTAL_SAMPLES - idx0)
        tt = np.linspace(0, dur_s, n, endpoint=False)
        env = np.exp(-tt * 7.0)
        sig = (np.sin(2 * np.pi * pitch_hz * tt) * 0.8 +
               np.sin(2 * np.pi * pitch_hz * 2.0 * tt) * 0.2) * env * amp
        pL = np.cos((pan + 1) * np.pi / 4)
        pR = np.sin((pan + 1) * np.pi / 4)
        left[idx0:idx0+n] += sig * pL
        right[idx0:idx0+n] += sig * pR

    def add_click(start_s, freq_hz=3200, amp=0.08, pan=0.0):
        idx0 = int(start_s * SR)
        n = int(0.04 * SR)
        if idx0 >= TOTAL_SAMPLES: return
        n = min(n, TOTAL_SAMPLES - idx0)
        tt = np.linspace(0, 0.04, n, endpoint=False)
        env = np.exp(-tt * 150.0)
        sig = (np.sin(2 * np.pi * freq_hz * tt) + np.random.normal(0, 0.5, n)) * env * amp
        pL = np.cos((pan + 1) * np.pi / 4)
        pR = np.sin((pan + 1) * np.pi / 4)
        left[idx0:idx0+n] += sig * pL
        right[idx0:idx0+n] += sig * pR

    # 1. Atmospheric Sub-bass Drone (48 Hz foundation)
    sub_drone = np.sin(2 * np.pi * 48.0 * t) * 0.06
    sub_drone += np.sin(2 * np.pi * 96.0 * t) * 0.02
    # Modulate drone amplitude
    drone_env = 0.5 + 0.5 * np.sin(2 * np.pi * 0.1 * t)
    left += sub_drone * drone_env
    right += sub_drone * drone_env

    # 2. Minimalist Keynote Mallet Arpeggio (A minor - C - D - E)
    # A3=220, C4=261.6, D4=293.7, E4=329.6, G4=392, A4=440
    notes = [220.0, 261.63, 293.66, 329.63, 392.00, 440.00, 329.63, 261.63]
    cur_t = 0.5
    step = 0
    while cur_t < 58.5:
        # Silence window during 429 crash (7.8s - 11.5s)
        if not (7.8 <= cur_t <= 11.5):
            freq = notes[step % len(notes)]
            pan = 0.2 if step % 2 == 0 else -0.2
            amp = 0.07 if step % 4 != 0 else 0.12
            add_sine_pulse(freq, cur_t, 0.35, amp=amp, pan=pan)
        cur_t += 0.25 # 120 bpm 16th notes
        step += 1

    # 3. Foley: Terminal code streaming clicks (t = 2.0s - 7.5s)
    for k in range(30):
        add_click(2.2 + k * 0.16 + np.random.uniform(-0.02, 0.02), freq_hz=2800 + k * 20, amp=0.04)

    # 4. Foley: Glitch impact & Rate Limit 429 Error Crash (t = 7.5s)
    idx_err = int(7.5 * SR)
    n_err = int(0.4 * SR)
    tt_err = np.linspace(0, 0.4, n_err, endpoint=False)
    crash = (np.sin(2 * np.pi * 110 * tt_err) * np.exp(-tt_err * 8.0) * 0.35 +
             np.random.normal(0, 1, n_err) * np.exp(-tt_err * 25.0) * 0.25)
    left[idx_err:idx_err+n_err] += crash
    right[idx_err:idx_err+n_err] += crash

    # Complete digital silence from 8.0s to 11.0s (Keynote freeze)
    idx_sil0 = int(8.0 * SR)
    idx_sil1 = int(11.0 * SR)
    left[idx_sil0:idx_sil1] = 0.0
    right[idx_sil0:idx_sil1] = 0.0

    # 5. Foley: Gateway Boot Sub-drop & Key Press (t = 12.5s)
    idx_boot = int(12.5 * SR)
    n_boot = int(1.2 * SR)
    tt_boot = np.linspace(0, 1.2, n_boot, endpoint=False)
    sub_drop_freq = np.linspace(160.0, 42.0, n_boot)
    sub_drop = np.sin(2 * np.pi * np.cumsum(sub_drop_freq) / SR) * np.exp(-tt_boot * 2.5) * 0.35
    left[idx_boot:idx_boot+n_boot] += sub_drop
    right[idx_boot:idx_boot+n_boot] += sub_drop
    add_click(12.5, freq_hz=4200, amp=0.15)

    # 6. Foley: Snap-grid card sweeps for 40+ Model Matrix (t = 26.5s, 28.5s, 31.0s, 33.5s)
    for sweep_t, f_base in [(26.5, 440), (28.5, 554), (31.0, 659), (33.5, 880)]:
        add_sine_pulse(f_base, sweep_t, 0.6, amp=0.14, pan=-0.2)
        add_click(sweep_t, freq_hz=3600, amp=0.08)

    # 7. Foley: Live 3-Tier Fallback Failover Shift (t = 40.5s - 43.0s)
    # Tier 1 red blip (t=41.0s) -> Instant Lime Reroute Pulse (t=41.2s)
    add_click(41.0, freq_hz=880, amp=0.10) # warning blip
    idx_route = int(41.2 * SR)
    n_route = int(0.8 * SR)
    tt_route = np.linspace(0, 0.8, n_route, endpoint=False)
    route_freq = np.linspace(350.0, 1200.0, n_route)
    route_sweep = np.sin(2 * np.pi * np.cumsum(route_freq) / SR) * np.exp(-tt_route * 4.0) * 0.25
    left[idx_route:idx_route+n_route] += route_sweep
    right[idx_route:idx_route+n_route] += route_sweep

    # 8. Foley: Giant Stat "0 ms" Scramble grains (t = 46.0s - 48.0s)
    for g_t in np.linspace(46.0, 47.8, 16):
        add_click(g_t, freq_hz=np.random.choice([3200, 4800, 6000]), amp=0.05, pan=0.1)
    # Lock chime at 48.0s
    add_sine_pulse(880.0, 48.0, 1.2, amp=0.22, pan=0.0)
    add_sine_pulse(1760.0, 48.0, 0.8, amp=0.12, pan=0.0)

    # 9. Mix in voice narration with dynamic ducking
    cues_file = os.path.join(DIR, "cues.json")
    voice_track_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    voice_track_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    ducking = np.ones(TOTAL_SAMPLES, dtype=np.float32)

    if os.path.exists(cues_file):
        with open(cues_file, "r", encoding="utf-8") as f:
            cues = json.load(f)
        for c in cues:
            v_path = os.path.join(DIR, "voices", f"{c['id']}.wav")
            if os.path.exists(v_path):
                v_sr, raw_v = wavfile.read(v_path)
                if raw_v.dtype == np.int16:
                    v_data = raw_v.astype(np.float32) / 32768.0
                elif raw_v.dtype == np.int32:
                    v_data = raw_v.astype(np.float32) / 2147483648.0
                else:
                    v_data = raw_v.astype(np.float32)

                if v_sr != SR:
                    num_samples = int(len(v_data) * SR / v_sr)
                    v_data = scipy.signal.resample(v_data, num_samples)

                if v_data.ndim == 2:
                    vl, vr = v_data[:, 0], v_data[:, 1]
                else:
                    vl, vr = v_data, v_data

                idx_v = int(c["start"] * SR)
                n_v = min(len(vl), TOTAL_SAMPLES - idx_v)
                voice_track_l[idx_v:idx_v+n_v] += vl[:n_v] * 1.35
                voice_track_r[idx_v:idx_v+n_v] += vr[:n_v] * 1.35

                # Duck score and foley to 28% during speech
                d_start = max(0, int((c["start"] - 0.25) * SR))
                d_end = min(TOTAL_SAMPLES, int((c["end"] + 0.35) * SR))
                ducking[d_start:d_end] = 0.28

    # Smooth ducking envelope using fast FFT convolution
    kernel_size = int(0.20 * SR)
    kernel = np.ones(kernel_size, dtype=np.float32) / kernel_size
    ducking_smooth = scipy.signal.fftconvolve(ducking, kernel, mode='same').astype(np.float32)

    left = (left * ducking_smooth) + voice_track_l
    right = (right * ducking_smooth) + voice_track_r

    # Limiter
    out = np.stack([left, right], axis=1)
    peak = np.max(np.abs(out))
    if peak > 0.95:
        out = out / peak * 0.95

    raw_path = os.path.join(OUT_DIR, "raw_mix.wav")
    out_int16 = (np.clip(out, -1.0, 1.0) * 32767.0).astype(np.int16)
    wavfile.write(raw_path, SR, out_int16)
    print("Saved raw mix:", raw_path)

    # Master to -14.0 LUFS via ffmpeg loudnorm
    master_path = os.path.join(OUT_DIR, "mix.wav")
    cmd = [
        "ffmpeg", "-y", "-i", raw_path,
        "-af", "loudnorm=I=-14.0:LRA=7.0:TP=-1.5",
        "-ar", "48000",
        master_path
    ]
    subprocess.run(cmd, check=True)
    print("=== Audio Mastered to -14.0 LUFS:", master_path, "===")

if __name__ == "__main__":
    synth_foley_and_score()
