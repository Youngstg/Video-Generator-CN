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

DIR = r"c:\Generate Video\projects\artcraft-swiss"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Bayangkan software sekelas Photoshop dan Figma, tapi tanpa langganan, ukuran di bawah seratus megabyte, dan dibuat murni pakai Rust. Kenalkan: ArtCraft.",
        "sub": "Bayangkan software sekelas Photoshop & Figma, tanpa langganan, di bawah 100 MB, murni Rust. Kenalkan: ArtCraft."
    },
    {
        "id": "v2",
        "text": "Pertama, buang web wrapper. Tidak ada Chromium atau Electron yang membebani memori.",
        "sub": "Pertama, buang web wrapper. Tidak ada Chromium atau Electron yang membebani memori."
    },
    {
        "id": "v3",
        "text": "Kedua, rekonstruksi seluruh suite. FigCraft, PhotoCraft, FilmCraft, hingga GridCraft dalam satu fondasi.",
        "sub": "Kedua, rekonstruksi seluruh suite: FigCraft, PhotoCraft, FilmCraft, hingga GridCraft."
    },
    {
        "id": "v4",
        "text": "Ketiga, integrasi penuh kecerdasan buatan. Setiap aplikasi digerakkan langsung oleh AI agent lewat protokol MCP.",
        "sub": "Ketiga, integrasi kecerdasan buatan. Setiap aplikasi digerakkan langsung oleh AI agent via MCP."
    },
    {
        "id": "v5",
        "text": "Hasilnya: nol rupiah, nol pelacakan cloud, dan performa natif instan.",
        "sub": "Hasilnya: nol rupiah, nol pelacakan cloud, dan performa natif instan."
    },
    {
        "id": "v6",
        "text": "Cek ArtCraft di GitHub. Sebentar, paham kan sekarang?",
        "sub": "Cek ArtCraft di GitHub. Sebentar, paham kan sekarang?"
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
                print(f"  Exception with {mod}: {e}", flush=True)
        time.sleep(5)
    raise RuntimeError(f"Failed to generate TTS for: {text}")

def main():
    print("=== Generating ArtCraft Swiss TTS Lines with Hook & Opening ===", flush=True)
    durations = {}
    
    for item in VO_LINES:
        vid = item["id"]
        wav24 = os.path.join(VOICE_DIR, f"{vid}_24k.wav")
        wav48 = os.path.join(VOICE_DIR, f"{vid}.wav")
        
        # Always re-generate for the new hook script
        if os.path.exists(wav48):
            os.remove(wav48)
            
        print(f"Generating {vid}: {item['text']}", flush=True)
        generate_voice_with_retry(item["text"], wav24)
        
        # Resample to 48kHz stereo
        cmd = f'ffmpeg -y -i "{wav24}" -ar 48000 -ac 2 "{wav48}"'
        subprocess.run(cmd, shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(wav24):
            os.remove(wav24)
        time.sleep(1.0)
            
        # Get duration
        cmd_dur = f'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "{wav48}"'
        res = subprocess.check_output(cmd_dur, shell=True).decode().strip()
        durations[vid] = float(res)
        print(f"  -> {vid}.wav duration: {durations[vid]:.2f}s", flush=True)
        
    with open(os.path.join(VOICE_DIR, "dur.json"), "w") as f:
        json.dump(durations, f, indent=2)
    print("Done! All voices generated and dur.json written.", flush=True)

if __name__ == "__main__":
    main()
