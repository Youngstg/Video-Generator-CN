# TREATMENT: Discord — Migrasi ke Rust & Meninggalkan Electron (Swiss Motion Graphics)

Film pendek berestetika **Swiss Motion Graphics** (International Typographic Style) yang mendokumentasikan evolusi arsitektur paling dinantikan oleh komunitas developer dan gamer dunia: **Discord yang berpindah dari framework Electron menuju performa bare-metal bahasa Rust**.

- **Format:** Vertical 9:16 (1080×1920 @ 24 fps).  
- **Durasi:** 80.00s (1920 frame @ 24 fps, 40 bar @ 120 BPM).  
- **Tempo:** 120 BPM (1 beat = 0.5s, 1 bar = 2.0s, 1/8 note = 0.25s, 1/16 note = 0.125s).  
- **Tipografi:** Archivo (Neo-Grotesque, weights 300–900) + JetBrains Mono untuk telemetri memori dan sintaks Rust.  
- **Palet Warna:** Paper `#F4F3EF`, Ink `#111111`, Signal Blurple `#5865F2` (Warna Ikonik Discord), Dark Plate `#12131A`, Grid `#DDDCD4` / `#C8C7BF`, Muted `#787670`.  
- **Karakter Gerak:** Dua kurva saja: `cubic-bezier(.7,0,.2,1)` untuk semua snap pada beat perkusif, dan linear untuk garis/scan/the exception. Nol pantulan (no bounce). Pacing relaks dan tidak terburu-buru.  

---

## 1. Konsep Desain & Perwujudan Swiss Motion

| Elemen Swiss Style | Implementasi Pada Narasi Discord (Electron vs Rust) |
|---|---|
| **Modular Grid** | Grid 8-kolom vertikal (1080×1920) dengan margin 64px, gutter 24px, dan baseline 24px. Grid merepresentasikan memori sistem komputer yang awalnya tersumbat oleh Chromium lalu dibersihkan secara matematis oleh Rust. |
| **Snap = Beat** | Setiap kemunculan modul, telemetri RAM, dan blok arsitektur mendarat tepat pada ketukan perkusi (letterpress clack, guillotine snick, keyboard switch clack, Discord chime synth). Musik motorik 120 BPM. |
| **Extreme Scale Contrast** | Numeral raksasa bab (`01`, `02`, `03`, `04`) berukuran 210px dan angka `85MB` serta `0ms` raksasa bersanding dengan catatan teknis mikro (13px–17px). |
| **Knife Cut (Guillotine)** | Garis tajam sinyal blurple memotong kotak raksasa `ELECTRON RUNTIME (1.8 GB RAM)` dalam 1/16 note, lalu kotak tersebut runtuh vertikal ke garis tengah hingga lenyap seketika. |
| **The Exception (Elemen Sinyal)** | Hanya satu elemen yang berwarna Blurple elektrik (`#5865F2`): blok `RUST BARE-METAL CORE`. Ketika grafik latensi Garbage Collector lama melonjak kaku di grid, kurva performa Rust meluncur linier keluar grid (*off-grid*) menjadi garis datar sempurna 0ms. |
| **Subtitles as Layout** | Subtitle terintegrasi di kolom 1: lead-in abu-abu 15px monospace diikuti kalimat tebal 26px Archivo yang di-reveal per kata secara presisi dengan penataan multi-line aman. |

---

## 2. Struktur Narasi & Shot List (80.00 Detik)

### S0: Hook & Masalah Kronis Electron (0.0s – 14.0s) · 7 bar
- **Visual:** Garis horizontal sinyal Blurple membelah layar, grid 8 kolom mengembang ke bawah. Judul masif `DISCORD / THE ELECTRON DILEMMA`. Kartu profil arsitektur lama: `200M+ MONTHLY ACTIVE USERS · BUILT ON CHROMIUM & NODE.JS`.
- **Aksi:** 4 baris data berat muncul bertingkat: `1,850 MB RAM IDLE`, `V8 GARBAGE COLLECTION STUTTER`, `CPU POLLING ON GAMING`. Stamp merah menghantam: `BLOATED WEB RUNTIME`.
- **Narasi (v1):** *"Selama hampir satu dekade, Discord menemani jutaan gamer dan developer. Namun di baliknya, kita menjalankan browser web lengkap yang rakus memori dan memicu stutter di tengah game."*

