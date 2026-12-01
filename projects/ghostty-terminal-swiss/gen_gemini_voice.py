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

DIR = r"c:\Generate Video\projects\ghostty-terminal-swiss"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "FENOMENA GHOSTTY",
        "text": "Setelah membangun HashiCorp, Mitchell Hashimoto kembali ke baris kode untuk menciptakan mahakarya baru. Kenalkan: Ghostty, terminal emulator yang sedang mengguncang komunitas developer dunia.",
        "sub": "Setelah membangun HashiCorp, Mitchell Hashimoto kembali menciptakan mahakarya baru: Ghostty, terminal emulator kelas dunia."
    },
    {
        "id": "v2",
        "lead": "ATURAN 01 / 04",
        "text": "Aturan satu. Dibangun murni dengan bahasa Zig. Tanpa alur tersembunyi, tanpa garbage collector, dan seluruh alokasi memori dikendalikan secara eksplisit lewat arena allocator.",
        "sub": "Aturan satu. Dibangun murni bahasa Zig: tanpa alur tersembunyi, tanpa garbage collector, memori dikendalikan eksplisit lewat arena allocator."
    },
    {
        "id": "v3",
        "lead": "ATURAN 02 / 04",
        "text": "Aturan dua. Interoperabilitas C tanpa jembatan FFI. Compiler Zig mengimpor pustaka HarfBuzz dan FreeType secara langsung ke dalam biner dengan overhead nol nanodetik.",
        "sub": "Aturan dua. Interoperabilitas C tanpa FFI: Zig mengimpor pustaka HarfBuzz dan FreeType langsung dengan overhead nol nanodetik."
    },
    {
        "id": "v4",
        "lead": "ATURAN 03 / 04",
        "text": "Aturan tiga. Tipografi tanpa cacat. Ghostty merender garis kotak tabel sebagai geometri vektor langsung, bukan font glyph, serta membentuk ligatur kode kompleks lewat mesin HarfBuzz.",
        "sub": "Aturan tiga. Tipografi tanpa cacat: garis tabel dirender sebagai geometri vektor langsung, serta ligatur kode kompleks via HarfBuzz."
    },
    {
        "id": "v5",
        "lead": "ATURAN 04 / 04",
        "text": "Aturan empat. Akselerasi grafis natif Metal dan OpenGL. Menghasilkan respons ketukan dua milidetik dan pergerakan layar mulus seratus dua puluh frame per detik.",
        "sub": "Aturan empat. Akselerasi grafis Metal & OpenGL: respons ketukan 2 milidetik dan pergerakan mulus 120 FPS."
    },
    {
        "id": "v6",
        "lead": "KESIMPULAN",
        "text": "Terminal bukan lagi sekadar layar hitam kuno. Ghostty adalah standar baru komputasi modern.",
        "sub": "Terminal bukan lagi sekadar layar hitam kuno. Ghostty adalah standar baru komputasi modern."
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
    print("Generating Gemini TTS audio for Ghostty with Kore persona...")
    for item in VO_LINES:
        wav_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        print(f"\nProcessing {item['id']}: {item['text'][:40]}...")
        ok = generate_voice_with_retry(item["text"], wav_path)
        if not ok:
            raise RuntimeError(f"Failed to generate voice for {item['id']}")
    print("\nAll raw voice files generated successfully!")

if __name__ == "__main__":
    main()
