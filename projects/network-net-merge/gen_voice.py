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

VOICE_DIR = r"c:\Generate Video\projects\network-net-merge\voices"
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung gimana caranya biar semuanya jalan barengan?",
        "sub": "Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung cara pakainya barengan?"
    },
    {
        "id": "v2",
        "text": "Biasanya sistem operasi cuma memakai satu koneksi saja. Jalur lainnya cuma menganggur karena aturan default routing.",
        "sub": "Biasanya OS cuma pakai satu koneksi. Jalur lain menganggur karena aturan routing."
    },
    {
        "id": "v3",
        "text": "Kenalkan: net-merge, tool open-source karya rohit267 di GitHub yang menggabungkan semua koneksi internet kamu secara lokal.",
        "sub": "Kenalkan: net-merge dari rohit267 di GitHub. Menggabungkan semua koneksi secara lokal."
    },
    {
        "id": "v4",
        "text": "Tanpa perlu sewa server atau VPN, net-merge membuat virtual adapter yang membagi beban koneksi ke Wi-Fi, LAN, dan hotspot sekaligus.",
        "sub": "Tanpa sewa server atau VPN, net-merge membuat virtual adapter pembagi beban koneksi."
    },
    {
        "id": "v5",
        "text": "Hasilnya: download multi-connection seperti Steam, IDM, atau torrent langsung ngebut dengan kecepatan akumulasi penuh!",
        "sub": "Hasilnya: download Steam, IDM, atau torrent langsung ngebut akumulasi penuh!"
    },
    {
        "id": "v6",
        "text": "Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?",
        "sub": "Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?"
    }
]

MODELS = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-pro-preview-tts"]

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
    
    for mod in MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{mod}:generateContent?key={API_KEY}"
        print(f"  Trying model {mod}...", flush=True)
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
            else:
                print(f"  {mod} returned status {resp.status_code}, trying next model...", flush=True)
        except Exception as e:
            print(f"  {mod} exception: {e}, trying next model...", flush=True)
            
    raise RuntimeError(f"Exceeded all models for text: {text}")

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
        print(f"  Saved {item['id']}.wav, pausing 20s for rate limit...", flush=True)
        time.sleep(20)
    
    with wave.open(wav_path, "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
        durations[item["id"]] = dur
        print(f"-> {item['id']}.wav duration: {dur:.3f}s", flush=True)

with open(os.path.join(VOICE_DIR, "durations.json"), "w", encoding="utf-8") as f:
    json.dump(durations, f, indent=2)

print("\nAll lines generated successfully!", flush=True)
