import os
import sys
import json
import time
import base64
import wave
import requests
from pathlib import Path

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    print("ERROR: GEMINI_API_KEY not set!")
    sys.exit(1)

OUT_DIR = Path("c:/Generate Video/projects/dongle-connection/voices")
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICE_SCRIPT = [
    {
        "id": "v1",
        "target_start": 1.8,
        "text": "Di balik bodi sekecil ujung jari, dongle nirkabel menyimpan keajaiban komunikasi radio super cepat yang menghubungkan periferal ke komputer dalam waktu kurang dari satu milidetik.",
        "sub": "Di balik bodi sekecil ujung jari: Komunikasi radio super cepat berlatensi di bawah 1 milidetik."
    },
    {
        "id": "v2",
        "target_start": 15.0,
        "text": "Sistem pertama adalah antarmuka USB: empat pin tembaga berlapis emas menerima daya lima volt dan langsung membangun jabat tangan data berkecepatan dua belas megabit per detik.",
        "sub": "Sistem 1: Empat pin USB berlapis emas menyalurkan daya 5V dan jabat tangan 12 Mbps."
    },
    {
        "id": "v3",
        "target_start": 27.0,
        "text": "Sistem kedua adalah otak silikon di tengahnya. Chip radio ini memproses paket data, mengunci frekuensi dengan kristal kuarsa, dan melompat di antara puluhan kanal dua koma empat gigahertz.",
        "sub": "Sistem 2: SoC radio memproses paket, mengunci kristal kuarsa, dan melompat di kanal 2.4 GHz."
    },
    {
        "id": "v4",
        "target_start": 39.0,
        "text": "Sistem ketiga adalah antena mikro di ujung papan. Jalur tembaga berkelok ini mengubah gelombang elektromagnetik dari udara menjadi sinyal listrik murni berkecepatan cahaya.",
        "sub": "Sistem 3: Antena mikro tembaga mengubah gelombang radio menjadi sinyal berkecepatan cahaya."
    },
    {
        "id": "v5",
        "target_start": 52.5,
        "text": "Setiap klik dan geseran kursor tiba seketika tanpa kabel yang terlihat. Sebentar, paham kan sekarang?",
        "sub": "Setiap klik tiba seketika tanpa kabel yang terlihat. Sebentar, paham kan sekarang?"
    }
]

MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-pro-preview-tts"
]

def generate_voice_with_retry(text, out_wav_24k, max_attempts=5):
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{
            "parts": [{"text": text}]
        }],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": "Kore"
                    }
                }
            }
        }
    }
    for attempt in range(max_attempts):
        for mod in MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{mod}:generateContent?key={API_KEY}"
            print(f"  Attempt {attempt+1}: trying model {mod}...", flush=True)
            try:
                resp = requests.post(url, headers=headers, json=payload, timeout=60)
                if resp.status_code == 200:
                    data = resp.json()
                    part = data["candidates"][0]["content"]["parts"][0]
                    audio_data = base64.b64decode(part["inlineData"]["data"])
                    if audio_data[:4] == b"RIFF":
                        with open(out_wav_24k, "wb") as f:
                            f.write(audio_data)
                    else:
                        with wave.open(out_wav_24k, "wb") as wf:
                            wf.setnchannels(1)
                            wf.setsampwidth(2)
                            wf.setframerate(24000)
                            wf.writeframes(audio_data)
                    return
                elif resp.status_code == 429:
                    print(f"  {mod} rate limited (429), pausing 8s...", flush=True)
                    time.sleep(8)
                else:
                    print(f"  {mod} returned status {resp.status_code}, trying next...", flush=True)
            except Exception as e:
                print(f"  Error with {mod}: {e}", flush=True)
                time.sleep(2)
    raise RuntimeError(f"Failed to generate voice for: {text}")

def get_duration(wav_path):
    with wave.open(str(wav_path), 'rb') as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        return frames / float(rate)

print("=== Synthesizing Voice Lines for Dongle Connection Color-Coded Mechanism ===", flush=True)

cues = []
current_start = 1.8

for item in VOICE_SCRIPT:
    v_id = item["id"]
    text = item["text"]
    out_raw_24k = OUT_DIR / f"{v_id}_24k.wav"
    out_wav = OUT_DIR / f"{v_id}.wav"
    print(f"Generating line {v_id}: \"{text}\"...", flush=True)
    generate_voice_with_retry(text, str(out_raw_24k))
    
    # Resample to 48kHz stereo so pitch and speed match 48k project master
    import subprocess
    cmd = [
        "ffmpeg", "-y", "-i", str(out_raw_24k),
        "-ar", "48000", "-ac", "2",
        str(out_wav)
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    if out_raw_24k.exists():
        out_raw_24k.unlink()
        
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

cues_path = Path("c:/Generate Video/projects/dongle-connection/cues.json")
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

srt_path = Path("c:/Generate Video/projects/dongle-connection/subtitles_id.srt")
with open(srt_path, "w", encoding="utf-8") as f:
    for idx, c in enumerate(cues, 1):
        f.write(f"{idx}\n")
        f.write(f"{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}\n")
        f.write(f"{c['sub']}\n\n")
print(f"Saved {srt_path}")
