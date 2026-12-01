import os
import json
import base64
import time
import requests
import wave

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is missing!")

DIR = r"c:\Generate Video\projects\vision-pro-glass-product"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "OPTIK TIGA DIMENSI",
        "text": "Satu lempeng kaca tiga dimensi terpoles presisi, membungkus fusi dunia digital dan fisik. Kenalkan Apple Vision Pro, komputer spasial revolusioner.",
        "sub": "Satu lempeng kaca tiga dimensi terpoles presisi membungkus fusi dunia digital dan fisik: Apple Vision Pro."
    },
    {
        "id": "v2",
        "lead": "RESOLUSI MIKRO-OLED",
        "text": "Melalui optik pancake tiga elemen, dua layar mikro-OLED memuat dua puluh tiga juta piksel. Memadatkan ketajaman lebih dari empat K ke setiap mata Anda.",
        "sub": "Optik pancake katadioptrik dan dua layar mikro-OLED: 23 juta piksel memadatkan ketajaman 4K per mata."
    },
    {
        "id": "v3",
        "lead": "ARSITEKTUR CIP GANDA",
        "text": "Didukung arsitektur cip ganda M dua dan R satu khusus. Mengolah data dua belas kamera dan lima sensor dalam dua belas milidetik secepat kedipan mata.",
        "sub": "Arsitektur cip ganda M2 dan R1: Mengolah 12 kamera dan sensor dalam 12 milidetik secepat kedipan mata."
    },
    {
        "id": "v4",
        "lead": "AUDIO RAY TRACING",
        "text": "Pemetaan akustik ruang dan audio ray tracing menghadirkan suara spasial yang membaur alami, seolah bersumber langsung dari lingkungan fisik Anda.",
        "sub": "Pemetaan akustik ruang dan audio ray tracing menghadirkan suara spasial yang menyatu dengan lingkungan."
    },
    {
        "id": "v5",
        "lead": "ERA KOMPUTASI SPASIAL",
        "text": "Bukan sekadar penampil layar, melainkan kanvas komputasi spasial tanpa batas. Mengubah cara kita berinteraksi dengan dunia selamanya.",
        "sub": "Bukan sekadar layar, melainkan kanvas komputasi spasial murni: Mengubah interaksi digital selamanya."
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
                    print(f"Model {model} returned {res.status_code}: {res.text[:120]}")
            except Exception as e:
                print(f"Error requesting {model}: {e}")
            time.sleep(1.0)
    return False

def main():
    with open(os.path.join(DIR, "lines.json"), "w", encoding="utf-8") as f:
        json.dump(VO_LINES, f, indent=2, ensure_ascii=False)

    for item in VO_LINES:
        vid = item["id"]
        out_raw = os.path.join(VOICE_DIR, f"{vid}_raw.wav")
        print(f"\n--- Generating voice for {vid}: {item['text'][:40]}... ---")
        ok = generate_voice_with_retry(item["text"], out_raw)
        if not ok:
            print(f"Failed to generate audio for {vid}!")
            return

    print("\nAll voice segments generated successfully!")

if __name__ == "__main__":
    main()
