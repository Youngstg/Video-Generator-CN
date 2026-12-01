---
name: local-video-analyzer
description: |
  Locally analyze outlier TikTok videos using ffmpeg and local Whisper without external Gemini API.
  Extracts frames, transcribes speech, evaluates hooks, pacing, CTA, and reasons for performance.
  Falls back cleanly to metadata analysis (confidence: rendah) if videos cannot be downloaded.
---

# Local Video Analyzer

Skill untuk menganalisis video outlier hasil riset TikTok secara lokal di mesin ini tanpa memerlukan Gemini API eksternal.

## Workflow

1. Menerima file `outliers.json` dari `tiktok-research`.
2. Mengunduh maksimal 5 video outlier teratas ke direktori sementara untuk keperluan analisis internal (file sementara langsung dihapus otomatis).
3. Menggunakan `ffmpeg` untuk mengekstrak frame pada detik 0, 1, 2, dan interval 5 detik.
4. Menggunakan `faster-whisper` lokal untuk transkripsi audio dan pendeteksian kalimat pembuka (hook).
5. Jika video gagal diunduh (karena proteksi TikTok/CDN), otomatis melakukan fallback ke analisis teks caption, metrik engagement, dan sound dengan status `confidence: rendah`.
6. Menghasilkan file `video-analysis.json` berisi formula hook, struktur per detik, teknik retensi, strategi CTA, dan sintesis penyebab video viral.

## Cara Menjalankan

```bash
python .agents/skills/local-video-analyzer/scripts/analyze_videos.py \
  --input tiktok-research/<run_folder>/outliers.json \
  --output tiktok-research/<run_folder>/video-analysis.json \
  --max-videos 5
```
