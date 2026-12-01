import asyncio
import json
import os
import re
import edge_tts
import soundfile as sf
import soxr

VOICE = "en-GB-RyanNeural"
LINES = [
    {
        "id": "line1",
        "text": "Plate fifty-nine. The dedicated graphics processor: an intricate monolithic die of etched silicon.",
        "sub": "Plate LIX. — The Dedicated Graphics Processor: an intricate monolithic die of etched silicon."
    },
    {
        "id": "line2",
        "text": "Figure one. Thousands of arithmetic units, arrayed in parallel to divide a single impossible task.",
        "sub": "Fig. 1. — Thousands of arithmetic units, arrayed in parallel to divide a single impossible task."
    },
    {
        "id": "line3",
        "text": "Figure two. The tensor matrix lattice, computing multidimensional vectors in one synchronous breath.",
        "sub": "Fig. 2. — The tensor matrix lattice, computing multidimensional vectors in one synchronous breath."
    },
    {
        "id": "line4",
        "text": "Bathed in copper traces and high-bandwidth channels, the silicon plate brings light to the machine.",
        "sub": "Bathed in copper traces and high-bandwidth channels, the silicon plate brings light to the machine."
    }
]

async def generate():
    out_dir = r"c:\Generate Video\projects\gpu-engraving\voices"
    os.makedirs(out_dir, exist_ok=True)
    durs = {}
    
    for item in LINES:
        lid = item["id"]
        txt = item["text"]
        mp3_path = os.path.join(out_dir, f"{lid}.mp3")
        wav_path = os.path.join(out_dir, f"{lid}.wav")
        
        communicate = edge_tts.Communicate(txt, VOICE, rate="-4%", pitch="-2Hz")
        await communicate.save(mp3_path)
        
        # Read and convert to 48kHz mono WAV
        data, sr = sf.read(mp3_path, dtype="float32", always_2d=True)
        mono = data.mean(axis=1)
        if sr != 48000:
            mono = soxr.resample(mono, sr, 48000)
        
        # Trim leading and trailing silence (< -40dB)
        thresh = 0.01
        active = np.where(np.abs(mono) > thresh)[0]
        if len(active) > 0:
            start = max(0, active[0] - int(0.08 * 48000))
            end = min(len(mono), active[-1] + int(0.12 * 48000))
            mono = mono[start:end]
            
        sf.write(wav_path, mono, 48000, subtype="PCM_16")
        dur = len(mono) / 48000.0
        durs[lid] = round(dur, 3)
        print(f"Generated {lid}: {dur:.2f}s -> {wav_path}")
        
    with open(os.path.join(out_dir, "dur.json"), "w", encoding="utf-8") as f:
        json.dump(durs, f, indent=2)

if __name__ == "__main__":
    import numpy as np
    asyncio.run(generate())
