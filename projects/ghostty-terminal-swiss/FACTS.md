# FACTS: Ghostty Terminal Emulator (Zig & Tipografi Terminal)

## 1. Latar Belakang & Fenomena Global
- **Kreator:** Mitchell Hashimoto (Co-founder HashiCorp, pencipta software legendaris seperti Vagrant, Packer, Terraform, Consul, dan Vault). Setelah membawa HashiCorp IPO, Mitchell memilih kembali menjadi *individual contributor* untuk menulis software dengan tangannya sendiri.
- **Masa Inkubasi:** Dikembangkan secara tertutup (*private beta*) selama lebih dari 3 tahun dengan ribuan developer elit global sebelum rilis publik. Menjadi topik terhangat di Hacker News, GitHub Trending, dan X/Twitter sepanjang 2024–2025.
- **Misi Ghostty:** Mengakhiri kompromi terminal. Developer sebelumnya harus memilih antara:
  - Terminal cepat tapi minim fitur dan tanpa GUI modern (Alacritty).
  - Terminal kaya fitur tapi lambat, berbasis web/Electron, atau boros baterai (Hyper, Warp).
  - Terminal klasik dengan tipografi buruk, ligatur patah, dan box-drawing yang renggang (Terminal.app, xterm, PuTTY).
  - Ghostty menggabungkan **kecepatan bare-metal, arsitektur murni Zig, dan tipografi terminal paling presisi di dunia**.

---

## 2. Pilihan Bahasa: Mengapa Zig? (The Bare-Metal Engine)

Mitchell Hashimoto secara eksplisit memilih bahasa **Zig** di atas Rust, C++, atau Go. Alasan teknisnya:

### A. No Hidden Control Flow (Tanpa Aliran Tersembunyi)
- Tidak ada operator overloading, tidak ada implicit type conversion, tidak ada exceptions tersembunyi. Semua yang dieksekusi di layar terlihat jelas pada baris kode sumber.

### B. Explicit Memory Allocation (Manajemen Memori Eksplisit)
- Di Zig, tidak ada alokasi heap tersembunyi (`malloc` di balik layar). Fungsi yang membutuhkan alokasi memori **wajib** menerima parameter `Allocator`.
- Ghostty menggunakan arsitektur alokator berjenjang:
  - **Arena Allocator:** Untuk rendering frame. Memori dialokasikan dan di-reset total setiap frame tanpa overhead garbage collection dan tanpa fragmentasi heap.
  - **GeneralPurposeAllocator:** Untuk state terminal persisten dan ring buffer scrollback.

### C. Comptime Metaprogramming
- Zig memungkinkan eksekusi kode Zig penuh pada saat kompilasi (`comptime`).
- Ghostty menggunakan `comptime` untuk mem-parse dan mengompilasi tabel dispatch escape sequence ANSI/VT100 menjadi state-machine berkecepatan $O(1)$ langsung di biner, tanpa runtime parsing overhead.

### D. C-Interoperability Murni Tanpa FFI
- Zig menyertakan compiler C bawaan (`@cImport`). Ghostty dapat memanggil library native C tingkat rendah (HarfBuzz, FreeType, libfontconfig, libpng) dengan **overhead 0 nanodetik** tanpa jembatan FFI yang kompleks.

---

## 3. Tipografi Terminal (The Typographic Masterpiece)

Tipografi adalah pembeda paling radikal dari Ghostty yang membuat komunitas desainer dan developer global terpukau:

### A. Complex Text Shaping via HarfBuzz
- Kebanyakan terminal emulator hanya merender satu karakter mono per sel kotak kaku.
- Ghostty mengintegrasikan engine shaping teks kelas industri **HarfBuzz**.
- Mendukung multi-character code ligatures (`!=`, `===`, `=>`, `<!--`, `->`) secara mulus, serta teks dua arah (BiDi: Arab, Ibrani) dan kombinasional aksen Unicode.

### B. Subpixel Antialiasing & Custom Compute Shaders
- Rasterisasi font resolusi tinggi menggunakan FreeType dan shader GPU kustom.
- Menghasilkan ketajaman teks tingkat cetak (*print-quality*) pada layar Retina, 4K, hingga 8K tanpa efek fringing warna.

### C. Vector Geometric Box-Drawing (Zero-Gap Lines)
- Masalah klasik terminal selama 40 tahun: karakter tabel dan garis kotak (`│`, `┌`, `─`, `█`, `╭`, `╰`) diambil dari font glyph biasa, yang sering memiliki celah kosong 1-2 piksel vertikal/horizontal saat line-height diubah.
- **Solusi Ghostty:** Karakter box-drawing **TIDAK diambil dari font**. Ghostty merendernya sebagai **primitif vektor geometris GPU langsung**! Garis horizontal dan vertikal selalu menyambung presisi 100% tanpa celah pada ukuran font berapa pun.

### D. Pixel-Perfect Cursor & Sub-Frame Latency
- Kursor terminal dihitung dan dirender pada GPU command buffer dengan dukungan refresh rate dinamis (120 Hz ProMotion).
- Latensi input-to-pixel mendekati batas refresh monitor (~2ms - 5ms).

---

## 4. Telemetri & Benchmark Ringkas

| Aspek | Terminal Tradisional (Blink/Electron/Klasik) | Ghostty Terminal |
|---|---|---|
| **Bahasa Inti** | C++ / TypeScript / Go | **100% Pure Zig** |
| **Kontrol Alokasi** | Implisit / Garbage Collector | **Eksplisit (Arena Allocator)** |
| **Box-Drawing Lines** | Font glyph (sering renggang/patah) | **Direct GPU Vector Geometry (100% Rapat)** |
| **Text Shaping** | Sederhana / Monospace kaku | **HarfBuzz Native Ligature Shaper** |
| **Interoperabilitas** | Wrapper FFI lambat | **Zero-Cost C Import bawaan Zig** |
| **Render Engine** | CPU Paint / Skia / WebGL | **Native Metal (macOS) / OpenGL (Linux)** |
| **Frame Rate** | 60 Hz sering drop | **Terkunci 120 Hz ProMotion** |
