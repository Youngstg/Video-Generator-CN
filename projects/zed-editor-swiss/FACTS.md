# FACTS: Zed Code Editor vs VS Code Dominance

## 1. Background & The Monolith Problem (VS Code)
- **Dominasi Pasar:** Selama hampir 10 tahun (sejak 2015), Visual Studio Code (Microsoft) memonopoli pasar code editor developer dunia (>74% pangsa pasar di Stack Overflow Developer Survey).
- **Arsitektur Electron:** VS Code dibangun di atas Chromium dan Node.js (Electron). Meskipun fleksibel dengan ekosistem ekstensi web, ini berarti editor teks sebenarnya adalah peramban web lengkap yang menyamar.
- **Biaya Arsitektur Web (Overhead):**
  - **Memory Bloat:** Baseline RAM 800 MB hingga 2.5 GB setelah membuka beberapa tab dan ekstensi.
  - **DOM & CSS Cascade:** Setiap baris kode, kursor, dan token syntax highlight dirender sebagai elemen DOM yang harus dihitung style cascade dan layout-nya oleh engine Blink/Chromium.
  - **V8 Garbage Collection Stutter:** Thread JavaScript tunggal sering mengalami frame drop atau micro-stutter saat garbage collector V8 membersihkan ribuan alokasi objek sementara di heap memory.
  - **Keystroke-to-Pixel Latency:** Waktu tunda dari penekanan keyboard hingga karakter muncul di layar rata-rata berkisar antara 50ms hingga 120ms.

---

## 2. Kelahiran Zed: The Native Rust Rebellion
- **Inisiator:** Nathan Sobo (mantan pembuat editor Atom di GitHub), Antonio Scandurra, dan Max Brunsfeld (pencipta parser Tree-sitter). Mereka adalah orang yang pertama kali mempopulerkan Electron lewat Atom, namun mereka juga yang pertama kali sadar bahwa arsitektur web fundamentally broken untuk performa editor teks.
- **Filosofi Inti:** Membuang total seluruh tumpukan web (No Electron, No Chromium, No Node.js, No DOM, No CSS). Membangun editor dari bare-metal menggunakan bahasa pemrograman **Rust**.

---

## 3. Pilar Teknologi Zed (The Under-the-Hood Engineering)

### A. GPUI (GPU-Accelerated UI Framework)
- Alih-alih merender melalui layout engine peramban, tim Zed membangun framework UI 2D natif bernama **GPUI**.
- GPUI langsung menyusun primitive draw call (text glyph quad, rectangle, shadow) dan mentransfernya ke GPU via API grafis natif: **Metal** (macOS), **Vulkan** (Linux), dan **DirectX 12** (Windows).
- Merender di kecepatan refresh monitor penuh (60 Hz hingga 120+ Hz / ProMotion) tanpa frame drop.
- **Latency Keystroke:** Turun drastis menjadi **4ms – 6ms**, berada di batas persepsi biologis manusia (sub-frame response).

### B. Parallel Multi-Core Rust Engine
- VS Code menjalankan logika inti pada satu event-loop JavaScript (single-threaded).
- Zed memanfaatkan semua core CPU komputer secara bersamaan menggunakan work-stealing thread pool di Rust.
- Operasi berat seperti file indexing, regex search, syntax parsing, dan komunikasi Language Server Protocol (LSP) dijalankan di background thread tanpa pernah memblokir thread rendering utama.

### C. Tree-Sitter Incremental Parsing
- Dibuat oleh co-founder Zed, Tree-sitter mem-parse kode menjadi Concrete Syntax Tree secara inkremental dalam skala mikrodetik (µs) saat pengguna mengetik, bukan me-regex ulang teks.

### D. Native Multi-Buffer CRDT (Conflict-Free Replicated Data Types)
- Zed dirancang sejak awal sebagai editor "Multiplayer First".
- Struktur data buffer internal mengimplementasikan CRDT matematis natif. Developer dapat bekerja di file yang sama secara real-time, berbagi kursor, navigasi, dan terminal audio/layar tanpa memerlukan plugin pihak ketiga seperti VS Code Live Share yang lambat.

---

## 4. Perbandingan Spesifikasi Kunci (Telemetry & Benchmark)

| Metrik | VS Code (Electron) | Zed Editor (Rust) | Peningkatan |
|---|---|---|---|
| **Pondasi Arsitektur** | Chromium + Node.js (Web DOM) | Pure Rust + GPUI (GPU Direct) | Native Metal/Vulkan |
| **Keystroke-to-Pixel Latency** | 68ms – 110ms | **3.8ms – 5.2ms** | **~20× Lebih Responsif** |
| **Konsumsi Baseline RAM** | 1,200 MB – 2,100 MB | **75 MB – 140 MB** | **~15× Lebih Ringan** |
| **Startup Time (Cold Launch)** | 2.8s – 5.5s | **0.2s – 0.4s** | **Instan / Real-Time** |
| **Rendering Pipeline** | Blink Layout + CSS Cascade | GPU Command Buffer Draw Call | 120 FPS Sub-frame |
| **Kolaborasi** | Ekstensi Live Share (Websocket cloud) | Natif In-Memory CRDT Engine | P2P / Low Latency |

---

## 5. Pesan Kunci / Story Premise
- Selama satu dekade, developer menerima kenyataan bahwa text editor harus berat dan lambat demi ekosistem web.
- Zed mendisrupsi status quo ini dengan membuktikan bahwa kemewahan sebenarnya dalam software engineering adalah **kecepatan absolut dan efisiensi memori bare-metal**.
