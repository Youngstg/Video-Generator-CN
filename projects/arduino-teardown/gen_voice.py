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

DIR = r"c:\Generate Video\projects\arduino-teardown"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

# Clean, punchy Indonesian script to prevent voice collisions and overlaps
VO_LINES = [
    {
        "id": "v1",
        "text": "Papan legendaris penggerak revolusi jutaan engineer dan robotika di dunia. Kenapa Arduino Uno begitu ikonik? Mari kita bongkar anatominya.",
        "sub": "Papan legendaris penggerak revolusi jutaan engineer & robotika. Kenapa Arduino Uno begitu ikonik? Mari kita bongkar."
    },
    {
        "id": "v2",
        "text": "Lapisan pertama: mikrokontroler utama ATmega tiga dua delapan P dalam soket DIP. Berdetak di enam belas megahertz dengan memori tiga puluh dua kilobyte.",
        "sub": "Lapisan 1: Mikrokontroler ATmega328P DIP-28 socketed @ 16 MHz & 32 KB Flash."
    },
    {
        "id": "v3",
        "text": "Di samping port USB Tipe-B, terdapat chip ATmega enam belas U-dua sebagai jembatan komunikasi serial kecepatan tinggi langsung ke komputer Anda.",
        "sub": "Port USB Type-B stainless steel & chip ATmega16U2 jembatan komunikasi serial ke PC."
    },
    {
        "id": "v4",
        "text": "Di sektor daya: soket barrel jack menerima input tujuh hingga dua belas volt, distabilkan regulator linear lima volt dan dilindungi sekring lima ratus miliampere.",
        "sub": "DC Barrel Jack 7–12V, regulator ganda 5V & 3.3V, serta PTC Polyfuse 500 mA."
    },
    {
        "id": "v5",
        "text": "Empat belas pin digital dan enam input analog terpasang kokoh pada papan berdimensi enam puluh delapan koma enam kali lima puluh tiga koma empat milimeter.",
        "sub": "14 digital I/O & 6 analog input pada PCB FR-4: 68.6 × 53.4 × 1.6 mm."
    },
    {
        "id": "v6",
        "text": "Cek skematik resmi Arduino Uno di arduino dot cc. Sebentar, paham kan sekarang?",
        "sub": "Cek skematik resmi Arduino Uno di arduino.cc. Sebentar, paham kan sekarang?"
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

print("=== Regenerating Indonesian Voice Lines (Zero-Collision Script) ===")
# Target start times synchronized to visual scenes in 3D:
# Scene 1 (Overview): 1.0s
# Scene 2 (ATmega328P lift): 12.0s
# Scene 3 (USB & 16U2): 23.5s
# Scene 4 (Power Section): 35.5s
# Scene 5 (Dimensioning): 48.5s
# Scene 6 (Signoff): 61.0s
SCENE_STARTS = [1.0, 12.0, 23.5, 35.5, 48.5, 61.0]

cues = []
last_end_time = 0.0

for idx, item in enumerate(VO_LINES):
    vid = item["id"]
    wav_24k = os.path.join(VOICE_DIR, f"{vid}_24k.wav")
    wav_48k = os.path.join(VOICE_DIR, f"{vid}.wav")
    
    # Always regenerate with new concise text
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
    
    # STRICT NON-OVERLAPPING PLACEMENT:
    # Ensure start is AT LEAST 1.5s after previous line finishes
    target_start = SCENE_STARTS[idx]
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

# Check and display gaps between every line
print("\n--- Audio Cue Schedule Verification ---")
for i in range(len(cues)):
    c = cues[i]
    if i < len(cues) - 1:
        next_c = cues[i+1]
        gap = next_c["start"] - c["end"]
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) --> GAP: {gap:.2f}s to next line [{next_c['id']}]")
    else:
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) --> Outro to 69.0s: {69.0 - c['end']:.2f}s")

# Write cues.json
cues_file = os.path.join(DIR, "cues.json")
with open(cues_file, "w", encoding="utf-8") as f:
    json.dump(cues, f, indent=2, ensure_ascii=False)
print(f"\nSaved {cues_file}")

# Write lines.json
lines_file = os.path.join(DIR, "lines.json")
with open(lines_file, "w", encoding="utf-8") as f:
    json.dump(VO_LINES, f, indent=2, ensure_ascii=False)

# Write subtitles_id.srt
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
