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

DIR = r"c:\Generate Video\projects\harddisk-color-coded"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Di dalam harddisk Anda bekerja mekanisme paling ekstrem di dunia: piringan berkecepatan seratus dua puluh kilometer per jam dan jarum pencari yang berakselerasi empat ratus G.",
        "sub": "Mekanisme paling ekstrem: Piringan berkecepatan 120 km/jam & akselerasi 400 G."
    },
    {
        "id": "v2",
        "text": "Sistem pertama adalah piringan magnetik yang diputar spindle motor tujuh ribu dua ratus RPM, menciptakan badai angin mikro di dalam ruang kedap udara.",
        "sub": "Sistem 1: Piringan magnetik berputar 7.200 RPM, menciptakan badai angin mikro."
    },
    {
        "id": "v3",
        "text": "Sistem kedua: voice coil motor bertenaga magnet neodymium, menggerakkan lengan jarum melintasi ratusan ribu lintasan data hanya dalam hitungan milidetik.",
        "sub": "Sistem 2: Voice coil magnetik menggerakkan lengan melintasi ribuan lintasan dalam milidetik."
    },
    {
        "id": "v4",
        "text": "Sistem ketiga adalah ujung head pembaca. Ia tidak pernah menyentuh piringan, melainkan terbang di atas bantalan udara setinggi tiga nanometer—lebih tipis dari helai DNA.",
        "sub": "Sistem 3: Head pembaca melayang setinggi 3 nanometer di atas bantalan udara mikro."
    },
    {
        "id": "v5",
        "text": "Menyimpan triliunan data digital tanpa satu pun tabrakan. Sebentar, paham kan sekarang?",
        "sub": "Menyimpan triliunan data digital tanpa satu pun tabrakan. Sebentar, paham kan sekarang?"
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

print("=== Synthesizing Voice Lines for Harddisk Color-Coded Mechanism ===")
SCENE_STARTS = [1.8, 12.0, 23.5, 35.5, 52.0]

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
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) --> Outro to 60.0s: {60.0 - c['end']:.2f}s")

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
