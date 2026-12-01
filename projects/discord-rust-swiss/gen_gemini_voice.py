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

DIR = r"c:\Generate Video\projects\discord-rust-swiss"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "DILEMA ELECTRON",
        "text": "Selama hampir satu dekade, Discord menemani jutaan gamer dan developer. Namun di baliknya, kita menjalankan browser web lengkap yang rakus memori dan memicu stutter di tengah game.",
        "sub": "Selama satu dekade Discord menemani jutaan pengguna, tapi di baliknya kita menjalankan browser web lengkap yang rakus memori."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Belajar dari kesuksesan backend. Pada tahun 2020, Discord membuktikan migrasi dari Go ke Rust memangkas lonjakan latensi dua detik menjadi garis datar instan.",
        "sub": "Aturan satu. Belajar dari backend: tahun 2020 Discord membuktikan migrasi Go ke Rust memangkas latensi 2 detik jadi garis datar."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Hancurkan lapisan web di desktop. Tidak ada lagi bundle Chromium dua ratus megabyte. Pisau guillotine memangkas sampah memori hingga nol.",
        "sub": "Aturan dua. Hancurkan lapisan web: tanpa bundle Chromium 200 MB, pisau guillotine memangkas sampah memori hingga nol."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. Mesin audio dan data berkecepatan bare-metal. Pemrosesan suara WebRTC, peredam bising Krisp, dan gateway chat kini berjalan murni di memori Rust tanpa jeda alokasi heap.",
        "sub": "Aturan tiga. Mesin audio WebRTC, peredam bising Krisp, dan gateway chat kini berjalan murni di memori Rust tanpa jeda alokasi heap."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Efisiensi perangkat keras ekstrem. Penggunaan memori turun drastis dari satu gigabyte menjadi delapan puluh lima megabyte, dengan nol lonjakan garbage collector.",
        "sub": "Aturan empat. Efisiensi ekstrem: RAM turun dari 1 GB menjadi 85 MB, dengan nol lonjakan garbage collector."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Era aplikasi web lambat di desktop telah usai. Discord bertenaga Rust adalah revolusi performa nyata.",
        "sub": "Era aplikasi web lambat telah usai. Discord bertenaga Rust adalah revolusi performa nyata."
    }
]

MODELS = [
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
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
        for model in MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}"
            try:
                print(f"Trying {model} (attempt {attempt+1})...")
                res = requests.post(url, headers=headers, json=payload, timeout=40)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        for part in parts:
                            inline_data = part.get("inlineData", {})
                            if inline_data.get("mimeType", "").startswith("audio/"):
                                audio_bytes = base64.b64decode(inline_data["data"])
                                if audio_bytes[:4] == b"RIFF":
                                    with open(out_wav_24k, "wb") as f:
                                        f.write(audio_bytes)
                                else:
                                    with wave.open(out_wav_24k, "wb") as wf:
                                        wf.setnchannels(1)
                                        wf.setsampwidth(2)
                                        wf.setframerate(24000)
                                        wf.writeframes(audio_bytes)
                                print(f"Success with {model}: wrote {len(audio_bytes)} bytes to {out_wav_24k}")
                                return True
                else:
                    print(f"HTTP {res.status_code} from {model}: {res.text[:120]}")
            except Exception as e:
                print(f"Error calling {model}: {e}")
            time.sleep(1.0)
        time.sleep(2.0)
    return False

def main():
    print("Generating Gemini TTS audio for Discord Rust with Kore persona...")
    for item in VO_LINES:
        wav_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        print(f"\nProcessing {item['id']}: {item['text'][:40]}...")
        ok = generate_voice_with_retry(item["text"], wav_path)
        if not ok:
            raise RuntimeError(f"Failed to generate voice for {item['id']}")
    print("\nAll raw voice files generated successfully!")

if __name__ == "__main__":
    main()
