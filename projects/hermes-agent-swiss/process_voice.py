import os
import json
import math
import wave
import subprocess

DIR = r"c:\Generate Video\projects\hermes-agent-swiss"
VOICE_DIR = os.path.join(DIR, "voices")

SPEED = 1.08  # Natural relaxed Indonesian tempo (never rushed)

VO_LINES = [
    {
        "id": "v1",
        "lead": "00 // HERMES AGENT",
        "text": "Kebanyakan asisten AI hanya hidup di satu tab browser dan langsung lupa segalanya begitu sesi berakhir. Kenalkan Hermes Agent dari Nous Research, agen AI open-source yang benar-benar tumbuh bersama Anda.",
        "sub": "Kebanyakan AI lupa segalanya saat sesi ditutup. Hermes Agent dari Nous Research adalah agen open-source yang tumbuh bersama Anda."
    },
    {
        "id": "v2",
        "lead": "01 / 04",
        "text": "Satu. Siklus belajar mandiri. Saat menuntaskan tugas rumit, Hermes otomatis menyusun skill baru dalam format standar dan menyempurnakannya agar tidak perlu mengulang dari nol.",
        "sub": "1. Siklus belajar mandiri: tugas rumit otomatis dirangkum menjadi skill modular yang terus disempurnakan."
    },
    {
        "id": "v3",
        "lead": "02 / 04",
        "text": "Dua. Memori transparan tanpa kotak hitam. Catatan tersimpan sebagai berkas markdown rapi yang bisa Anda baca dan edit, dipadukan pencarian instan SQLite FTS5.",
        "sub": "2. Memori transparan: tersimpan dalam berkas markdown yang mudah diedit dengan pencarian instan SQLite FTS5."
    },
    {
        "id": "v4",
        "lead": "03 / 04",
        "text": "Tiga. Satu gateway lintas platform. Dari terminal CLI hingga Telegram, Discord, Slack, dan WhatsApp, semua terhubung dalam satu memori percakapan yang utuh.",
        "sub": "3. Satu gateway untuk Terminal CLI, Telegram, Discord, Slack, dan WhatsApp dalam satu memori yang utuh."
    },
    {
        "id": "v5",
        "lead": "04 / 04",
        "text": "Empat. Bebas pilih model dan berjalan otonom. Sambungkan ke Claude, OpenRouter, atau model lokal di server sendiri lengkap dengan jadwal cron dua puluh empat jam.",
        "sub": "4. Bebas model (cloud maupun lokal llama.cpp) lengkap dengan otomasi cron, terminal, dan browser 24 jam."
    },
    {
        "id": "v6",
        "lead": "HERMES AGENT",
        "text": "Bukan sekadar chatbot sesaat. Hermes adalah rekan rekayasa pribadi yang terus berevolusi di infrastruktur Anda.",
        "sub": "Bukan sekadar chatbot sesaat. Hermes adalah agen pribadi yang terus berevolusi di infrastruktur Anda."
    }
]

def get_duration(wav_path):
    with wave.open(wav_path, "rb") as w:
        return w.getnframes() / float(w.getframerate())

def main():
    print(f"Processing voice clips at {SPEED}x speed (48kHz PCM)...")
    durs = {}
    for item in VO_LINES:
        raw_path = os.path.join(VOICE_DIR, f"{item['id']}_raw.wav")
        proc_path = os.path.join(VOICE_DIR, f"{item['id']}.wav")
        # Trim trailing/leading silence slightly while keeping natural breath, then atempo
        cmd = [
            "ffmpeg", "-y", "-i", raw_path,
            "-filter:a", f"atempo={SPEED},aresample=48000",
            "-c:a", "pcm_s16le", proc_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        durs[item["id"]] = get_duration(proc_path)
        print(f"  {item['id']}: {durs[item['id']]:.2f}s")

    # Place each scene cleanly on 120 BPM bar boundaries with generous >= 2.0s breathing gap
    scene_starts = [0.0]
    t_cur = 1.0
    cues = []
    lines_manifest = []

    for idx, item in enumerate(VO_LINES):
        vid = item["id"]
        if idx > 0:
            # Next scene starts on next even 2.0s bar >= prev end + 2.0s pause
            prev_end = cues[-1]["t1"]
            next_scene = math.ceil((prev_end + 1.8) / 2.0) * 2.0
            scene_starts.append(next_scene)
            t_cur = next_scene + 1.0  # voice enters 1.0s after scene snap

        dur = durs[vid]
        t1 = round(t_cur + dur, 2)
        cues.append({
            "id": vid,
            "lead": item["lead"],
            "sceneStart": scene_starts[idx],
            "t0": t_cur,
            "t1": t1,
            "dur": round(dur, 2),
            "text": item["text"],
            "sub": item["sub"]
        })
        lines_manifest.append({
            "id": vid,
            "lead": item["lead"],
            "start": t_cur,
            "end": t1,
            "text": item["text"],
            "sub": item["sub"]
        })

    # Compute total film duration rounded up to 2.0s bar after final voice + 2.5s outro hold
    total_dur = math.ceil((cues[-1]["t1"] + 2.5) / 2.0) * 2.0

    for i in range(len(cues) - 1):
        gap = cues[i+1]["t0"] - cues[i]["t1"]
        print(f"Gap {cues[i]['id']} -> {cues[i+1]['id']}: {gap:.2f}s (scene {cues[i+1]['id']} starts at {cues[i+1]['sceneStart']:.1f}s)")
        assert gap >= 1.5, f"Gap too small: {gap}"

    meta = {
        "dur": total_dur,
        "scenes": [c["sceneStart"] for c in cues]
    }
    print(f"Total film duration: {total_dur:.1f}s ({int(total_dur/2)} bars @ 120 BPM)")
    print(f"Scene boundaries: {meta['scenes']}")

    with open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2, ensure_ascii=False)
    with open(os.path.join(DIR, "lines.json"), "w", encoding="utf-8") as f:
        json.dump(lines_manifest, f, indent=2, ensure_ascii=False)
    with open(os.path.join(DIR, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    def fmt_srt(sec):
        ms = int((sec % 1) * 1000)
        s = int(sec)
        m, s = divmod(s, 60)
        h, m = divmod(m, 60)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    with open(os.path.join(DIR, "subtitles_id.srt"), "w", encoding="utf-8") as f:
        for idx, c in enumerate(cues, 1):
            f.write(f"{idx}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'] + 0.3)}\n{c['sub']}\n\n")

if __name__ == "__main__":
    main()
