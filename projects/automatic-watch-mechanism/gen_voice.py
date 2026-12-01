import asyncio
import os
import subprocess
import json
import wave
import edge_tts

DIR = r"c:\Generate Video\projects\automatic-watch-mechanism"
VOICES_DIR = os.path.join(DIR, "voices")
os.makedirs(VOICES_DIR, exist_ok=True)

LINES = [
    {
        "id": "v1",
        "text": "Tanpa baterai dan tanpa listrik, bagaimana jam tangan otomatis ini bisa terus berdetak akurat di pergelangan tangan Anda?",
        "target_start": 2.0
    },
    {
        "id": "v2",
        "text": "Sistem pertama: rotor pemberat berayun memanfaatkan kinetika tangan untuk menggulung pegas utama, yang terlindungi dari putus oleh mekanisme pegas gesek.",
        "target_start": 12.0
    },
    {
        "id": "v3",
        "text": "Sistem kedua: rangkaian roda gigi involute melipatgandakan kecepatan putaran hingga lima ribu empat ratus kali lipat menuju jarum detik.",
        "target_start": 23.5
    },
    {
        "id": "v4",
        "text": "Sistem ketiga adalah roda keseimbangan dan pegas rambut, berosilasi konstan enam detak per detik sebagai jantung pengatur waktu.",
        "target_start": 35.0
    },
    {
        "id": "v5",
        "text": "Mengubah gerak tubuh menjadi detak abadi. Sebentar, paham kan sekarang?",
        "target_start": 51.5
    }
]

VOICE = "id-ID-ArdiNeural"

async def gen_all():
    cues = []
    for item in LINES:
        vid = item["id"]
        txt = item["text"]
        mp3_path = os.path.join(VOICES_DIR, f"{vid}.mp3")
        wav_path = os.path.join(VOICES_DIR, f"{vid}.wav")
        
        print(f"Synthesizing {vid}: {txt[:40]}...")
        comm = edge_tts.Communicate(txt, voice=VOICE, rate="+0%", pitch="+0Hz")
        await comm.save(mp3_path)
        
        # Convert to 48kHz stereo wav
        subprocess.run([
            "ffmpeg", "-y", "-i", mp3_path,
            "-ar", "48000", "-ac", "2",
            wav_path
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        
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
        
    # Check for collisions
    for i in range(len(cues) - 1):
        curr_cue = cues[i]
        next_cue = cues[i + 1]
        gap = next_cue["start"] - curr_cue["end"]
        print(f"Gap between {curr_cue['id']} and {next_cue['id']}: {gap:.2f}s")
        if gap < 0.5:
            raise ValueError(f"Voice collision! {curr_cue['id']} ends at {curr_cue['end']} but {next_cue['id']} starts at {next_cue['start']}")
            
    with open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2, ensure_ascii=False)
        
    with open(os.path.join(DIR, "lines.json"), "w", encoding="utf-8") as f:
        json.dump(LINES, f, indent=2, ensure_ascii=False)
        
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
        e_str = fmt_srt(c["end"] + 0.5)
        srt_lines.append(f"{idx}\n{s_str} --> {e_str}\n{c['text']}\n")
        
    with open(os.path.join(DIR, "subtitles_id.srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))
        
    print("Voice generation complete with 0 collisions and verified gaps.")

if __name__ == "__main__":
    asyncio.run(gen_all())
