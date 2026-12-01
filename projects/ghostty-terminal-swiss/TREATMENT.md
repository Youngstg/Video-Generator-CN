# TREATMENT: Ghostty — Keajaiban Bahasa Zig & Tipografi Terminal (Swiss Motion Graphics)

Film pendek berestetika **Swiss Motion Graphics** (International Typographic Style) yang mendokumentasikan fenomena global terminal emulator **Ghostty** karya Mitchell Hashimoto. Film ini berfokus pada dua pilar revolusionernya: **arsitektur murni bahasa Zig** dan **presisi tipografi terminal tingkat dunia**.

- **Format:** Vertical 9:16 (1080×1920 @ 24 fps).  
- **Durasi:** 60.00s (1440 frame @ 24 fps).  
- **Tempo:** 120 BPM (1 beat = 0.5s, 1 bar = 2.0s, 1/8 note = 0.25s, 1/16 note = 0.125s).  
- **Tipografi:** Archivo (Neo-Grotesque, weights 300–900) + JetBrains Mono untuk sintaks terminal & geometri ligatur.  
- **Palet Warna:** Paper `#F4F3EF`, Ink `#111111`, Signal Green `#00D084` (Ghostty Electric Mint Green), Grid `#DDDCD4` / `#C8C7BF`, Dark Plate `#131614`, Muted `#787670`.  
- **Karakter Gerak:** Dua kurva saja: `cubic-bezier(.7,0,.2,1)` untuk semua snap pada beat perkusif, dan linear untuk garis/scan/the exception. Nol pantulan (no bounce).  

---

## 1. Konsep Desain & Perwujudan Swiss Motion

| Elemen Swiss Style | Implementasi Pada Narasi Ghostty (Zig & Tipografi) |
|---|---|
| **Modular Grid** | Grid 8-kolom vertikal (1080×1920) dengan margin 64px, gutter 24px, dan baseline 24px. Grid merepresentasikan matrix sel terminal monospace yang kemudian dielevasi menjadi sistem desain cetak. |
| **Snap = Beat** | Setiap kemunculan modul, glyph, dan garis adalah ketukan perkusi (letterpress clack, guillotine snick, keyboard switch clack, terminal power hum). Musik krautrock 120 BPM. |
| **Extreme Scale Contrast** | Numeral raksasa bab (`01`, `02`, `03`, `04`) berukuran 210px dan angka `120Hz` raksasa bersanding dengan catatan teknis mikro (14px–18px) dan garis rambut 1px. |
| **Knife Cut (Guillotine)** | Garis tajam sinyal hijau 4px memotong karakter box-drawing lama yang cacat dan berjarak, meruntuhkannya secara instan menjadi garis vektor GPU presisi rapat 100%. |
| **The Exception (Elemen Sinyal)** | Hanya satu elemen yang berwarna hijau mint elektrik (`#00D084`): blok kursor dan ligatur HarfBuzz. Ketika karakter terminal monospace lain terkunci dalam sel kaku, ligatur kode meluncur melintasi batas sel (*off-grid*) membentuk simbol tipografi mulus. |
| **Subtitles as Layout** | Subtitle terintegrasi di kolom 1: lead-in abu-abu 15px monospace diikuti kalimat tebal 26px Archivo yang di-reveal per kata secara presisi. |

---

## 2. Struktur Narasi & Shot List (60.00 Detik)

### S0: Hook & Fenomena Mitchell Hashimoto (0.0s – 12.0s) · 6 bar
- **Visual:** Garis horizontal hijau mint membelah layar, grid 8 kolom mengembang ke bawah. Judul masif `GHOSTTY / THE TERMINAL PHENOMENON`. Kartu profil arsitektur: `MITCHELL HASHIMOTO (FOUNDER OF HASHICORP) · 3 YEARS IN PRIVATE DEVELOPMENT`.
- **Aksi:** Teks perkenalan: terminal modern yang mengguncang komunitas global developer dengan performa bare-metal dan estetika tipografi majalah cetak.
- **Narasi (v1):** *"Setelah membangun HashiCorp, Mitchell Hashimoto kembali ke baris kode untuk menciptakan mahakarya baru. Kenalkan: Ghostty, terminal emulator yang sedang mengguncang komunitas developer dunia."*

