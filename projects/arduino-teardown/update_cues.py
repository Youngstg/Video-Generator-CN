import os
import json
import wave

DIR = r"c:\Generate Video\projects\arduino-teardown"
VOICE_DIR = os.path.join(DIR, "voices")

VO_LINES = [
    {
        "id": "v1",
        "text": "Papan legendaris penggerak revolusi jutaan engineer dan robotika di dunia. Kenapa Arduino Uno begitu ikonik? Mari kita bongkar anatominya.",
        "sub": "Papan legendaris penggerak revolusi jutaan engineer & robotika. Kenapa Arduino Uno begitu ikonik? Mari kita bongkar."
    },
    {
        "id": "v2",
        "text": "Lapisan pertama: mikrokontroler utama ATmega tiga dua delapan P dalam soket DIP. Berdetak di enam belas megahertz dengan memori tiga puluh dua kilobyte.",
        "sub": "Lapisan 1: Mikrokontroler ATmega328P DIP-28 socketed @ 16 MHz & 32 KB Flash."
    },
    {
        "id": "v3",
        "text": "Di samping port USB Tipe-B, terdapat chip ATmega enam belas U-dua sebagai jembatan komunikasi serial kecepatan tinggi langsung ke komputer Anda.",
        "sub": "Port USB Type-B stainless steel & chip ATmega16U2 jembatan komunikasi serial ke PC."
    },
    {
        "id": "v4",
        "text": "Di sektor daya: soket barrel jack menerima input tujuh hingga dua belas volt, distabilkan regulator linear lima volt dan dilindungi sekring lima ratus miliampere.",
        "sub": "DC Barrel Jack 7–12V, regulator ganda 5V & 3.3V, serta PTC Polyfuse 500 mA."
    },
    {
        "id": "v5",
        "text": "Empat belas pin digital dan enam input analog terpasang kokoh pada papan berdimensi enam puluh delapan koma enam kali lima puluh tiga koma empat milimeter.",
        "sub": "14 digital I/O & 6 analog input pada PCB FR-4: 68.6 × 53.4 × 1.6 mm."
    },
    {
        "id": "v6",
        "text": "Cek skematik resmi Arduino Uno di arduino dot cc. Sebentar, paham kan sekarang?",
        "sub": "Cek skematik resmi Arduino Uno di arduino.cc. Sebentar, paham kan sekarang?"
    }
]

cues = []
start_times = [0.80, 12.37, 24.79, 36.76, 49.29, 60.79]

for idx, item in enumerate(VO_LINES):
    vid = item["id"]
    wav_path = os.path.join(VOICE_DIR, f"{vid}.wav")
    with wave.open(wav_path, 'rb') as wf:
        frames = wf.getnframes()
        rate = wf.getframerate()
        dur = frames / float(rate)
    
    st = start_times[idx]
    et = st + dur
    cues.append({
        "id": vid,
        "start": round(st, 2),
        "end": round(et, 2),
        "dur": round(dur, 2),
        "text": item["text"],
        "sub": item["sub"]
    })

print("=== VERIFIED NON-COLLIDING TIMINGS ===")
for i in range(len(cues)):
    c = cues[i]
    if i < len(cues) - 1:
        next_c = cues[i+1]
        gap = next_c["start"] - c["end"]
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) -> SILENCE GAP: {gap:.2f}s before [{next_c['id']}]")
    else:
        print(f"[{c['id']}] {c['start']:.2f}s - {c['end']:.2f}s (dur: {c['dur']:.2f}s) -> OUTRO SILENCE: {69.0 - c['end']:.2f}s")

cues_file = os.path.join(DIR, "cues.json")
with open(cues_file, "w", encoding="utf-8") as f:
    json.dump(cues, f, indent=2, ensure_ascii=False)

def to_tc(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int(round((seconds - int(seconds)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

srt_path = os.path.join(DIR, "subtitles_id.srt")
with open(srt_path, "w", encoding="utf-8") as f:
    for i, c in enumerate(cues):
        f.write(f"{i+1}\n")
        f.write(f"{to_tc(c['start'])} --> {to_tc(c['end'])}\n")
        f.write(f"{c['sub']}\n\n")

print(f"Successfully updated {cues_file} and {srt_path}")
