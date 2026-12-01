import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\discord-rust-swiss"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.08  # Relaxed, natural, authoritative Swiss precision tempo (not rushed)

VO_LINES = [
    {
        "id": "v1",
        "lead": "DILEMA ELECTRON",
        "text": "Selama hampir satu dekade, Discord menemani jutaan gamer dan developer. Namun di baliknya, kita menjalankan browser web lengkap yang rakus memori dan memicu stutter di tengah game.",
        "sub": "Selama satu dekade Discord menemani jutaan pengguna, tapi di baliknya kita menjalankan browser web lengkap yang rakus memori."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Belajar dari kesuksesan backend. Pada tahun 2020, Discord membuktikan migrasi dari Go ke Rust memangkas lonjakan latensi dua detik menjadi garis datar instan.",
        "sub": "Aturan satu. Belajar dari backend: tahun 2020 Discord membuktikan migrasi Go ke Rust memangkas latensi 2 detik jadi garis datar."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Hancurkan lapisan web di desktop. Tidak ada lagi bundle Chromium dua ratus megabyte. Pisau guillotine memangkas sampah memori hingga nol.",
        "sub": "Aturan dua. Hancurkan lapisan web: tanpa bundle Chromium 200 MB, pisau guillotine memangkas sampah memori hingga nol."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. Mesin audio dan data berkecepatan bare-metal. Pemrosesan suara WebRTC, peredam bising Krisp, dan gateway chat kini berjalan murni di memori Rust tanpa jeda alokasi heap.",
        "sub": "Aturan tiga. Mesin audio WebRTC, peredam bising Krisp, dan gateway chat kini berjalan murni di memori Rust tanpa jeda alokasi heap."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Efisiensi perangkat keras ekstrem. Penggunaan memori turun drastis dari satu gigabyte menjadi delapan puluh lima megabyte, dengan nol lonjakan garbage collector.",
        "sub": "Aturan empat. Efisiensi ekstrem: RAM turun dari 1 GB menjadi 85 MB, dengan nol lonjakan garbage collector."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Era aplikasi web lambat di desktop telah usai. Discord bertenaga Rust adalah revolusi performa nyata.",
        "sub": "Era aplikasi web lambat telah usai. Discord bertenaga Rust adalah revolusi performa nyata."
    }
]

def get_duration(wav_path):
    with wave.open(wav_path, "rb") as w:
        frames = w.getnframes()
        rate = w.getframerate()
        return frames / float(rate)

def main():
    print(f"Accelerating voice clips to 48kHz with natural speed {SPEED}x...")
    processed_durations = {}
    for item in VO_LINES:
        raw_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        proc_path = os.path.join(VOICE_DIR, f"{item['id']}.wav")
        
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-filter:a", f"atempo={SPEED},aresample=48000",
            "-c:a", "pcm_s16le", proc_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            
        d = get_duration(proc_path)
        processed_durations[item["id"]] = d
        print(f"  {item['id']}: {d:.2f}s (natural tempo {SPEED}x)")

    # Relaxed cue layout (Total 86.0s, beats on 120 BPM: 0.5s beat, 2.0s bar)
    start_times = {
        "v1": 1.0,
        "v2": 15.5,
        "v3": 31.5,
        "v4": 45.5,
        "v5": 61.5,
        "v6": 75.5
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
        if gap < 0.2:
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

    print("\nSaved cues.json, lines.json, and subtitles_id.srt with relaxed pacing!")

if __name__ == "__main__":
    main()
