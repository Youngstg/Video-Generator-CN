import os
import json

VOICE_DIR = r"c:\Generate Video\projects\repo-net-merge\voices"
PROJECT_DIR = r"c:\Generate Video\projects\repo-net-merge"

durations_path = os.path.join(VOICE_DIR, "durations.json")
if not os.path.exists(durations_path):
    print("durations.json not found yet.")
    exit(0)

with open(durations_path, "r", encoding="utf-8") as f:
    durations = json.load(f)

# Planned start times for the 6 beats
starts = {
    "v1": 0.40,
    "v2": 5.20,
    "v3": 13.00,
    "v4": 21.20,
    "v5": 28.00,
    "v6": 35.20
}

VO_LINES = [
    {
        "id": "v1",
        "text": "Pernah terjebak dalam puluhan repo yang saling bertubrukan saat ingin digabungkan?",
        "sub": "Pernah terjebak puluhan repo yang saling bertubrukan saat digabung?"
    },
    {
        "id": "v2",
        "text": "Ribuan commit bertumpuk. Versi dependensi melenceng, dan konflik merge bermunculan di mana-mana.",
        "sub": "Ribuan commit bertumpuk, dependensi melenceng, dan konflik di mana-mana."
    },
    {
        "id": "v3",
        "text": "Solusinya: Repository Net-Merge. Alih-alih memutar riwayat berisik, mesin ini menghitung selisih bersih.",
        "sub": "Solusinya: Repository Net-Merge. Menghitung vektor selisih perubahan bersih."
    },
    {
        "id": "v4",
        "text": "Semua commit redundan dipadatkan seketika menjadi satu cabang utama yang bersih.",
        "sub": "Semua commit redundan dipadatkan menjadi satu cabang utama yang bersih."
    },
    {
        "id": "v5",
        "text": "Hasilnya: nol konflik. Empat belas ribu commit diringkas menjadi satu pohon kode atomik.",
        "sub": "Hasilnya: 0 Konflik. 14.800 commit diringkas jadi 1 pohon kode atomik."
    },
    {
        "id": "v6",
        "text": "Satu sumber kebenaran untuk seluruh tim. Sebentar, paham kan sekarang?",
        "sub": "Satu sumber kebenaran untuk seluruh tim. Sebentar, paham kan sekarang?"
    }
]

cues = []
for item in VO_LINES:
    vid = item["id"]
    t0 = starts[vid]
    dur = durations.get(vid, 5.0)
    t1 = round(t0 + dur + 0.3, 2)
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
