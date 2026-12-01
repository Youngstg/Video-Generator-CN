import shutil
from pathlib import Path

source_root = Path(r"c:\Generate Video")
target_dir = source_root / "OUTPUT_VIDEO_FINAL"
target_audio_dir = target_dir / "audio_narasi"

target_dir.mkdir(parents=True, exist_ok=True)
target_audio_dir.mkdir(parents=True, exist_ok=True)

copied_videos = []
copied_audios = []

outputs = sorted(source_root.rglob("output"))

for out_dir in outputs:
    if not out_dir.is_dir() or target_dir in out_dir.parents:
        continue
    for f in out_dir.iterdir():
        if f.suffix.lower() == ".mp4":
            dest = target_dir / f.name
            shutil.copy2(f, dest)
            size_mb = dest.stat().st_size / (1024 * 1024)
            copied_videos.append((dest.name, size_mb, dest))
        elif f.suffix.lower() == ".wav":
            dest = target_audio_dir / f.name
            shutil.copy2(f, dest)
            size_mb = dest.stat().st_size / (1024 * 1024)
            copied_audios.append((dest.name, size_mb, dest))

copied_videos.sort(key=lambda x: x[0])
copied_audios.sort(key=lambda x: x[0])

print(f"=== SUKSES MENGUMPULKAN KONTEN KE: {target_dir} ===")
print(f"\n[Total Video MP4: {len(copied_videos)}]")
for name, mb, p in copied_videos:
    print(f"  [OK] {name:<35} ({mb:.2f} MB)")

print(f"\n[Total Audio Narasi WAV: {len(copied_audios)} di subfolder audio_narasi/]")
for name, mb, p in copied_audios:
    print(f"  [OK] {name:<35} ({mb:.2f} MB)")
