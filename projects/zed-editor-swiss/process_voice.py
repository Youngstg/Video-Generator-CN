import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\zed-editor-swiss"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.26  # Energetic, crisp, Swiss precision tempo

VO_LINES = [
    {
        "id": "v1",
        "lead": "HEGEMONI VS CODE",
        "text": "Selama satu dekade, VS Code mendominasi desktop developer. Tapi di baliknya, kita menjalankan browser web utuh yang boros RAM hanya untuk mengetik teks. Kenalkan: Zed.",
        "sub": "Selama satu dekade, VS Code mendominasi desktop developer. Tapi di baliknya, kita menjalankan browser web utuh yang boros RAM hanya untuk mengetik teks. Kenalkan: Zed."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Hancurkan lapisan web. Tidak ada Electron, Chromium, atau DOM tree. Pisau guillotine memangkas sampah memori hingga nol.",
        "sub": "Aturan satu. Hancurkan lapisan web: tanpa Electron, Chromium, atau DOM tree. Pisau guillotine memangkas memori hingga nol."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Rekayasa murni dari Rust. Diciptakan oleh pembuat Atom, Zed memanfaatkan seluruh thread CPU secara paralel tanpa jeda garbage collector.",
        "sub": "Aturan dua. Rekayasa murni Rust: Zed memanfaatkan seluruh thread CPU paralel tanpa jeda garbage collector."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. GPUI, rendering langsung ke chip GPU. Bebas dari CSS, ketukan tombol sampai ke piksel layar hanya dalam empat milidetik pada seratus dua puluh FPS.",
        "sub": "Aturan tiga. GPUI: rendering langsung ke GPU. Bebas CSS, ketukan tombol ke piksel hanya 4 milidetik pada 120 FPS."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Kolaborasi multiplayer instan via CRDT. Bukan ekstensi tambahan, melainkan arsitektur sinkronisasi bawaan.",
        "sub": "Aturan empat. Kolaborasi multiplayer instan via CRDT: arsitektur sinkronisasi bawaan tanpa ekstensi tambahan."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Dominasi lama telah berakhir. Zed adalah masa depan editor kode modern.",
        "sub": "Dominasi lama telah berakhir. Zed adalah masa depan editor kode modern."
    }
]

def fix_raw_pcm_to_wav(raw_path, headered_wav):
    with open(raw_path, "rb") as f:
        data = f.read()
    if data[:4] == b"RIFF":
        with open(headered_wav, "wb") as f:
            f.write(data)
    else:
        with wave.open(headered_wav, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(data)

def get_duration(wav_path):
    with wave.open(wav_path, "rb") as w:
        frames = w.getnframes()
        rate = w.getframerate()
        return frames / float(rate)

def main():
    print("Fixing raw PCM and accelerating voice clips to 48kHz...")
    processed_durations = {}
    for item in VO_LINES:
        raw_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        fixed_wav = os.path.join(VOICE_DIR, f"{item['id']}_fixed.wav")
        proc_path = os.path.join(VOICE_DIR, f"{item['id']}.wav")
        
        fix_raw_pcm_to_wav(raw_path, fixed_wav)
        
        cmd = [
            "ffmpeg", "-y", "-i", fixed_wav,
            "-filter:a", f"atempo={SPEED},aresample=48000",
            "-c:a", "pcm_s16le", proc_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(fixed_wav):
            os.remove(fixed_wav)
            
        d = get_duration(proc_path)
        processed_durations[item["id"]] = d
        print(f"  {item['id']}: {d:.2f}s (accelerated {SPEED}x)")

    # Target cue layout (Total 60.0s, beats on 120 BPM: 0.5s beat, 2.0s bar)
    start_times = {
        "v1": 0.8,
        "v2": 12.8,
        "v3": 22.0,
        "v4": 32.5,
        "v5": 43.5,
        "v6": 52.5
    }

    cues = []
    lines_manifest = []
    for item in VO_LINES:
        vid = item["id"]
        t0 = start_times[vid]
        dur = processed_durations[vid]
        t1 = round(t0 + dur, 2)
        cues.append({
            "id": vid,
            "lead": item["lead"],
            "t0": t0,
            "t1": t1,
            "dur": round(dur, 2),
            "text": item["text"],
            "sub": item["sub"]
        })
        lines_manifest.append({
            "id": vid,
            "lead": item["lead"],
            "start": t0,
            "end": t1,
            "text": item["text"],
            "sub": item["sub"]
        })

    # Validate collisions
    for i in range(len(cues) - 1):
        gap = cues[i+1]["t0"] - cues[i]["t1"]
        print(f"Gap between {cues[i]['id']} and {cues[i+1]['id']}: {gap:.2f}s")
        if gap < 0.3:
            raise ValueError(f"Voice collision detected between {cues[i]['id']} and {cues[i+1]['id']}! Gap: {gap:.2f}s")

    with open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2, ensure_ascii=False)
    with open(os.path.join(DIR, "lines.json"), "w", encoding="utf-8") as f:
        json.dump(lines_manifest, f, indent=2, ensure_ascii=False)

    # Generate SRT
    def fmt_srt(sec):
        ms = int((sec % 1) * 1000)
        s = int(sec)
        m = s // 60
        s = s % 60
        h = m // 60
        m = m % 60
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    srt_path = os.path.join(DIR, "subtitles_id.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for idx, c in enumerate(cues, 1):
            f.write(f"{idx}\n")
            f.write(f"{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'] + 0.3)}\n")
            f.write(f"{c['sub']}\n\n")

    print("\nSaved cues.json, lines.json, and subtitles_id.srt!")

if __name__ == "__main__":
    main()
