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

VOICE_DIR = r"c:\Generate Video\projects\repo-anyps5\voices"
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "PlayStation 5 di PC tanpa emulator? Kenapa banyak yang mengira mustahil?",
        "sub": "PlayStation 5 di PC tanpa emulator? Kenapa banyak yang mengira mustahil?"
    },
    {
        "id": "v2",
        "text": "Karena emulator biasa terjebak menerjemahkan ribuan syscall rumit dan instruksi asing yang bikin berat.",
        "sub": "Emulator biasa terjebak menerjemahkan ribuan syscall dan instruksi asing yang berat."
    },
    {
        "id": "v3",
        "text": "Tapi AnyPS5 beda. Ini bukan emulator, melainkan Ahead-of-Time Relinker yang memotong semua hambatan itu.",
        "sub": "Tapi AnyPS5 beda. Ini Ahead-of-Time Relinker yang memotong semua hambatan itu."
    },
    {
        "id": "v4",
        "text": "NID sistem di-patch, shader RDNA 2 diubah ke SPIR-V Vulkan, langsung menyatu ke PC.",
        "sub": "NID sistem di-patch, shader RDNA 2 diubah ke SPIR-V Vulkan, langsung menyatu ke PC."
    },
    {
        "id": "v5",
        "text": "Hasilnya: nol persen overhead. Game berjalan murni sebagai native executable!",
        "sub": "Hasilnya: nol persen overhead. Game berjalan murni sebagai native executable!"
    },
    {
        "id": "v6",
        "text": "Cek AnyPS5 di GitHub. Sebentar, paham kan sekarang?",
        "sub": "Cek AnyPS5 di GitHub. Sebentar, paham kan sekarang?"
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
                print(f"  {mod} exception: {e}, trying next...", flush=True)
        print("  Waiting 15s before next attempt cycle...", flush=True)
        time.sleep(15)
            
    raise RuntimeError(f"Exceeded all attempts for text: {text}")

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
        print(f"  Saved {item['id']}.wav, pausing 10s...", flush=True)
        time.sleep(10)
    
    with wave.open(wav_path, "rb") as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
        durations[item["id"]] = dur
        print(f"-> {item['id']}.wav duration: {dur:.3f}s", flush=True)

with open(os.path.join(VOICE_DIR, "durations.json"), "w", encoding="utf-8") as f:
    json.dump(durations, f, indent=2)

print("\nAll lines generated successfully!", flush=True)
