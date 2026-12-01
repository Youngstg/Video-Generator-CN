import os
import sys
import json
import wave
import subprocess
from pathlib import Path

DIR = Path("c:/Generate Video/projects/9router-keynote")
OUT_DIR = DIR / "voices"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICE_SCRIPT = [
    {
        "id": "v1",
        "target_start": 1.8,
        "text": "Pernahkah asisten coding AI Anda mendadak mati di tengah solusi rumit, hanya karena terkena limit kuota empat dua sembilan?",
        "sub": "Pernahkah asisten AI coding Anda mendadak mati akibat limit kuota 429?"
    },
    {
        "id": "v2",
        "target_start": 14.0,
        "text": "Inilah sembilan router: local AI gateway open-source yang berjalan senyap di komputer Anda pada port dua puluh seratus dua puluh delapan.",
        "sub": "Inilah 9Router: Local AI Gateway open-source pada port 20128."
    },
    {
        "id": "v3",
        "target_start": 26.5,
        "text": "Bukan hanya satu penyedia, ia menyatukan lebih dari empat puluh provider dan seratus model AI ke dalam satu antarmuka universal.",
        "sub": "Menghubungkan 40+ provider dan 100+ model AI ke satu antarmuka."
    },
    {
        "id": "v4",
        "target_start": 39.0,
        "text": "Melalui smart three-tier fallback, saat kuota utama habis, aliran dialihkan otomatis dalam hitungan milidetik tanpa menghentikan kerja Anda.",
        "sub": "Smart 3-Tier Fallback: Aliran dialihkan otomatis dalam hitungan milidetik."
    },
    {
        "id": "v5",
        "target_start": 51.5,
        "text": "Nol milidetik downtime, kendali penuh di tangan Anda. Sebentar, paham kan sekarang?",
        "sub": "0 ms downtime, kendali penuh di tangan Anda. 9Router."
    }
]

VOICE_NAME = "id-ID-ArdiNeural"

def generate_voice_edge(text, out_wav_48k):
    temp_mp3 = OUT_DIR / "temp.mp3"
    # edge-tts CLI call
    cmd_tts = [
        "edge-tts",
        "--voice", VOICE_NAME,
        "--rate=-4%",
        "--text", text,
        "--write-media", str(temp_mp3)
    ]
    subprocess.run(cmd_tts, check=True)
    
    # Resample to 48kHz stereo WAV
    cmd_ff = [
        "ffmpeg", "-y", "-i", str(temp_mp3),
        "-ar", "48000", "-ac", "2",
        str(out_wav_48k)
    ]
    subprocess.run(cmd_ff, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    if temp_mp3.exists():
        temp_mp3.unlink()

def get_duration(wav_path):
    with wave.open(str(wav_path), 'rb') as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        return frames / float(rate)

print("=== Synthesizing Voice Lines for 9Router Dark Tech Keynote ===", flush=True)

cues = []
current_start = 1.8

for item in VOICE_SCRIPT:
    v_id = item["id"]
    text = item["text"]
    out_wav = OUT_DIR / f"{v_id}.wav"
    
    print(f"Generating line {v_id}: \"{text}\"...", flush=True)
    generate_voice_edge(text, str(out_wav))
    dur = get_duration(out_wav)
    
    start = max(current_start, item["target_start"])
    end = start + dur
    print(f"  -> Duration: {dur:.2f}s | Timing: {start:.2f}s to {end:.2f}s", flush=True)
    
    cues.append({
        "id": v_id,
        "start": round(start, 2),
        "end": round(end, 2),
        "dur": round(dur, 2),
        "text": text,
        "sub": item["sub"]
    })
    
    # 1.5s breathing gap before next line
    current_start = end + 1.50

print("\n--- Audio Cue Schedule Verification ---", flush=True)
for i, c in enumerate(cues):
    gap_info = ""
    if i < len(cues) - 1:
        next_start = cues[i+1]["start"]
        gap = next_start - c["end"]
        gap_info = f" --> GAP: {gap:.2f}s before [{cues[i+1]['id']}]"
    else:
        gap_info = f" --> Outro to 60.0s: {60.0 - c['end']:.2f}s"
    print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s){gap_info}", flush=True)

cues_path = DIR / "cues.json"
with open(cues_path, "w", encoding="utf-8") as f:
    json.dump(cues, f, indent=2, ensure_ascii=False)
print(f"\nSaved {cues_path}")

# SRT Subtitles
def fmt_srt(t):
    hrs = int(t // 3600)
    mins = int((t % 3600) // 60)
    secs = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"

srt_path = DIR / "subtitles_id.srt"
with open(srt_path, "w", encoding="utf-8") as f:
    for idx, c in enumerate(cues, 1):
        f.write(f"{idx}\n")
        f.write(f"{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}\n")
        f.write(f"{c['sub']}\n\n")
print(f"Saved {srt_path}")
