# TREATMENT: net-merge (rohit267/net-merge)
**Style:** Dark Tech Keynote (`dark-keynote`)  
**Channel:** Sebentar, Paham.  
**Topic:** Menggabungkan Wi-Fi, Kabel LAN, dan Hotspot HP secara Lokal Tanpa Server (`github.com/rohit267/net-merge`)  
**Format:** Vertical 9:16 (1080×1920 @ 24 fps, 42.5s)  
**Palette:** Near-black `#08090C`, Hairline grid `#161922`, Electric Lime `#B7F34A`, Wi-Fi Magenta `#C084FC`, LAN Cyan `#38BDF8`, Hotspot Amber `#FBBF24`, Warning Red `#FF4B4B`.  

---

## 1. Logline
Punya tiga jalur internet tapi cuma satu yang jalan? Tool open-source `rohit267/net-merge` membuktikan bahwa Wi-Fi, kabel LAN, dan hotspot HP bisa digabungkan secara lokal menjadi satu koneksi super kencang tanpa perlu sewa server atau VPN.

---

## 2. 6-Beat Shot List

### Beat 1: The Three Idle Links (0.0 – 5.0s)
- **Visual:** Panggung keynote gelap dengan terminal minimalis dan tiga kartu interface berjajar rapi di atas hairline grid:
  - `[WLAN0]` Wi-Fi 6 (5 GHz)
  - `[ETH0]` Gigabit LAN (Kabel)
  - `[USB0]` 5G Mobile Hotspot (Tether)
- **Narration (v1):** *"Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung gimana caranya biar semuanya jalan barengan?"*
- **Toast Subtitle:** `Punya Wi-Fi, kabel LAN, dan hotspot HP, tapi bingung cara pakainya barengan?`

### Beat 2: The OS Bottleneck Trap (5.0 – 12.5s)
- **Visual:** Diagram alur paket data OS. Windows default gateway hanya memilih satu koneksi (LAN). Kartu Wi-Fi dan Hotspot meredup menjadi abu-abu dengan badge merah `[IDLE: ROUTE IGNORED]`. Pipa sempit mengalami kemacetan packet queue.
- **Narration (v2):** *"Biasanya sistem operasi cuma memakai satu koneksi saja. Jalur lainnya cuma menganggur karena aturan default routing."*
- **Toast Subtitle:** `Biasanya OS cuma pakai satu koneksi. Jalur lain menganggur karena aturan routing.`

### Beat 3: The Reveal — rohit267 / net-merge (12.5 – 20.0s)
- **Visual:** Digital zero freeze pada $t = 12.5\text{s}$. Layar gelap total selama 0.5s. Muncul sapuan laser Electric Lime membentang. Menampilkan GitHub Card resmi:
  - Header: `github.com/rohit267/net-merge`
  - Badges: `[OPEN SOURCE]` `[LOCAL TUN/WINTUN]` `[NO SERVER / NO VPN]`
- **Narration (v3):** *"Kenalkan: net-merge, tool open-source karya rohit267 di GitHub yang menggabungkan semua koneksi internet kamu secara lokal."*
- **Toast Subtitle:** `Kenalkan: net-merge dari rohit267 di GitHub. Menggabungkan semua koneksi secara lokal.`

### Beat 4: Virtual Adapter Architecture (20.0 – 28.0s)
- **Visual:** Animasi arsitektur Wintun virtual adapter. Ribuan paket koneksi multi-thread dialirkan secara round-robin / bandwidth-weighted ke 3 kabel bercahaya: Cyan (LAN), Magenta (Wi-Fi), Amber (Hotspot). Ketiganya menyatu ke dalam satu pipa besar berkecepatan tinggi.
- **Narration (v4):** *"Tanpa perlu sewa server atau VPN, net-merge membuat virtual adapter yang membagi beban koneksi ke Wi-Fi, LAN, dan hotspot sekaligus."*
- **Toast Subtitle:** `Tanpa sewa server atau VPN, net-merge membuat virtual adapter pembagi beban koneksi.`

### Beat 5: Lone Giant Stat (28.0 – 35.0s)
- **Visual:** Layar gelap ultra-fokus. Digit ticker berputar cepat dan mengunci:
  - Stat Raksasa: `120 Mbps`
  - Label: `AGGREGATED THROUGHPUT (MULTI-STREAM)`
  - Substat: `3 PIPES → 1 TRUNK` • `0ms REDUNDANCY`
- **Narration (v5):** *"Hasilnya: download multi-connection seperti Steam, IDM, atau torrent langsung ngebut dengan kecepatan akumulasi penuh!"*
- **Toast Subtitle:** `Hasilnya: download Steam, IDM, atau torrent langsung ngebut akumulasi penuh!`

### Beat 6: Outro & Resolution (35.0 – 42.5s)
- **Visual:** Kartu rangkuman fitur: kompatibel Windows, Mac, Linux, Android. GitHub release tag `v0.x`. Logo resmi *Sebentar, Paham.* dengan kilatan aksen Electric Lime.
- **Narration (v6):** *"Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?"*
- **Toast Subtitle:** `Tinggal install lewat GitHub rohit267/net-merge. Sebentar, paham kan sekarang?`
