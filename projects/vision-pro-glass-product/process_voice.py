import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\vision-pro-glass-product"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.08  # Relaxed natural tempo

VO_LINES = [
    {
        "id": "v1",
        "lead": "OPTIK TIGA DIMENSI",
        "text": "Satu lempeng kaca tiga dimensi terpoles presisi, membungkus fusi dunia digital dan fisik. Kenalkan Apple Vision Pro, komputer spasial revolusioner.",
        "sub": "Satu lempeng kaca tiga dimensi terpoles presisi membungkus fusi dunia digital dan fisik: Apple Vision Pro."
    },
    {
        "id": "v2",
        "lead": "RESOLUSI MIKRO-OLED",
        "text": "Melalui optik pancake tiga elemen, dua layar mikro-OLED memuat dua puluh tiga juta piksel. Memadatkan ketajaman lebih dari empat K ke setiap mata Anda.",
        "sub": "Optik pancake katadioptrik dan dua layar mikro-OLED: 23 juta piksel memadatkan ketajaman 4K per mata."
    },
    {
        "id": "v3",
        "lead": "ARSITEKTUR CIP GANDA",
        "text": "Didukung arsitektur cip ganda M dua dan R satu khusus. Mengolah data dua belas kamera dan lima sensor dalam dua belas milidetik secepat kedipan mata.",
        "sub": "Arsitektur cip ganda M2 dan R1: Mengolah 12 kamera dan sensor dalam 12 milidetik secepat kedipan mata."
    },
    {
        "id": "v4",
        "lead": "AUDIO RAY TRACING",
        "text": "Pemetaan akustik ruang dan audio ray tracing menghadirkan suara spasial yang membaur alami, seolah bersumber langsung dari lingkungan fisik Anda.",
        "sub": "Pemetaan akustik ruang dan audio ray tracing menghadirkan suara spasial yang menyatu dengan lingkungan."
    },
    {
        "id": "v5",
        "lead": "ERA KOMPUTASI SPASIAL",
        "text": "Bukan sekadar penampil layar, melainkan kanvas komputasi spasial tanpa batas. Mengubah cara kita berinteraksi dengan dunia selamanya.",
        "sub": "Bukan sekadar layar, melainkan kanvas komputasi spasial murni: Mengubah interaksi digital selamanya."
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

    # Relaxed cue layout (Total 64.0s, beats on 120 BPM: 0.5s beat, 2.0s bar)
    start_times = {
        "v1": 1.0,
        "v2": 13.0,
        "v3": 26.5,
        "v4": 41.0,
        "v5": 53.0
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

    # Generate SRT subtitles
    srt_path = os.path.join(DIR, "subtitles_id.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for idx, c in enumerate(cues, 1):
            s_h = int(c["t0"] // 3600)
            s_m = int((c["t0"] % 3600) // 60)
            s_s = int(c["t0"] % 60)
            s_ms = int(round((c["t0"] % 1) * 1000))

            e_h = int(c["t1"] // 3600)
            e_m = int((c["t1"] % 3600) // 60)
            e_s = int(c["t1"] % 60)
            e_ms = int(round((c["t1"] % 1) * 1000))

            f.write(f"{idx}\n")
            f.write(f"{s_h:02d}:{s_m:02d}:{s_s:02d},{s_ms:03d} --> {e_h:02d}:{e_m:02d}:{e_s:02d},{e_ms:03d}\n")
            f.write(f"{c['sub']}\n\n")

    print(f"Generated cues.json and {srt_path} successfully!")

if __name__ == "__main__":
    main()
