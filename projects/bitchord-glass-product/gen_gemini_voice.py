import os
import json
import base64
import time
import requests
import wave

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is missing!")

DIR = r"c:\Generate Video\projects\bitchord-glass-product"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "PENGENALAN",
        "text": "Bagaimana jika katalog tak terbatas YouTube Music bertemu dengan keanggunan desain Apple Music? Kenalkan BitChord, pemutar musik open-source generasi baru.",
        "sub": "Katalog tak terbatas YouTube Music berpadu dengan keanggunan desain Apple Music: Kenalkan BitChord."
    },
    {
        "id": "v2",
        "lead": "ESTETIKA KACA",
        "text": "Dibalut antarmuka kaca buram cair yang memukau. Warna gradien mengalir dinamis mengikuti cover album, ditemani lirik animasi yang bernapas sinkron kata demi kata.",
        "sub": "Antarmuka kaca buram cair dengan gradien dinamis dan lirik animasi sinkron kata-per-kata."
    },
    {
        "id": "v3",
        "lead": "ARSITEKTUR AUDIO",
        "text": "Bagi para penikmat audio, sasis kaca terbuka menampilkan mesin suara murni. Dukungan USB DAC bit-perfect dan integrasi streaming Hi-Res Lossless tanpa kompresi.",
        "sub": "Mesin suara murni: Dukungan USB DAC bit-perfect dan integrasi streaming Hi-Res Lossless tanpa kompresi."
    },
    {
        "id": "v4",
        "lead": "FITUR PINTAR",
        "text": "Transisi cerdas Automix mencocokkan tempo antar-lagu secara otomatis, sementara tombol Best Part langsung membawa Anda ke momen musik paling berkesan.",
        "sub": "Transisi cerdas Automix mencocokkan tempo lagu, dan tombol Best Part melompat ke momen terbaik."
    },
    {
        "id": "v5",
        "lead": "KEBEBASAN MUSIK",
        "text": "Tanpa iklan, tanpa biaya langganan, dan sepenuhnya open-source. BitChord adalah standar baru menikmati musik di genggaman Anda.",
        "sub": "Tanpa iklan, tanpa biaya langganan, 100% open-source: BitChord adalah standar baru musik modern."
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
    print("Generating Gemini TTS audio for BitChord Glass Product with Kore persona...")
    for item in VO_LINES:
        wav_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        print(f"\nProcessing {item['id']}: {item['text'][:40]}...")
        ok = generate_voice_with_retry(item["text"], wav_path)
        if not ok:
            raise RuntimeError(f"Failed to generate voice for {item['id']}")
    print("\nAll raw voice files generated successfully!")

if __name__ == "__main__":
    main()
