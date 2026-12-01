import os
import json
import base64
import time
import requests
import wave
import subprocess

DIR = r"c:\Generate Video\projects\automatic-watch-mechanism"
VOICES_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICES_DIR, exist_ok=True)

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is missing!")

# Punchy, energetic script with natural pauses for Gemini expressive narration
LINES = [
    {
        "id": "v1",
        "text": "Tanpa baterai dan tanpa listrik, bagaimana jam tangan otomatis ini terus berdetak akurat di pergelangan tangan Anda?",
        "target_start": 1.8
    },
    {
        "id": "v2",
        "text": "Sistem pertama: rotor pemberat berayun bebas memanfaatkan gerak tangan untuk menggulung pegas utama, terlindungi dari putus oleh pegas gesek.",
        "target_start": 11.5
    },
    {
        "id": "v3",
        "text": "Sistem kedua: roda gigi involute melipatgandakan putaran lima ribu empat ratus kali lipat langsung menuju jarum detik.",
        "target_start": 23.5
    },
    {
        "id": "v4",
        "text": "Sistem ketiga: roda keseimbangan dan pegas rambut, berdenyut presisi enam detak per detik sebagai jantung pengatur waktu.",
        "target_start": 34.0
    },
    {
        "id": "v5",
        "text": "Detak abadi tanpa baterai. Sebentar, paham kan sekarang?",
        "target_start": 51.5
    }
]

MODELS = [
    "gemini-3.1-flash-tts-preview",
    "gemini-3.8-flash-lite-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-tts"
]

def generate_voice_line(text, out_wav_48k):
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
    
    tmp_wav = out_wav_48k.replace(".wav", "_raw.wav")
    
    for mod in MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{mod}:generateContent?key={API_KEY}"
        print(f"  Calling model {mod}...")
        try:
            resp = requests.post(url, headers=headers, json=payload, timeout=45)
            if resp.status_code == 200:
                data = resp.json()
                part = data["candidates"][0]["content"]["parts"][0]
                audio_data = base64.b64decode(part["inlineData"]["data"])
                
                if audio_data[:4] == b"RIFF":
                    with open(tmp_wav, "wb") as f:
                        f.write(audio_data)
                else:
                    with wave.open(tmp_wav, "wb") as wf:
                        wf.setnchannels(1)
                        wf.setsampwidth(2)
                        wf.setframerate(24000)
                        wf.writeframes(audio_data)
                        
                subprocess.run([
                    "ffmpeg", "-y", "-i", tmp_wav,
                    "-ar", "48000", "-ac", "2",
                    out_wav_48k
                ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
                
                if os.path.exists(tmp_wav):
                    os.remove(tmp_wav)
                return True
            else:
                print(f"  {mod} returned status {resp.status_code}: {resp.text[:150]}")
        except Exception as e:
            print(f"  Error on {mod}: {e}")
            
    raise RuntimeError(f"Failed to generate audio for line: {text[:30]}")

def main():
    print("Synthesizing enthusiastic voice lines with Gemini TTS (voice: Kore)...")
    cues = []
    
    for item in LINES:
        vid = item["id"]
        txt = item["text"]
        wav_path = os.path.join(VOICES_DIR, f"{vid}.wav")
        
        print(f"Synthesizing {vid}: {txt[:40]}...")
        generate_voice_line(txt, wav_path)
        
        with wave.open(wav_path, "r") as wf:
            frames = wf.getnframes()
            rate = wf.getframerate()
            dur = frames / float(rate)
            
        print(f"-> {vid}.wav duration: {dur:.2f}s")
        
        cues.append({
            "id": vid,
            "text": txt,
            "start": item["target_start"],
            "duration": dur,
            "end": item["target_start"] + dur
        })
        time.sleep(1.0)
        
    # Check for collisions and adjust if needed
    for i in range(len(cues) - 1):
        curr_cue = cues[i]
        next_cue = cues[i + 1]
        gap = next_cue["start"] - curr_cue["end"]
        print(f"Gap between {curr_cue['id']} and {next_cue['id']}: {gap:.2f}s")
        if gap < 0.5:
            # Dynamically push next cue start with safe 1.5s gap if needed
            new_start = round(curr_cue["end"] + 1.2, 2)
            print(f"  Adjusting {next_cue['id']} start from {next_cue['start']} to {new_start}")
            next_cue["start"] = new_start
            next_cue["end"] = new_start + next_cue["duration"]
            
    # Verify final gaps
    for i in range(len(cues) - 1):
        curr_cue = cues[i]
        next_cue = cues[i + 1]
        gap = next_cue["start"] - curr_cue["end"]
        print(f"Final gap between {curr_cue['id']} and {next_cue['id']}: {gap:.2f}s")
        if gap < 0.3:
            raise ValueError(f"Collision remaining: {curr_cue['id']} -> {next_cue['id']}")
            
    with open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2, ensure_ascii=False)
        
    # Generate SRT
    def fmt_srt(sec):
        h = int(sec // 3600)
        m = int((sec % 3600) // 60)
        s = int(sec % 60)
        ms = int(round((sec - int(sec)) * 1000))
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
        
    srt_lines = []
    for idx, c in enumerate(cues, 1):
        s_str = fmt_srt(c["start"])
        e_str = fmt_srt(c["end"] + 0.4)
        srt_lines.append(f"{idx}\n{s_str} --> {e_str}\n{c['text']}\n")
        
    with open(os.path.join(DIR, "subtitles_id.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))
        
    print("Gemini TTS synthesis complete with 0 collisions and verified gaps.")

if __name__ == "__main__":
    main()
