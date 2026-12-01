import os
import base64
import time
import requests
import wave

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is missing!")

DIR = r"c:\Generate Video\projects\hermes-agent-swiss"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "lead": "00 // HERMES AGENT",
        "text": "Kebanyakan asisten AI hanya hidup di satu tab browser dan langsung lupa segalanya begitu sesi berakhir. Kenalkan Hermes Agent dari Nous Research, agen AI open-source yang benar-benar tumbuh bersama Anda.",
        "sub": "Kebanyakan AI lupa segalanya saat sesi ditutup. Hermes Agent dari Nous Research adalah agen open-source yang tumbuh bersama Anda."
    },
    {
        "id": "v2",
        "lead": "01 / 04",
        "text": "Satu. Siklus belajar mandiri. Saat menuntaskan tugas rumit, Hermes otomatis menyusun skill baru dalam format standar dan menyempurnakannya agar tidak perlu mengulang dari nol.",
        "sub": "1. Siklus belajar mandiri: tugas rumit otomatis dirangkum menjadi skill modular yang terus disempurnakan."
    },
    {
        "id": "v3",
        "lead": "02 / 04",
        "text": "Dua. Memori transparan tanpa kotak hitam. Catatan tersimpan sebagai berkas markdown rapi yang bisa Anda baca dan edit, dipadukan pencarian instan SQLite FTS5.",
        "sub": "2. Memori transparan: tersimpan dalam berkas markdown yang mudah diedit dengan pencarian instan SQLite FTS5."
    },
    {
        "id": "v4",
        "lead": "03 / 04",
        "text": "Tiga. Satu gateway lintas platform. Dari terminal CLI hingga Telegram, Discord, Slack, dan WhatsApp, semua terhubung dalam satu memori percakapan yang utuh.",
        "sub": "3. Satu gateway untuk Terminal CLI, Telegram, Discord, Slack, dan WhatsApp dalam satu memori yang utuh."
    },
    {
        "id": "v5",
        "lead": "04 / 04",
        "text": "Empat. Bebas pilih model dan berjalan otonom. Sambungkan ke Claude, OpenRouter, atau model lokal di server sendiri lengkap dengan jadwal cron dua puluh empat jam.",
        "sub": "4. Bebas model (cloud maupun lokal llama.cpp) lengkap dengan otomasi cron, terminal, dan browser 24 jam."
    },
    {
        "id": "v6",
        "lead": "HERMES AGENT",
        "text": "Bukan sekadar chatbot sesaat. Hermes adalah rekan rekayasa pribadi yang terus berevolusi di infrastruktur Anda.",
        "sub": "Bukan sekadar chatbot sesaat. Hermes adalah agen pribadi yang terus berevolusi di infrastruktur Anda."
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
    print("Generating Gemini TTS audio for Hermes Agent with Kore persona...")
    for item in VO_LINES:
        wav_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        if os.path.exists(wav_path) and os.path.getsize(wav_path) > 10000:
            print(f"Skipping {item['id']} (already exists)")
            continue
        print(f"\nProcessing {item['id']}: {item['text'][:45]}...")
        ok = generate_voice_with_retry(item["text"], wav_path)
        if not ok:
            raise RuntimeError(f"Failed to generate voice for {item['id']}")
    print("\nAll raw voice files generated successfully!")

if __name__ == "__main__":
    main()
