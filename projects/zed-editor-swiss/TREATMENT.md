# TREATMENT: Zed Editor — Menaklukkan Dominasi VS Code (Swiss Motion Graphics)

Film pendek berestetika **Swiss Motion Graphics** (International Typographic Style) yang mendokumentasikan revolusi arsitektur software di balik code editor **Zed** dalam menantang hegemoni raksasa Visual Studio Code.

- **Format:** Vertical 9:16 (1080×1920 @ 24 fps).  
- **Durasi:** 60.00s (1440 frame @ 24 fps).  
- **Tempo:** 120 BPM (1 beat = 0.5s, 1 bar = 2.0s, 1/8 note = 0.25s, 1/16 note = 0.125s).  
- **Tipografi:** Archivo (Neo-Grotesque, weights 300–900) + JetBrains Mono untuk metrik teknis.  
- **Palet Warna:** Paper `#F4F3EF`, Ink `#121212`, Signal Orange `#FF5500` (Zed Electric Coral/Orange), Grid `#DFDED8` / `#CDCBC3`, Secondary `#7E7C77`.  
- **Karakter Gerak:** Dua kurva saja: `cubic-bezier(.7,0,.2,1)` untuk semua snap pada beat perkusif, dan linear untuk garis/playhead/the exception. Nol pantulan (no bounce).  

---

## 1. Konsep Desain & Perwujudan Swiss Motion

| Elemen Swiss Style | Implementasi Pada Narasi Zed vs VS Code |
|---|---|
| **Modular Grid** | Grid 12 kolom vertikal (1080×1920) dengan margin 64px dan gutter 20px. Grid bertindak sebagai papan arsitektur dan sistem memori komputer. |
| **Snap = Beat** | Setiap kemunculan kartu, modul, dan garis adalah ketukan perkusi (letterpress clack, guillotine snick, bass thud). Musik motorik minimal 120 BPM. |
| **Extreme Scale Contrast** | Numeral raksasa bab (`01`, `02`, `03`, `04`) berukuran 620px dan angka latensi `4ms` raksasa bersanding dengan catatan teknis mikro (18px) dan garis rambut 1px. |
| **Knife Cut (Guillotine)** | Garis tajam 2px membelah balok hitam besar `ELECTRON + CHROMIUM RUNTIME (1.8 GB RAM)` dalam 1/16 note, lalu balok tersebut runtuh secara vertikal ke garis tengah hingga lenyap. |
| **The Exception (Elemen Sinyal)** | Hanya satu elemen yang berwarna oranye elektrik (`#FF5500`): blok `GPUI CORE`. Ketika arsitektur web terkunci di grid lambat 60 Hz, blok GPUI meluncur bebas secara linier keluar grid (*off-grid*), memicu pembacaan koordinat `LATENCY: 4.2ms · 120 FPS`. |
| **Subtitles as Layout** | Subtitle bukan strip hitam di bawah layar, melainkan teks tipografi Swiss di kolom 1: lead-in abu-abu 26px diikuti kalimat tebal 56px yang di-reveal per kata via kliping garis bawah. |

---

## 2. Struktur Narasi & Shot List (60.00 Detik)

### S0: Hook & Hegemoni VS Code (0.0s – 12.0s) · 6 bar
- **Visual:** Garis horizontal oranye membelah layar, grid 12 kolom mengembang ke bawah. Judul masif `ZED / THE NATIVE REBELLION`. Kartu hitam besar merepresentasikan VS Code: `VS CODE · MICROSOFT MONOPOLY · 74% MARKET SHARE`. Subtitle lead-in muncul: *Selama satu dekade, VS Code mendominasi desktop developer...*
- **Aksi:** Blok data berat muncul bertingkat: `1.8 GB RAM · 110ms LATENCY · BLINK DOM ENGINE`.
- **Narasi (v1):** *"Selama satu dekade, VS Code mendominasi desktop developer. Tapi di baliknya, kita menjalankan browser web utuh yang boros RAM hanya untuk mengetik teks. Kenalkan: Zed."*

