# TREATMENT: ESP32 (Exploded Teardown)

Film pendek berestetika **Exploded Teardown** (Studio Packshot Disassembly) untuk mikrokontroler legendaris **ESP32** (ESP-WROOM-32).  
Format: Vertical 9:16 (1080×1920 @ 24 fps).  
Durasi: 48.00s (1152 frames @ 24fps).  
BPM: 96 (1 beat = 0.625s, 1 bar = 2.5s).  
Subjek: ESP-WROOM-32 & ESP32-D0WD-V3 (Espressif Systems).

---

## 1. Struktur & Alur Naratif

Film ini menggunakan tata bahasa baku **Exploded Teardown** Lemo-Opuscar dengan sentuhan hook pembuka yang kuat:

1. **Touch & Hook (0.0s – 8.0s):**  
   - Kamera grazing macro menyusuri permukaan logam pelindung RF shield can dengan ukiran teks laser *ESP-WROOM-32*, FCC ID, dan logo Espressif.  
   - Narasi hook: *"Microcontroller tiga dolar yang menggerakkan jutaan perangkat IoT di seluruh dunia. Kenapa ESP32 begitu sakti? Mari kita bongkar lapis demi lapis."*
2. **The Layer Separation / Opening (8.0s – 16.0s):**  
   - Hening sejenak (*digital zero silence*).  
   - Pelindung logam RF Shield Can terangkat vertikal di sumbu-Z setinggi 120 mm dengan desisan udara halus.  
   - Garis leader tipis oranye mendarat di tutup logam:  
     `01 / RF SHIELD CAN · 0.2 mm NICKEL-PLATED STEEL · 2.4 GHz EMI ISOLATION`.
3. **Macro Dive ke Jantung Silikon (16.0s – 26.0s):**  
   - Kamera menukik tajam (*macro dive*) ke atas permukaan sirkuit PCB yang berkilau.  
   - Lampu studio fokus ke chip silikon utama:  
     - `02 / ESP32-D0WD-V3 · DUAL-CORE XTENSA LX6 @ 240 MHz · WI-FI & BLE`  
     - `03 / WINBOND 25Q32 · 4 MB QSPI FLASH MEMORY @ 80 MHz`  
     - `04 / 40.000 MHz XTAL · PRECISION CLOCK OSCILLATOR`  
   - Garis leader mendarat tepat pada masing-masing bodi IC dengan titik anchor bercahaya oranye.
4. **Substrat PCB & Antena MIFA (26.0s – 35.0s):**  
   - Kamera bergeser ke tepi atas modul. Garis tembaga antena meandered inverted-F (MIFA) menyala dengan denyut sinyal frekuensi 2.4 GHz.  
   - Tepi samping menampilkan 38 castellation pads berjarak 1.27 mm yang terhubung ke pin header carrier board.  
   - Leader: `05 / PCB ANTENNA · MEANDERED INVERTED-F · 2.4 GHz RESONANCE`.
5. **The Snap Closing & Mechanical Thud (35.0s – 42.0s):**  
   - Kamera menarik mundur (*fast pull back*).  
   - Seluruh lapisan (komponen, IC, pelindung RF shield can) menutup kembali secara presisi ke posisi semula dengan dentuman mekanis solid (*mechanical thud*).
6. **Dimensions Drawn on Object & Outro (42.0s – 48.0s):**  
   - Garis dimensi teknik berwarna oranye teknis tergambar langsung di atas modul dalam perspektif 3D:  
     - Panjang: `25.5 mm`  
     - Lebar: `18.0 mm`  
     - Ketebalan: `3.1 mm`  
   - Subtitel & outro: *"Cek datasheet ESP32 di espressif.com. Sebentar, paham kan sekarang?"*

---

## 2. Palet & Material Rendering

- **Latar:** Seamless sweep abu-abu gelap grafit (`#34363A` $\rightarrow$ `#0D0E10`) dengan bayangan kontak lembut (*soft ambient occlusion shadow*).
- **Logam Pelindung:** *Nickel-plated steel* dengan kilau specular halus (roughness 0.35, metalness 0.95) dengan ukiran teks laser abu-abu.
- **Papan PCB:** FR-4 matte black/deep green mask dengan jalur tembaga keemasan (*gold ENIG pads*) dan silkscreen putih presisi.
- **Silikon IC:** Epoxy resin molding QFN-48 matte black dengan tulisan silkscreen mikro.
- **Garis Pengukur & Aksen:** Safety Orange (`#FF6B3D`) untuk titik anchor, nomor indeks `01`–`05`, dan garis dimensi perspektif.
- **Tinta Teks Antarmuka:** Putih hangat `#F1EFE9` (Inter 600 untuk nama, JetBrains Mono untuk angka dan dimensi).

---

## 3. Audio & Musik

- **Musik:** 96 BPM minimalis tuned mallets (marimba, vibraphone, glockenspiel) dengan pulsa bass analog hangat.
- **Foley:**
  - Desisan udara saat lapisan terangkat (*airy lift swoosh*).
  - Denting logam inharmonic (*metallic ping*) saat pelindung terangkat.
  - Tik tajam saat garis leader mendarat di chip (*lead tick*).
  - Dentuman mekanis saat seluruh modul menutup kembali (*solid mechanical thud*).
- **Mastering:** EBU R128 (-14.0 LUFS, True Peak $\le -1.0\text{ dBFS}$).
