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

DIR = r"c:\Generate Video\projects\esp32-teardown"
VOICE_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICE_DIR, exist_ok=True)

VO_LINES = [
    {
        "id": "v1",
        "text": "Microcontroller tiga dolar yang menggerakkan jutaan perangkat IoT di seluruh dunia. Kenapa ESP32 begitu sakti? Mari kita bongkar lapis demi lapis.",
        "sub": "Microcontroller $3 yang menggerakkan jutaan IoT di dunia. Kenapa ESP32 begitu sakti? Mari kita bongkar."
    },
    {
        "id": "v2",
        "text": "Lapisan pertama: pelindung logam nikel setebal nol koma dua milimeter, mengisolasi interferensi elektromagnetik pada frekuensi dua koma empat gigahertz.",
        "sub": "Lapisan 1: RF Shield Can nikel 0.2 mm, isolasi interferensi EMI frekuensi 2.4 GHz."
    },
    {
        "id": "v3",
        "text": "Di dalamnya bersemayam chip silikon ESP32-D0WD dengan prosesor dual-core Xtensa LX6 dua ratus empat puluh megahertz, didampingi chip memori flash empat megabyte.",
        "sub": "Di dalam: SoC ESP32-D0WD Dual-Core Xtensa LX6 @ 240 MHz & 4 MB QSPI Flash."
    },
    {
        "id": "v4",
        "text": "Di bagian atas papan sirkuit FR-4, terukir antena PCB meandered inverted-F untuk pancaran sinyal Wi-Fi dan Bluetooth Low Energy.",
        "sub": "Di atas PCB FR-4: Antena PCB MIFA terukir untuk Wi-Fi 802.11 b/g/n & BLE."
    },
    {
        "id": "v5",
        "text": "Tiga puluh delapan pin castellation terhubung presisi, lalu seluruh modul mengunci kembali ke ukuran kompak: dua puluh lima koma lima kali delapan belas milimeter.",
        "sub": "38 castellation pin terhubung, modul mengunci kembali: 25.5 × 18.0 × 3.1 mm."
    },
    {
        "id": "v6",
        "text": "Cek datasheet ESP32 di espressif.com. Sebentar, paham kan sekarang?",
        "sub": "Cek datasheet ESP32 di espressif.com. Sebentar, paham kan sekarang?"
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
    print("=== Generating ESP32 Exploded Teardown TTS Lines ===", flush=True)
    durations = {}
    
    for item in VO_LINES:
        vid = item["id"]
        wav24 = os.path.join(VOICE_DIR, f"{vid}_24k.wav")
        wav48 = os.path.join(VOICE_DIR, f"{vid}.wav")
        
        if not os.path.exists(wav48):
            print(f"Generating {vid}: {item['text']}", flush=True)
            generate_voice_with_retry(item["text"], wav24)
            cmd = f'ffmpeg -y -i "{wav24}" -ar 48000 -ac 2 "{wav48}"'
            subprocess.run(cmd, shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if os.path.exists(wav24):
                os.remove(wav24)
            time.sleep(1.0)
        else:
            print(f"{vid}.wav already exists, skipping.", flush=True)
            
        cmd_dur = f'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "{wav48}"'
        res = subprocess.check_output(cmd_dur, shell=True).decode().strip()
        durations[vid] = float(res)
        print(f"  -> {vid}.wav duration: {durations[vid]:.2f}s", flush=True)
        
    with open(os.path.join(VOICE_DIR, "dur.json"), "w") as f:
        json.dump(durations, f, indent=2)
    print("Done! All voices generated and dur.json written.", flush=True)

if __name__ == "__main__":
    main()