### S1: Aturan 01 — Hancurkan Lapisan Web (12.0s – 21.5s) · 4.75 bar
- **Visual:** Numeral raksasa `01` memanjat dalam 4 step presisi di sisi kiri. Kotak besar bertuliskan `ELECTRON · CHROMIUM · DOM TREE` muncul di kanan.
- **Aksi Knife Cut:** Garis oranye melintang secepat kilat (1/16 note), suara *guillotine snick*, dan kotak Electron runtuh vertikal ke garis tengah menjadi garis tipis 1px lalu lenyap. Digantikan kartu bersih: `ZERO WEB OVERHEAD · 0 MB CHROMIUM`.
- **Narasi (v2):** *"Aturan satu. Hancurkan lapisan web. Tidak ada Electron, Chromium, atau DOM tree. Pisau guillotine memangkas sampah memori hingga nol."*

### S2: Aturan 02 — Rekayasa Murni Rust (21.5s – 31.5s) · 5 bar
- **Visual:** Numeral raksasa `02`. Kolom grid berubah menjadi 8 bar paralel yang melambangkan CPU hardware threads (`THREAD 01` s/d `THREAD 08`).
- **Aksi:** Balok hitam berbaris sinkron: `TREE-SITTER AST`, `WORK-STEALING POOL`, `ZERO GARBAGE COLLECTION`.
- **Narasi (v3):** *"Aturan dua. Rekayasa murni dari Rust. Diciptakan oleh pembuat Atom, Zed memanfaatkan seluruh thread CPU secara paralel tanpa jeda garbage collector."*

### S3: Aturan 03 — GPUI: The Exception (31.5s – 42.5s) · 5.5 bar
- **Visual:** Numeral raksasa `03`. Layar menampilkan grid rendering. Drum motorik berhenti sejenak (sudden drop).
- **Aksi (The Exception):** Balok oranye terang `GPUI CORE` meluncur linier menembus batas grid, tidak terkunci pada beat (*off-grid*). Angka masif `4ms` mengembang memenuhi layar kanan bawah.
- **Narasi (v4):** *"Aturan tiga. GPUI, rendering langsung ke chip GPU. Bebas dari CSS, ketukan tombol sampai ke piksel layar hanya dalam empat milidetik pada seratus dua puluh FPS."*

### S4: Aturan 04 — Kolaborasi Real-Time CRDT (42.5s – 52.0s) · 4.75 bar
- **Visual:** Numeral raksasa `04`. Layar terbagi menjadi split spread 2 kolom dokumen dengan multi-kursor warna hitam & oranye yang sinkron per frame.
- **Aksi:** Teks `IN-MEMORY CRDT · MULTIPLAYER FIRST · ZERO EXTENSION BLOAT` mengunci di atas beat perkusif.
- **Narasi (v5):** *"Aturan empat. Kolaborasi multiplayer instan via CRDT. Bukan ekstensi tambahan, melainkan arsitektur sinkronisasi bawaan."*

### S5: Outro & Dinding Metrik (52.0s – 60.0s) · 4 bar
- **Visual:** Kamera pull-back menampilkan dinding poster perbandingan spektakuler: VS Code (1,800 MB / 110ms / Electron) vs Zed (85 MB / 4ms / Pure Rust GPUI). Garis oranye mengunci di tengah dengan judul akhir: `ZED.DEV · THE EDITOR OF TOMORROW`.
- **Narasi (v6):** *"Dominasi lama telah berakhir. Zed adalah masa depan editor kode modern."*

---

## 3. Desain Audio & Voiceover
- **Voiceover Engine:** Google Gemini TTS (`voiceName: "Kore"`), aksen Indonesia percaya diri, berbobot teknologi tinggi, vokal tajam berkecepatan 1.20x tempo.
- **Musik Skor:** Krautrock / Motorik 120 BPM yang presisi matematis: bass synth analog, hi-hat 1/8 note, snare snap pada beat 2 & 4, glockenspiel arpeggio pada rules.
- **Foley Presisi:** Guillotine cut, letterpress clack, mechanical keyboard Cherry MX clack, paper slide, felt thud bass.
- **Loudness:** Target terstandarisasi broadcast **−14.0 LUFS** (ducking musik −11 dB di bawah vokal).
