import os
import json
import base64
import time
import requests
import wave
import subprocess

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is missing!")

DIR = r"c:\Generate Video\projects\first-computer-blueprint"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Banyak yang mengira Enigma adalah sandi terkuat Nazi. Faktanya, komunikasi pribadi Adolf Hitler dilindungi mesin sandi yang jauh lebih rumit: Lorenz SZ-empat puluh dua.",
        "sub": "Bukan Enigma: Komunikasi pribadi Adolf Hitler dilindungi mesin sandi Lorenz SZ42."
    },
    {
        "id": "v2",
        "text": "Dengan kombinasi dua belas roda biner, kalkulasi manual butuh berminggu-minggu, membuat pesan perang selalu terlambat dipecahkan.",
        "sub": "Dengan 12 roda biner, hitungan manual butuh berminggu-minggu dan selalu terlambat."
    },
    {
        "id": "v3",
        "text": "Insinyur Tommy Flowers membuat terobosan radikal: merangkai seribu lima ratus tabung vakum agar logika komputer bekerja secepat elektron.",
        "sub": "Tommy Flowers merangkai 1.500 tabung vakum agar logika bekerja secepat elektron."
    },
    {
        "id": "v4",
        "text": "Pita data dibaca lima ribu karakter per detik, menemukan posisi kunci sandi tepat waktu sebelum pendaratan Normandia dimulai.",
        "sub": "Pita dibaca 5.000 karakter per detik, menemukan kunci sandi sebelum invasi Normandia."
    },
    {
        "id": "v5",
        "text": "Colossus memangkas Perang Dunia Kedua dua tahun lebih cepat. Sebentar, paham kan sekarang?",
        "sub": "Colossus memangkas Perang Dunia Kedua dua tahun lebih cepat. Sebentar, paham kan sekarang?"
    }
]

MODELS = [
    "gemini-3.1-flash-tts-preview",
    "gemini-3.8-flash-lite-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-tts",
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
                    print(f"  {mod} rate limited (429), pausing 10s...", flush=True)
                    time.sleep(10)
                else:
                    print(f"  {mod} returned status {resp.status_code}, trying next...", flush=True)
            except Exception as e:
                print(f"  Error with {mod}: {e}", flush=True)
                time.sleep(2)
    raise RuntimeError(f"Failed to generate voice for: {text}")

print("=== Synthesizing Voice Lines for Colossus Blueprint ===")
SCENE_STARTS = [1.5, 14.0, 24.5, 36.0, 51.5]

cues = []
last_end_time = 0.0

for idx, item in enumerate(VO_LINES):
    vid = item["id"]
    wav_24k = os.path.join(VOICE_DIR, f"{vid}_24k.wav")
    wav_48k = os.path.join(VOICE_DIR, f"{vid}.wav")
    
    if os.path.exists(wav_48k):
        os.remove(wav_48k)
    if os.path.exists(wav_24k):
        os.remove(wav_24k)
        
    print(f"Generating line {vid}: \"{item['text']}\"...")
    generate_voice_with_retry(item["text"], wav_24k)
    
    # Resample to 48kHz stereo
    cmd = [
        "ffmpeg", "-y", "-i", wav_24k,
        "-ar", "48000", "-ac", "2",
        wav_48k
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    if os.path.exists(wav_24k):
        os.remove(wav_24k)
    
    # Get actual duration of the voice file
    with wave.open(wav_48k, 'rb') as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
    
    target_start = SCENE_STARTS[idx]
    # Enforce minimum 1.5s gap after previous line
    actual_start = max(target_start, last_end_time + 1.5)
    actual_end = actual_start + dur
    last_end_time = actual_end
    
    cues.append({
        "id": vid,
        "start": round(actual_start, 2),
        "end": round(actual_end, 2),
        "dur": round(dur, 2),
        "text": item["text"],
        "sub": item["sub"]
    })
    print(f"  -> Duration: {dur:.2f}s | Timing: {actual_start:.2f}s to {actual_end:.2f}s")
    time.sleep(1)

print("\n--- Audio Cue Schedule Verification ---")
for i in range(len(cues)):
    c = cues[i]
    if i < len(cues) - 1:
        next_c = cues[i+1]
        gap = next_c["start"] - c["end"]
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) --> GAP: {gap:.2f}s before [{next_c['id']}]")
    else:
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) --> Outro to 56.0s: {56.0 - c['end']:.2f}s")

cues_file = os.path.join(DIR, "cues.json")
with open(cues_file, "w", encoding="utf-8") as f:
    json.dump(cues, f, indent=2, ensure_ascii=False)
print(f"\nSaved {cues_file}")

lines_file = os.path.join(DIR, "lines.json")
with open(lines_file, "w", encoding="utf-8") as f:
    json.dump(VO_LINES, f, indent=2, ensure_ascii=False)

def to_tc(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int(round((seconds - int(seconds)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

srt_path = os.path.join(DIR, "subtitles_id.srt")
with open(srt_path, "w", encoding="utf-8") as f:
    for i, c in enumerate(cues):
        f.write(f"{i+1}\n")
        f.write(f"{to_tc(c['start'])} --> {to_tc(c['end'])}\n")
        f.write(f"{c['sub']}\n\n")

print(f"Saved {srt_path}")