### S1: Aturan 01 — Arsitektur Murni Bahasa Zig (12.0s – 21.5s) · 4.75 bar
- **Visual:** Numeral raksasa `01` memanjat dalam 4 step presisi. Judul: `RULE 01 // PURE ZIG ARCHITECTURE`.
- **Aksi:** Kartu hitam terminal menampilkan pilar Zig:
  - `NO HIDDEN CONTROL FLOW` (tanpa alokasi memori terselubung)
  - `EXPLICIT ARENA ALLOCATOR` (alokasi per-frame instan tanpa garbage collector)
  - `COMPTIME VT100 DISPATCH` (tabel parsing escape sequence selesai di waktu kompilasi $O(1)$)
- **Narasi (v2):** *"Aturan satu. Dibangun murni dengan bahasa Zig. Tanpa alur tersembunyi, tanpa garbage collector, dan seluruh alokasi memori dikendalikan secara eksplisit lewat arena allocator."*

### S2: Aturan 02 — Integrasi Native C Tanpa Overhead FFI (21.5s – 31.5s) · 5 bar
- **Visual:** Numeral raksasa `02`. Kolom grid menampilkan visual jembatan biner: `@cImport` langsung mengompilasi HarfBuzz, FreeType, dan libpng ke biner tunggal.
- **Aksi:** Perbandingan: FFI Wrapper tradisional (overhead 40ns per panggilan) vs Zig Native C Import (0 nanodetik overhead).
- **Narasi (v3):** *"Aturan dua. Interoperabilitas C tanpa jembatan FFI. Compiler Zig mengimpor pustaka HarfBuzz dan FreeType secara langsung ke dalam biner dengan overhead nol nanodetik."*

### S3: Aturan 03 — Geometri Vektor & Ligatur HarfBuzz (31.5s – 42.5s) · 5.5 bar
- **Visual:** Numeral raksasa `03`. Judul: `RULE 03 // TIPOGRAFI TANPA KOMPROMI`.
- **Aksi (The Exception & Knife Cut):**
  - Pisau guillotine memotong karakter box-drawing lama yang sering renggang 1px.
  - Ghostty menggantikannya dengan **geometri vektor GPU langsung** (100% rapat di line-height berapa pun).
  - Elemen hijau mint ligatur HarfBuzz (`!=`, `=>`, `<!--`) meluncur halus menembus batas sel monospace kaku.
- **Narasi (v4):** *"Aturan tiga. Tipografi tanpa cacat. Ghostty merender garis kotak tabel sebagai geometri vektor langsung, bukan font glyph, serta membentuk ligatur kode kompleks lewat mesin HarfBuzz."*

### S4: Aturan 04 — GPU Direct Rendering 120 FPS (42.5s – 52.0s) · 4.75 bar
- **Visual:** Numeral raksasa `04`. Kartu hitam obsidian Metal/OpenGL dengan angka raksasa `120 FPS` dan latensi `2ms` sub-frame response.
- **Aksi:** Pulsa sinyal hijau melesat di sepanjang buffer scrollback tanpa frame drop atau tearing.
- **Narasi (v5):** *"Aturan empat. Akselerasi grafis natif Metal dan OpenGL. Menghasilkan respons ketukan dua milidetik dan pergerakan layar mulus seratus dua puluh frame per detik."*

### S5: Outro & Dinding Telemetri (52.0s – 60.0s) · 4 bar
- **Visual:** Dinding poster Swiss menampilkan rangkuman spesifikasi spektakuler Ghostty. Spanduk hijau mint raksasa mengunci di layar: `GHOSTTY.ORG · FAST, FEATURE-RICH, NATIVE`.
- **Narasi (v6):** *"Terminal bukan lagi sekadar layar hitam kuno. Ghostty adalah standar baru komputasi modern."*

---

## 3. Desain Audio & Voiceover
- **Voiceover Engine:** Google Gemini TTS (`voiceName: "Kore"`), bahasa Indonesia percaya diri, artikulasi tajam berkecepatan 1.25x.
- **Musik Skor:** Krautrock / Motorik 120 BPM dengan dentum analog, closed hi-hat presisi, dan petikan arpeggio.
- **Foley:** Letterpress clack, guillotine snick, mechanical switch clack, terminal CRT buzz, felt thud bass.
- **Loudness:** Target terstandarisasi broadcast **−14.0 LUFS** (ducking musik −11 dB di bawah vokal).
