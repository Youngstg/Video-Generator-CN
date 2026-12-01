import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\bitchord-glass-product"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.08  # Relaxed natural tempo

VO_LINES = [
    {
        "id": "v1",
        "lead": "PENGENALAN",
        "text": "Bagaimana jika katalog tak terbatas YouTube Music bertemu dengan keanggunan desain Apple Music? Kenalkan BitChord, pemutar musik open-source generasi baru.",
        "sub": "Katalog tak terbatas YouTube Music berpadu dengan keanggunan desain Apple Music: Kenalkan BitChord."
    },
    {
        "id": "v2",
        "lead": "ESTETIKA KACA",
        "text": "Dibalut antarmuka kaca buram cair yang memukau. Warna gradien mengalir dinamis mengikuti cover album, ditemani lirik animasi yang bernapas sinkron kata demi kata.",
        "sub": "Antarmuka kaca buram cair dengan gradien dinamis dan lirik animasi sinkron kata-per-kata."
    },
    {
        "id": "v3",
        "lead": "ARSITEKTUR AUDIO",
        "text": "Bagi para penikmat audio, sasis kaca terbuka menampilkan mesin suara murni. Dukungan USB DAC bit-perfect dan integrasi streaming Hi-Res Lossless tanpa kompresi.",
        "sub": "Mesin suara murni: Dukungan USB DAC bit-perfect dan integrasi streaming Hi-Res Lossless tanpa kompresi."
    },
    {
        "id": "v4",
        "lead": "FITUR PINTAR",
        "text": "Transisi cerdas Automix mencocokkan tempo antar-lagu secara otomatis, sementara tombol Best Part langsung membawa Anda ke momen musik paling berkesan.",
        "sub": "Transisi cerdas Automix mencocokkan tempo lagu, dan tombol Best Part melompat ke momen terbaik."
    },
    {
        "id": "v5",
        "lead": "KEBEBASAN MUSIK",
        "text": "Tanpa iklan, tanpa biaya langganan, dan sepenuhnya open-source. BitChord adalah standar baru menikmati musik di genggaman Anda.",
        "sub": "Tanpa iklan, tanpa biaya langganan, 100% open-source: BitChord adalah standar baru musik modern."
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