### S1: Aturan 01 — Pelajaran Bersejarah dari Backend (14.0s – 28.0s) · 7 bar
- **Visual:** Numeral raksasa `01` memanjat dalam 4 step presisi. Judul: `RULE 01 // THE RUST PRECEDENT`.
- **Aksi:** Mengenang migrasi legendaris 2020: layanan Read States beralih dari Go ke Rust. Grafik lonjakan latensi 2.000ms akibat Garbage Collector Go dipangkas menjadi garis datar stabil di bawah 15 milidetik.
- **Narasi (v2):** *"Aturan satu. Belajar dari kesuksesan backend. Pada tahun 2020, Discord membuktikan migrasi dari Go ke Rust memangkas lonjakan latensi dua detik menjadi garis datar instan."*

### S2: Aturan 02 — Hancurkan Web Wrapper di Desktop (28.0s – 42.0s) · 7 bar
- **Visual:** Numeral raksasa `02`. Judul: `RULE 02 // CUT THE WEB RUNTIME`.
- **Aksi (Knife Cut):** Pisau guillotine blurple memotong kotak hitam Electron (`ELECTRON + V8 + CHROMIUM`), meruntuhkannya secara instan ke garis tengah. Digantikan kartu bersih: `ZERO BROWSER OVERHEAD · 0 MB CHROMIUM`.
- **Narasi (v3):** *"Aturan dua. Hancurkan lapisan web di desktop. Tidak ada lagi bundle Chromium dua ratus megabyte. Pisau guillotine memangkas sampah memori hingga nol."*

### S3: Aturan 03 — Core Gateway & Media Engine Rust (42.0s – 58.0s) · 8 bar
- **Visual:** Numeral raksasa `03`. Judul: `RULE 03 // BARE-METAL MEDIA ENGINE`.
- **Aksi (The Exception):** Balok sinyal Blurple `RUST WEBRTC CORE` meluncur linier menembus batas grid (*off-grid*). Drum motorik berhenti sejenak. Audio mixing, noise reduction Krisp, dan paket chat diparsing langsung di memori contiguous tanpa alokasi V8 heap.
- **Narasi (v4):** *"Aturan tiga. Mesin audio dan data berkecepatan bare-metal. Pemrosesan suara WebRTC, peredam bising Krisp, dan gateway chat kini berjalan murni di memori Rust tanpa jeda alokasi heap."*

### S4: Aturan 04 — Memori 85 MB & Nol Latensi (58.0s – 72.0s) · 7 bar
- **Visual:** Numeral raksasa `04`. Judul: `RULE 04 // 85 MB FOOTPRINT`.
- **Aksi:** Angka masif `85 MB RAM` dan `0ms GC PAUSE` memenuhi layar kanan bawah. Perbandingan radikal: RAM turun 15 kali lipat, CPU idle di bawah 0.2%, overlay game terkunci di 120 FPS.
- **Narasi (v5):** *"Aturan empat. Efisiensi perangkat keras ekstrem. Penggunaan memori turun drastis dari satu gigabyte menjadi delapan puluh lima megabyte, dengan nol lonjakan garbage collector."*

### S5: Outro & Dinding Telemetri (72.0s – 80.0s) · 4 bar
- **Visual:** Dinding poster Swiss menampilkan rangkuman spesifikasi spektakuler: Discord Electron (tercoret merah) vs Discord Rust (Blurple & Hitam). Spanduk raksasa mengunci di layar: `DISCORD // POWERED BY RUST`.
- **Narasi (v6):** *"Era aplikasi web lambat di desktop telah usai. Discord bertenaga Rust adalah revolusi performa nyata."*

---

## 3. Desain Audio & Voiceover
- **Voiceover Engine:** Google Gemini TTS (`voiceName: "Kore"`), bahasa Indonesia percaya diri, tempo santai dan natural (`atempo=1.08`).
- **Musik Skor:** Krautrock / Motorik 120 BPM dengan synth analog, closed hi-hat presisi, dan petikan arpeggio.
- **Foley:** Letterpress clack, guillotine snick, keyboard switch clack, Discord notification synth chime, felt thud bass.
- **Loudness:** Target terstandarisasi broadcast **−14.0 LUFS** (ducking musik −11 dB di bawah vokal).
