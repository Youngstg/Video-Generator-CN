import json

durations = {
  "v1": 4.891,
  "v2": 9.131,
  "v3": 7.771,
  "v4": 9.491,
  "v5": 8.451,
  "v6": 5.331,
  "v7": 5.451
}

# Calculated starting times locked to musical half-bars / bars (BPM 96, beat = 0.625s)
starts = {
  "v1": 0.40,
  "v2": 5.50,
  "v3": 15.00,
  "v4": 23.25,
  "v5": 33.25,
  "v6": 42.50,
  "v7": 48.75
}

subs = [
  {
    "id": "v1",
    "text": "Pernah lihat apa yang ada di balik kartu grafis raksasa ini? Mari kita bongkar."
  },
  {
    "id": "v2",
    "text": "Ada lima lapisan utama: penutup kipas, pendingin, pelat, sirkuit, dan pelat belakang."
  },
  {
    "id": "v3",
    "text": "Panas diserap ruang uap tembaga murni, lalu dialirkan ke ratusan sirip aluminium."
  },
  {
    "id": "v4",
    "text": "Inilah jantungnya: chip silikon monster dengan 76,3 miliar transistor (608 mm²)."
  },
  {
    "id": "v5",
    "text": "Dikelilingi 24 GB memori GDDR6X super cepat, dan 24 fase daya penstabil arus."
  },
  {
    "id": "v6",
    "text": "Dipadatkan kembali ke dalam bodi 3-slot sepanjang 304 milimeter."
  },
  {
    "id": "v7",
    "text": "Teknologi luar biasa di tangan kamu. Sebentar, paham kan sekarang?"
  }
]

cues = []
for item in subs:
    vid = item["id"]
    t0 = starts[vid]
    dur = durations[vid]
    t1 = round(t0 + dur + 0.3, 2)
    cues.append({
        "id": vid,
        "t0": t0,
        "t1": t1,
        "text": item["text"]
    })

with open(r"c:\Generate Video\projects\gpu-teardown\cues.json", "w", encoding="utf-8") as f:
    json.dump(cues, f, indent=2, ensure_ascii=False)

def to_srt_time(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int((seconds - int(seconds)) * 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

srt_lines = []
for i, c in enumerate(cues, 1):
    srt_lines.append(str(i))
    srt_lines.append(f"{to_srt_time(c['t0'])} --> {to_srt_time(c['t1'])}")
    srt_lines.append(c["text"])
    srt_lines.append("")

with open(r"c:\Generate Video\projects\gpu-teardown\subtitles_id.srt", "w", encoding="utf-8") as f:
    f.write("\n".join(srt_lines))

print("Created cues.json and subtitles_id.srt successfully!")
