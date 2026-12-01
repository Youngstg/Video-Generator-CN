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

VOICE_DIR = r"c:\Generate Video\projects\gpu-teardown\voices"
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Pernah lihat apa yang ada di balik kartu grafis raksasa ini? Mari kita bongkar.",
        "sub": "Pernah lihat apa yang ada di balik kartu grafis raksasa ini? Mari kita bongkar."
    },
    {
        "id": "v2",
        "text": "Ada lima lapisan utama: penutup kipas, sirip pendingin, pelat pelindung, papan sirkuit, dan pelat belakang.",
        "sub": "Ada lima lapisan utama: penutup kipas, pendingin, pelat, sirkuit, dan pelat belakang."
    },
    {
        "id": "v3",
        "text": "Panas diserap oleh ruang uap tembaga murni bertekanan hampa, lalu dialirkan lewat pipa kalor ke ratusan sirip aluminium.",
        "sub": "Panas diserap ruang uap tembaga murni, lalu dialirkan ke ratusan sirip aluminium."
    },
    {
        "id": "v4",
        "text": "Inilah jantungnya: chip silikon monster dengan tujuh puluh enam koma tiga miliar transistor di atas enam ratus delapan milimeter persegi.",
        "sub": "Inilah jantungnya: chip silikon monster dengan 76,3 miliar transistor (608 mm²)."
    },
    {
        "id": "v5",
        "text": "Dikelilingi dua puluh empat gigabyte memori GDDR enam X super cepat, dan dua puluh empat fase daya penstabil arus.",
        "sub": "Dikelilingi 24 GB memori GDDR6X super cepat, dan 24 fase daya penstabil arus."
    },
    {
        "id": "v6",
        "text": "Dipadatkan kembali ke dalam bodi tiga slot sepanjang tiga ratus empat milimeter.",
        "sub": "Dipadatkan kembali ke dalam bodi 3-slot sepanjang 304 milimeter."
    },
    {
        "id": "v7",
        "text": "Teknologi luar biasa di tangan kamu. Sebentar, paham kan sekarang?",
        "sub": "Teknologi luar biasa di tangan kamu. Sebentar, paham kan sekarang?"
    }
]

MODEL = "gemini-2.5-flash-preview-tts"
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
        resp = requests.post(URL, headers=headers, json=payload, timeout=60)
        if resp.status_code == 200:
            data = resp.json()
            part = data["candidates"][0]["content"]["parts"][0]
            audio_data = base64.b64decode(part["inlineData"]["data"])
            with wave.open(out_wav_24k, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(audio_data)
            return
        elif resp.status_code == 429:
            print(f"Rate limited (429). Attempt {attempt+1}/{max_retries}. Waiting 45s...")
            time.sleep(45)
        else:
            raise RuntimeError(f"Gemini API error ({resp.status_code}): {resp.text}")
    raise RuntimeError(f"Exceeded max retries for text: {text}")

durations = {}

for item in VO_LINES:
    wav_24k = os.path.join(VOICE_DIR, f"{item['id']}_24k.wav")
    wav_path = os.path.join(VOICE_DIR, f"{item['id']}.wav")
    
    if os.path.exists(wav_path) and os.path.getsize(wav_path) > 1000:
        print(f"Using existing {item['id']}.wav")
    else:
        print(f"Generating {item['id']}...")
        generate_voice_with_retry(item["text"], wav_24k)
        cmd = [
            "ffmpeg", "-y", "-i", wav_24k,
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
            wav_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        # Sleep 22 seconds to respect 3 requests per minute rate limit
        time.sleep(22)
    
    with wave.open(wav_path, "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
        durations[item["id"]] = dur
        print(f"-> {item['id']}.wav duration: {dur:.3f}s")

with open(os.path.join(VOICE_DIR, "durations.json"), "w", encoding="utf-8") as f:
    json.dump(durations, f, indent=2)

print("\nAll lines completed successfully!")
print("Durations:", json.dumps(durations, indent=2))
