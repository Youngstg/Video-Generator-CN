import os
import json
import wave
import subprocess

DIR = r"c:\Generate Video\projects\app-flow-assembly-line"
VOICES_DIR = os.path.join(DIR, "voices")

LINES = [
    {
        "id": "v1",
        "station": 1,
        "text": "Di balik satu klik di layar ponsel, form input Anda langsung dipecah menjadi paket data HTTP, dibungkus enkripsi TLS, dan meluncur menembus jaringan.",
        "target_start": 1.0
    },
    {
        "id": "v2",
        "station": 2,
        "text": "Di gerbang API Gateway, enkripsi dibuka, kuota rate-limit dihitung, dan tanda tangan digital JWT diverifikasi untuk memblokir paket berbahaya.",
        "target_start": 11.5
    },
    {
        "id": "v3",
        "station": 3,
        "text": "Masuk ke backend, teks JSON dibongkar menjadi variabel memori, aturan bisnis divalidasi, dan ORM mencetak kueri SQL terstruktur.",
        "target_start": 22.0
    },
    {
        "id": "v4",
        "station": 4,
        "text": "Di ruang database, mesin menelusuri indeks B-Tree, mengunci baris data, dan menulis transaksi ke log permanen dengan komit ACID.",
        "target_start": 32.5
    },
    {
        "id": "v5",
        "station": 6,
        "text": "Hasil baris data dibungkus ulang menjadi respons JSON dua ratus OK, terbang kembali ke browser, dan GPU melukis layar Anda dalam sekejap mata.",
        "target_start": 44.5
    }
]

def main():
    print("Processing energetic voice lines with atempo=1.22...")
    cues = []
    
    for item in LINES:
        vid = item["id"]
        txt = item["text"]
        src_wav = os.path.join(VOICES_DIR, f"{vid}.wav")
        proc_wav = os.path.join(VOICES_DIR, f"{vid}_fast.wav")
        
        # Apply atempo=1.22 for punchy, energetic documentary delivery
        subprocess.run([
            "ffmpeg", "-y", "-i", src_wav,
            "-af", "atempo=1.22",
            "-ar", "48000", "-ac", "2",
            proc_wav
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
        # Replace original with processed
        os.replace(proc_wav, src_wav)
        
        with wave.open(src_wav, "r") as wf:
            dur = wf.getnframes() / float(wf.getframerate())
            
        print(f"-> {vid}: {dur:.2f}s")
        cues.append({
            "id": vid,
            "station": item.get("station", 1),
            "text": txt,
            "start": item["target_start"],
            "duration": dur,
            "end": item["target_start"] + dur
        })
        
    # Check for collisions and adjust if needed
    for i in range(len(cues) - 1):
        curr_cue = cues[i]
        next_cue = cues[i + 1]
        gap = next_cue["start"] - curr_cue["end"]
        print(f"Gap between {curr_cue['id']} and {next_cue['id']}: {gap:.2f}s")
        if gap < 0.8:
            new_start = round(curr_cue["end"] + 1.2, 2)
            print(f"  Adjusting {next_cue['id']} start from {next_cue['start']} to {new_start}")
            next_cue["start"] = new_start
            next_cue["end"] = new_start + next_cue["duration"]
            
    # Print final cue timings
    for c in cues:
        print(f"  {c['id']}: {c['start']:.2f}s -> {c['end']:.2f}s (dur: {c['duration']:.2f}s)")
        
    with open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2, ensure_ascii=False)
        
    def fmt_srt(sec):
        h = int(sec // 3600)
        m = int((sec % 3600) // 60)
        s = int(sec % 60)
        ms = int(round((sec - int(sec)) * 1000))
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
        
    srt_lines = []
    for idx, c in enumerate(cues, 1):
        s_str = fmt_srt(c["start"])
        e_str = fmt_srt(c["end"] + 0.3)
        srt_lines.append(f"{idx}\n{s_str} --> {e_str}\n{c['text']}\n")
        
    with open(os.path.join(DIR, "subtitles_id.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))
        
    print("Voice processing complete with verified gaps and punchy energetic pacing.")

if __name__ == "__main__":
    main()
