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

DIR = r"c:\Generate Video\projects\zed-editor-swiss"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "HEGEMONI VS CODE",
        "text": "Selama satu dekade, VS Code mendominasi desktop developer. Tapi di baliknya, kita menjalankan browser web utuh yang boros RAM hanya untuk mengetik teks. Kenalkan: Zed.",
        "sub": "Selama satu dekade, VS Code mendominasi desktop developer. Tapi di baliknya, kita menjalankan browser web utuh yang boros RAM hanya untuk mengetik teks. Kenalkan: Zed."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Hancurkan lapisan web. Tidak ada Electron, Chromium, atau DOM tree. Pisau guillotine memangkas sampah memori hingga nol.",
        "sub": "Aturan satu. Hancurkan lapisan web: tanpa Electron, Chromium, atau DOM tree. Pisau guillotine memangkas memori hingga nol."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Rekayasa murni dari Rust. Diciptakan oleh pembuat Atom, Zed memanfaatkan seluruh thread CPU secara paralel tanpa jeda garbage collector.",
        "sub": "Aturan dua. Rekayasa murni Rust: Zed memanfaatkan seluruh thread CPU paralel tanpa jeda garbage collector."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. GPUI, rendering langsung ke chip GPU. Bebas dari CSS, ketukan tombol sampai ke piksel layar hanya dalam empat milidetik pada seratus dua puluh FPS.",
        "sub": "Aturan tiga. GPUI: rendering langsung ke GPU. Bebas CSS, ketukan tombol ke piksel hanya 4 milidetik pada 120 FPS."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Kolaborasi multiplayer instan via CRDT. Bukan ekstensi tambahan, melainkan arsitektur sinkronisasi bawaan.",
        "sub": "Aturan empat. Kolaborasi multiplayer instan via CRDT: arsitektur sinkronisasi bawaan tanpa ekstensi tambahan."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Dominasi lama telah berakhir. Zed adalah masa depan editor kode modern.",
        "sub": "Dominasi lama telah berakhir. Zed adalah masa depan editor kode modern."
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
                                with open(out_wav_24k, "wb") as f:
                                    f.write(audio_bytes)
                                print(f"Success with {model}: wrote {len(audio_bytes)} bytes to {out_wav_24k}")
                                return True
                else:
                    print(f"HTTP {res.status_code} from {model}: {res.text[:150]}")
            except Exception as e:
                print(f"Error calling {model}: {e}")
            time.sleep(1.0)
        time.sleep(2.0)
    return False

def main():
    print("Generating Gemini TTS audio with Kore persona...")
    for item in VO_LINES:
        raw_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        print(f"\nProcessing {item['id']}: {item['text'][:40]}...")
        ok = generate_voice_with_retry(item["text"], raw_path)
        if not ok:
            raise RuntimeError(f"Failed to generate voice for {item['id']}")
    print("\nAll raw voice files generated successfully!")

if __name__ == "__main__":
    main()
