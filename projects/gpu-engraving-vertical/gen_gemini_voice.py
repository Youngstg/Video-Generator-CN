import os, sys, json, base64, io, wave, subprocess
import requests

API_KEY = os.environ.get('GEMINI_API_KEY') or os.environ.get('GOOGLE_API_KEY')
if not API_KEY:
    sys.exit("Error: GEMINI_API_KEY or GOOGLE_API_KEY is not set.")

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
VOICE_DIR = os.path.join(OUT_DIR, 'voices')
os.makedirs(VOICE_DIR, exist_ok=True)

# Engaging, storytelling script designed for short-form video
# Natural, curious, conversational Indonesian without stiff textbook labels
LINES = [
    {
        "id": "line1",
        "text": "Pernah bayangin isi jeroan GPU? Ini cetak biru mikroskopis dari prosesor grafis, mesin yang menghidupkan dunia visual kita."
    },
    {
        "id": "line2",
        "text": "Kuncinya ada di ribuan inti komputasi paralel. Mereka bekerja serentak, memecah kalkulasi rumit jadi jutaan keping instan."
    },
    {
        "id": "line3",
        "text": "Di sampingnya, ada mesin matriks tensor—jantung dari kecerdasan buatan yang melipatgandakan data dalam satu hembusan."
    },
    {
        "id": "line4",
        "text": "Tersambung pita memori super cepat dan jalur tembaga renik, pelat silikon ini mengalirkan jutaan piksel langsung ke mata kamu."
    }
]

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key={API_KEY}"

durations = {}

for item in LINES:
    line_id = item["id"]
    text = item["text"]
    print(f"Generating Gemini TTS for {line_id}: {text[:50]}...")
    
    payload = {
        "contents": [{"parts": [{"text": text}]}],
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
    
    r = requests.post(url, json=payload, timeout=30)
    if r.status_code != 200:
        sys.exit(f"Failed to generate {line_id}: {r.status_code} {r.text}")
    
    res = r.json()
    part = res["candidates"][0]["content"]["parts"][0]
    raw_b64 = part["inlineData"]["data"]
    raw_bytes = base64.b64decode(raw_b64)
    
    temp_wav = os.path.join(VOICE_DIR, f"{line_id}_raw.wav")
    final_wav = os.path.join(VOICE_DIR, f"{line_id}.wav")
    
    if raw_bytes[:4] == b'RIFF':
        with open(temp_wav, "wb") as f:
            f.write(raw_bytes)
    else:
        with wave.open(temp_wav, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(raw_bytes)
            
    # Resample to 48kHz mono 16-bit PCM using ffmpeg for Lemo-Opuscar audio engine
    subprocess.run([
        'ffmpeg', '-y', '-v', 'error',
        '-i', temp_wav,
        '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le',
        final_wav
    ], check=True)
    os.remove(temp_wav)
    
    # Get exact duration via ffprobe
    probe = subprocess.run([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'json', final_wav
    ], check=True, capture_output=True, text=True)
    dur = float(json.loads(probe.stdout)['format']['duration'])
    durations[line_id] = round(dur, 3)
    print(f"-> Saved {final_wav}: {dur:.3f}s")

with open(os.path.join(VOICE_DIR, 'dur.json'), 'w', encoding='utf-8') as f:
    json.dump(durations, f, indent=2)

print("Voice generation complete:", durations)
