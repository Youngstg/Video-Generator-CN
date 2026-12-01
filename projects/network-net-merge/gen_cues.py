import os
import json

VOICE_DIR = r"c:\Generate Video\projects\network-net-merge\voices"
PROJECT_DIR = r"c:\Generate Video\projects\network-net-merge"

durations_path = os.path.join(VOICE_DIR, "durations.json")
if not os.path.exists(durations_path):
    print("durations.json not found yet.")
    exit(0)

with open(durations_path, "r", encoding="utf-8") as f:
    durations = json.load(f)

starts = {
    "v1": 0.40,
    "v2": 7.30,
    "v3": 16.20,
    "v4": 26.20,
    "v5": 36.20,
    "v6": 46.20
}

VO_LINES = [
    {
        "id": "v1",
        "text": "Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung gimana caranya biar semuanya jalan barengan?",
        "sub": "Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung cara pakainya barengan?"
    },
    {
        "id": "v2",
        "text": "Biasanya sistem operasi cuma memakai satu koneksi saja. Jalur lainnya cuma menganggur karena aturan default routing.",
        "sub": "Biasanya OS cuma pakai satu koneksi. Jalur lain menganggur karena aturan routing."
    },
    {
        "id": "v3",
        "text": "Kenalkan: net-merge, tool open-source karya rohit267 di GitHub yang menggabungkan semua koneksi internet kamu secara lokal.",
        "sub": "Kenalkan: net-merge dari rohit267 di GitHub. Menggabungkan semua koneksi secara lokal."
    },
    {
        "id": "v4",
        "text": "Tanpa perlu sewa server atau VPN, net-merge membuat virtual adapter yang membagi beban koneksi ke Wi-Fi, LAN, dan hotspot sekaligus.",
        "sub": "Tanpa sewa server atau VPN, net-merge membuat virtual adapter pembagi beban koneksi."
    },
    {
        "id": "v5",
        "text": "Hasilnya: download multi-connection seperti Steam, IDM, atau torrent langsung ngebut dengan kecepatan akumulasi penuh!",
        "sub": "Hasilnya: download Steam, IDM, atau torrent langsung ngebut akumulasi penuh!"
    },
    {
        "id": "v6",
        "text": "Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?",
        "sub": "Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?"
    }
]

cues = []
for item in VO_LINES:
    vid = item["id"]
    t0 = starts[vid]
    dur = durations.get(vid, 5.0)
    t1 = round(t0 + dur + 0.2, 2)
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
