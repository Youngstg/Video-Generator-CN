import os
import sys
import json
import numpy as np
from scipy.io import wavfile
import scipy.signal
import subprocess

SR = 48000
DUR = 60.0
TOTAL_SAMPLES = int(SR * DUR)

def synth_foley_and_score():
    t = np.linspace(0, DUR, TOTAL_SAMPLES, endpoint=False)
    left = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    right = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    def add_marimba(pitch_hz, start_s, dur_s, amp=0.18, pan=0.0):
        idx0 = int(start_s * SR)
        n = int(dur_s * SR)
        if idx0 >= TOTAL_SAMPLES: return
        n = min(n, TOTAL_SAMPLES - idx0)
        tt = np.linspace(0, dur_s, n, endpoint=False)
        env = np.exp(-tt * 6.5)
        # Fund + 3rd harmonic
        sig = (np.sin(2 * np.pi * pitch_hz * tt) * 0.75 +
               np.sin(2 * np.pi * pitch_hz * 3.0 * tt) * 0.25) * env * amp
        pL = np.cos((pan + 1) * np.pi / 4)
        pR = np.sin((pan + 1) * np.pi / 4)
        left[idx0:idx0+n] += sig * pL
        right[idx0:idx0+n] += sig * pR

    def add_rf_chirp(start_s, f0, f1, dur_s, amp=0.12, pan=0.0):
        idx0 = int(start_s * SR)
        n = int(dur_s * SR)
        if idx0 >= TOTAL_SAMPLES: return
        n = min(n, TOTAL_SAMPLES - idx0)
        tt = np.linspace(0, dur_s, n, endpoint=False)
        env = np.sin(np.pi * tt / dur_s) ** 2
        freqs = np.linspace(f0, f1, n)
        phase = 2 * np.pi * np.cumsum(freqs) / SR
        sig = np.sin(phase) * env * amp
        pL = np.cos((pan + 1) * np.pi / 4)
        pR = np.sin((pan + 1) * np.pi / 4)
        left[idx0:idx0+n] += sig * pL
        right[idx0:idx0+n] += sig * pR

    # 1. Background minimal rhythmic pulse (Marimba & Vibraphone pattern)
    chords = [
        (261.63, 329.63, 392.00), # C major
        (293.66, 349.23, 440.00), # D minor
        (220.00, 261.63, 329.63), # A minor
        (349.23, 440.00, 523.25), # F major
    ]

    tempo_s = 0.50 # 120 bpm eighth-notes
    cur_t = 0.5
    step = 0
    while cur_t < 58.5:
        # Climax quiet window (46.5s - 52.5s)
        if not (46.5 <= cur_t <= 52.5):
            ch = chords[(step // 16) % len(chords)]
            note = ch[step % len(ch)]
            pan = 0.25 if step % 2 == 0 else -0.25
            amp = 0.08 if step % 4 != 0 else 0.14
            add_marimba(note, cur_t, 0.45, amp=amp, pan=pan)
        cur_t += tempo_s
        step += 1

    # 2. Foley: USB Mechanical insertion & latch click (t = 2.2s)
    idx_usb = int(2.2 * SR)
    n_usb = int(0.25 * SR)
    tt_usb = np.linspace(0, 0.25, n_usb, endpoint=False)
    click = (np.random.normal(0, 1, n_usb) * np.exp(-tt_usb * 40.0) * 0.35 +
             np.sin(2 * np.pi * 1800 * tt_usb) * np.exp(-tt_usb * 30.0) * 0.25)
    left[idx_usb:idx_usb+n_usb] += click * 0.7
    right[idx_usb:idx_usb+n_usb] += click * 0.7

    # 3. Foley: 5V VBUS capacitor charge hum (t = 3.0s to 14.0s)
    idx_vbus = int(3.0 * SR)
    n_vbus = int(11.0 * SR)
    tt_vbus = np.linspace(0, 11.0, n_vbus, endpoint=False)
    hum_freq = np.linspace(60.0, 120.0, n_vbus)
    hum = np.sin(2 * np.pi * np.cumsum(hum_freq) / SR) * 0.04 * (1.0 - np.exp(-tt_vbus * 2.0))
    left[idx_vbus:idx_vbus+n_vbus] += hum * 0.6
    right[idx_vbus:idx_vbus+n_vbus] += hum * 0.6

    # 4. Foley: 2.4 GHz Frequency-hopping RF micro-chirps during seeking (t = 27s to 37s)
    for hop_t, f in [(27.5, 2400), (29.0, 3100), (31.0, 2800), (33.2, 3400), (35.0, 2600)]:
        add_rf_chirp(hop_t, f, f * 1.15, 0.08, amp=0.10, pan=-0.3)

    # 5. Foley: Climax 1/50x Slow-Motion RF Packet Burst & CRC16 OK pulse (t = 47.5s - 51.5s)
    idx_climax = int(47.5 * SR)
    n_climax = int(4.0 * SR)
    tt_cx = np.linspace(0, 4.0, n_climax, endpoint=False)
    pulse_freq = np.linspace(440.0, 880.0, n_climax)
    pulse_env = np.sin(np.pi * tt_cx / 4.0) ** 2
    em_wave = np.sin(2 * np.pi * np.cumsum(pulse_freq) / SR) * pulse_env * 0.22
    left[idx_climax:idx_climax+n_climax] += em_wave * 0.8
    right[idx_climax:idx_climax+n_climax] += em_wave * 0.8

    # Packet latch click (t = 49.5s)
    idx_crc = int(49.5 * SR)
    n_crc = int(0.15 * SR)
    tt_crc = np.linspace(0, 0.15, n_crc, endpoint=False)
    crc_click = (np.sin(2 * np.pi * 3200 * tt_crc) * np.exp(-tt_crc * 50.0) * 0.35 +
                 np.sin(2 * np.pi * 4800 * tt_crc) * np.exp(-tt_crc * 65.0) * 0.25)
    left[idx_crc:idx_crc+n_crc] += crc_click * 0.9
    right[idx_crc:idx_crc+n_crc] += crc_click * 0.9

    # 6. Mix in voice narration with ducking
    cues_file = "c:/Generate Video/projects/dongle-connection/cues.json"
    voice_track_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    voice_track_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    ducking = np.ones(TOTAL_SAMPLES, dtype=np.float32)

    if os.path.exists(cues_file):
        with open(cues_file, "r", encoding="utf-8") as f:
            cues = json.load(f)
        for c in cues:
            v_path = f"c:/Generate Video/projects/dongle-connection/voices/{c['id']}.wav"
            if os.path.exists(v_path):
                v_sr, raw_v = wavfile.read(v_path)
                # Convert to float32 -1.0 .. 1.0
                if raw_v.dtype == np.int16:
                    v_data = raw_v.astype(np.float32) / 32768.0
                elif raw_v.dtype == np.int32:
                    v_data = raw_v.astype(np.float32) / 2147483648.0
                elif raw_v.dtype == np.uint8:
                    v_data = (raw_v.astype(np.float32) - 128.0) / 128.0
                else:
                    v_data = raw_v.astype(np.float32)

                # Resample if sample rate differs from 48000
                if v_sr != SR:
                    num_samples = int(len(v_data) * SR / v_sr)
                    v_data = scipy.signal.resample(v_data, num_samples)

                # Check channels
                if v_data.ndim == 2:
                    vl = v_data[:, 0]
                    vr = v_data[:, 1]
                else:
                    vl = v_data
                    vr = v_data

                idx_v = int(c["start"] * SR)
                n_v = min(len(vl), TOTAL_SAMPLES - idx_v)
                voice_track_l[idx_v:idx_v+n_v] += vl[:n_v] * 1.30
                voice_track_r[idx_v:idx_v+n_v] += vr[:n_v] * 1.30

                # Duck music & foley during speech (to 30%)
                d_start = max(0, int((c["start"] - 0.25) * SR))
                d_end = min(TOTAL_SAMPLES, int((c["end"] + 0.35) * SR))
                ducking[d_start:d_end] = 0.30

    # Smooth ducking envelope (200ms kernel)
    kernel_size = int(0.20 * SR)
    kernel = np.ones(kernel_size) / kernel_size
    ducking_smooth = np.convolve(ducking, kernel, mode='same')

    # Apply ducking to score and foley, then layer voice
    left = (left * ducking_smooth) + voice_track_l
    right = (right * ducking_smooth) + voice_track_r

    # Master limiter & soft clip
    out = np.stack([left, right], axis=1)
    peak = np.max(np.abs(out))
    if peak > 0.95:
        out = out / peak * 0.95

    raw_path = "c:/Generate Video/projects/dongle-connection/out/raw_mix.wav"
    out_int16 = (np.clip(out, -1.0, 1.0) * 32767.0).astype(np.int16)
    wavfile.write(raw_path, SR, out_int16)
    print("Saved raw mix:", raw_path)

    # Master to -14.0 LUFS using ffmpeg loudnorm
    master_path = "c:/Generate Video/projects/dongle-connection/out/mix.wav"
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
