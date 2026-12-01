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
        "text": "Pernah bertanya-tanya, apa yang sebenarnya ada di balik lempeng logam CPU kamu? Ini adalah cetak biru mikroskopis dari prosesor, otak komputasi modern."
    },
    {
        "id": "line2",
        "text": "Di sinilah komando dijalankan: inti eksekusi berkecepatan tinggi. Jutaan transistor memproses instruksi logika dan hitungan matematika dalam hitungan nanodetik."
    },
    {
        "id": "line3",
        "text": "Tepat di sampingnya, terbentang matriks memori cache berkecepatan kilat—menjaga data paling penting selalu siap saji tanpa perlu menunggu antrean RAM."
    },
    {
        "id": "line4",
        "text": "Dihubungkan oleh miliaran jalur tembaga renik dan kontroler memori terpadu, kepingan silikon kecil ini mengendalikan setiap denyut dunia digital kita."
    }
]

MODELS = [
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-3.8-flash-tts"
]

durations = {}

for item in LINES:
    line_id = item["id"]
    text = item["text"]
    final_wav = os.path.join(VOICE_DIR, f"{line_id}.wav")
    
    # Check if already generated
    if os.path.exists(final_wav) and os.path.getsize(final_wav) > 1000:
        probe = subprocess.run([
            'ffprobe', '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'json', final_wav
        ], check=True, capture_output=True, text=True)
        dur = float(json.loads(probe.stdout)['format']['duration'])
        durations[line_id] = round(dur, 3)
        print(f"-> Existing {final_wav}: {dur:.3f}s")
        continue

    print(f"Generating Gemini TTS for {line_id}: {text[:50]}...")
    success = False
    
    for model in MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}"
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
        if r.status_code == 200:
            res = r.json()
            part = res["candidates"][0]["content"]["parts"][0]
            raw_b64 = part["inlineData"]["data"]
            raw_bytes = base64.b64decode(raw_b64)
            
            temp_wav = os.path.join(VOICE_DIR, f"{line_id}_raw.wav")
            if raw_bytes[:4] == b'RIFF':
                with open(temp_wav, "wb") as f:
                    f.write(raw_bytes)
            else:
                with wave.open(temp_wav, "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(24000)
                    wf.writeframes(raw_bytes)
            
            subprocess.run([
                'ffmpeg', '-y', '-v', 'error',
                '-i', temp_wav,
                '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le',
                final_wav
            ], check=True)
            if os.path.exists(temp_wav):
                os.remove(temp_wav)
            
            probe = subprocess.run([
                'ffprobe', '-v', 'error',
                '-show_entries', 'format=duration',
                '-of', 'json', final_wav
            ], check=True, capture_output=True, text=True)
            dur = float(json.loads(probe.stdout)['format']['duration'])
            durations[line_id] = round(dur, 3)
            print(f"-> Saved {final_wav} using {model}: {dur:.3f}s")
            success = True
            break
        else:
            print(f"  Model {model} returned {r.status_code}, trying next...")
            
    if not success:
        sys.exit(f"Failed to generate {line_id} across all available models.")

with open(os.path.join(VOICE_DIR, 'dur.json'), 'w', encoding='utf-8') as f:
    json.dump(durations, f, indent=2)

print("Voice generation complete:", durations)
