import os
import json

VOICE_DIR = r"c:\Generate Video\projects\repo-anyps5\voices"
PROJECT_DIR = r"c:\Generate Video\projects\repo-anyps5"

durations_path = os.path.join(VOICE_DIR, "durations.json")
with open(durations_path, "r", encoding="utf-8") as f:
    durations = json.load(f)

starts = {
    "v1": 0.50,
    "v2": 6.80,
    "v3": 14.50,
    "v4": 24.20,
    "v5": 32.00,
    "v6": 39.00
}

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

cues = []
for item in VO_LINES:
    vid = item["id"]
    t0 = starts[vid]
    dur = durations.get(vid, 5.0)
    t1 = round(t0 + dur + 0.15, 2)
    cues.append({
        "id": vid,
        "t0": t0,
        "t1": t1,
        "dur": dur,
        "text": item["text"],
        "sub": item["sub"]
    })

with open(os.path.join(PROJECT_DIR, "cues.json"), "w", encoding="utf-8") as f:
    json.dump({"cues": cues}, f, indent=2)

def to_srt_time(sec):
    hrs = int(sec // 3600)
    mins = int((sec % 3600) // 60)
    secs = int(sec % 60)
    millis = int(round((sec - int(sec)) * 1000))
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"

srt_lines = []
for i, cue in enumerate(cues, 1):
    srt_lines.append(f"{i}")
    srt_lines.append(f"{to_srt_time(cue['t0'])} --> {to_srt_time(cue['t1'])}")
    srt_lines.append(cue["sub"])
    srt_lines.append("")

srt_content = "\n".join(srt_lines)
with open(os.path.join(PROJECT_DIR, "subtitles_id.srt"), "w", encoding="utf-8") as f:
    f.write(srt_content)

print("Generated cues.json and subtitles_id.srt successfully!")
