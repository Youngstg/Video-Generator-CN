import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\ghostty-terminal-swiss"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.08  # Relaxed, natural, authoritative Swiss precision tempo (not rushed)

VO_LINES = [
    {
        "id": "v1",
        "lead": "FENOMENA GHOSTTY",
        "text": "Setelah membangun HashiCorp, Mitchell Hashimoto kembali ke baris kode untuk menciptakan mahakarya baru. Kenalkan: Ghostty, terminal emulator yang sedang mengguncang komunitas developer dunia.",
        "sub": "Setelah membangun HashiCorp, Mitchell Hashimoto kembali menciptakan mahakarya baru: Ghostty, terminal emulator kelas dunia."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Dibangun murni dengan bahasa Zig. Tanpa alur tersembunyi, tanpa garbage collector, dan seluruh alokasi memori dikendalikan secara eksplisit lewat arena allocator.",
        "sub": "Aturan satu. Dibangun murni bahasa Zig: tanpa alur tersembunyi, tanpa garbage collector, memori dikendalikan eksplisit lewat arena allocator."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Interoperabilitas C tanpa jembatan FFI. Compiler Zig mengimpor pustaka HarfBuzz dan FreeType secara langsung ke dalam biner dengan overhead nol nanodetik.",
        "sub": "Aturan dua. Interoperabilitas C tanpa FFI: Zig mengimpor pustaka HarfBuzz dan FreeType langsung dengan overhead nol nanodetik."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. Tipografi tanpa cacat. Ghostty merender garis kotak tabel sebagai geometri vektor langsung, bukan font glyph, serta membentuk ligatur kode kompleks lewat mesin HarfBuzz.",
        "sub": "Aturan tiga. Tipografi tanpa cacat: garis tabel dirender sebagai geometri vektor langsung, serta ligatur kode kompleks via HarfBuzz."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Akselerasi grafis natif Metal dan OpenGL. Menghasilkan respons ketukan dua milidetik dan pergerakan layar mulus seratus dua puluh frame per detik.",
        "sub": "Aturan empat. Akselerasi grafis Metal & OpenGL: respons ketukan 2 milidetik dan pergerakan mulus 120 FPS."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Terminal bukan lagi sekadar layar hitam kuno. Ghostty adalah standar baru komputasi modern.",
        "sub": "Terminal bukan lagi sekadar layar hitam kuno. Ghostty adalah standar baru komputasi modern."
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

    # Relaxed cue layout (Total 82.0s, beats on 120 BPM: 0.5s beat, 2.0s bar)
    start_times = {
        "v1": 1.0,
        "v2": 15.0,
        "v3": 29.0,
        "v4": 43.0,
        "v5": 59.0,
        "v6": 73.0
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
