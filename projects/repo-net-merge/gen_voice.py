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

VOICE_DIR = r"c:\Generate Video\projects\repo-net-merge\voices"
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Pernah terjebak dalam puluhan repo yang saling bertubrukan saat ingin digabungkan?",
        "sub": "Pernah terjebak dalam puluhan repo yang saling bertubrukan saat digabung?"
    },
    {
        "id": "v2",
        "text": "Ribuan commit bertumpuk. Versi dependensi melenceng, dan konflik merge bermunculan di mana-mana.",
        "sub": "Ribuan commit bertumpuk, versi dependensi melenceng, dan konflik di mana-mana."
    },
    {
        "id": "v3",
        "text": "Solusinya: Repository Net-Merge. Alih-alih memutar riwayat berisik, mesin ini menghitung selisih bersih.",
        "sub": "Solusinya: Repository Net-Merge. Menghitung vektor selisih perubahan bersih."
    },
    {
        "id": "v4",
        "text": "Semua commit redundan dipadatkan seketika menjadi satu cabang utama yang bersih.",
        "sub": "Semua commit redundan dipadatkan menjadi satu cabang utama yang bersih."
    },
    {
        "id": "v5",
        "text": "Hasilnya: nol konflik. Empat belas ribu commit diringkas menjadi satu pohon kode atomik.",
        "sub": "Hasilnya: 0 Konflik. 14.800 commit diringkas jadi 1 pohon kode atomik."
    },
    {
        "id": "v6",
        "text": "Satu sumber kebenaran untuk seluruh tim. Sebentar, paham kan sekarang?",
        "sub": "Satu sumber kebenaran untuk seluruh tim. Sebentar, paham kan sekarang?"
    }
]

MODEL = "gemini-3.8-flash-lite-tts"
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}"

def generate_voice_with_retry(text, out_wav_24k, max_retries=5):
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
    
    for attempt in range(max_retries):
        print(f"  Sending API request (attempt {attempt+1})...", flush=True)
        resp = requests.post(URL, headers=headers, json=payload, timeout=60)
        print(f"  Response status: {resp.status_code}", flush=True)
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
            print(f"  Rate limited (429). Waiting 20s...", flush=True)
            time.sleep(20)
        else:
            raise RuntimeError(f"Gemini API error ({resp.status_code}): {resp.text}")
    raise RuntimeError(f"Exceeded max retries for text: {text}")

durations = {}

for item in VO_LINES:
    wav_24k = os.path.join(VOICE_DIR, f"{item['id']}_24k.wav")
    wav_path = os.path.join(VOICE_DIR, f"{item['id']}.wav")
    
    if os.path.exists(wav_path) and os.path.getsize(wav_path) > 1000:
        print(f"Using existing {item['id']}.wav", flush=True)
    else:
        print(f"Generating {item['id']}...", flush=True)
        generate_voice_with_retry(item["text"], wav_24k)
        cmd = [
            "ffmpeg", "-y", "-i", wav_24k,
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            wav_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  Saved {item['id']}.wav, pausing 22s for rate limit...", flush=True)
        time.sleep(22)
    
    with wave.open(wav_path, "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
        durations[item["id"]] = dur
        print(f"-> {item['id']}.wav duration: {dur:.3f}s", flush=True)

with open(os.path.join(VOICE_DIR, "durations.json"), "w", encoding="utf-8") as f:
    json.dump(durations, f, indent=2)

print("\nAll lines generated successfully!", flush=True)
