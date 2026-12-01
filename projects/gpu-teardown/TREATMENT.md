# TREATMENT: Membongkar GPU NVIDIA (NVIDIA RTX GPU Teardown)

Exploded Teardown style short film in vertical 9:16 format (1080×1920) for *Sebentar, Paham.*

---

## 1. Candidate Structures & Selected Direction

1. **Option A (Signal Flow):** Follow an electric signal from the PCIe connector up through VRM, GPU die, memory, and out to the HDMI display port. *(Too linear, leaves cooling system disconnected).*
2. **Option B (Thermal Dissipation):** Trace heat generation from the silicon die outward through copper vapor chamber, fins, and fans. *(Focused heavily on physics, skips circuit component details).*
3. **Option C (Layered Mechanical Teardown & Macro Inspection — Selected):**
   - The assembled GPU floats in silence on graphite ground.
   - Separation: 5 physical layers lift along Y/Z-axis in a synchronized cascade (Shroud & Fans -> Dual Heatsink & Vapor Chamber -> Die-cast Midplate Armor -> 14-Layer PCB -> Metal Backplate).
   - Macro dive 1: The Silicon Die (AD102 Ada Lovelace, 608 mm², 76.3 Billion transistors).
   - Macro dive 2: The Memory Array & VRM (12x Micron GDDR6X 24 GB + 24-Phase DrMOS VRM).
   - Closing: Layers snap back together with crisp mechanical clicks.
   - Dimension callouts: Engineering lines measure 304 mm length, 137 mm width, 61 mm 3-slot thickness.
   - Ending punchline: Clean bookend into technical signature.

*Why Option C?* It fits the pure essence of *Exploded Teardown*—treating consumer tech like precision aerospace engineering, where every layer and part number is grounded in real hardware specifications.

---

## 2. Logline & Arc

- **Logline:** Di balik bobot berat dan bodi bongsor sebuah kartu grafis modern, lima lapisan presisi bekerja sama menjinakkan panas dan memproses miliaran komputasi grafis per detik.
- **Setup:** GPU RTX berputar elegan di studio packshot gelap.
- **Turn:** Seluruh bodi terurai ke udara, mengungkap ruang uap tembaga, pelat pelindung, dan silikon monster AD102.
- **Ending:** Semua komponen terkunci kembali ke posisinya dengan dimensi presisi 304 × 137 × 61 mm.

---

## 3. Benchmark

- **What to Learn:**
  - Pacing of hardware launch exploded-view videos (e.g. Apple M-series / Nvidia Founders Edition keynotes).
  - Clean engineering aesthetics: leader lines with circular anchors, perspective-aligned dimension ticks, monospaced typography for specs.
  - Mechanical foley: air swooshes during lift, metallic pings, crisp part docking clicks.
- **What Not to Take:**
  - Do not use commercial logos or trademark emblems on die/silkscreen.
  - No synthetic 3D clutter or exaggerated sci-fi neon holograms. Keep neutral studio PBR lighting.

---

## 4. Shot List & Camera Grammar

| Shot | Framing | Angle | Camera Move | Dur | Rationale |
|---|---|---|---|---|---|
| **S1** | Medium Wide | High 3/4 front | Slow orbit (12° -> 28°) | 4.5s | Establish the complete GPU silhouette, weight, and sleek finish. |
| **S2** | Wide Exploded | Side 3/4 elevation | Orbit + climb through stack | 7.5s | The 5 layers separate cleanly; leader lines identify each subsystem. |
| **S3** | Macro Insert | Low 45° grazing | Macro dive into Vapor Chamber | 6.0s | Reveal nickel-plated copper base and composite heatpipes. |
| **S4** | Extreme Macro | Top-down perpendicular | Push into AD102 Die & GDDR6X | 8.0s | Hero shot: 76.3B transistor silicon core and surrounding VRAM chips. |
| **S5** | Macro Glide | 30° oblique angle | Dolly across 24-Phase VRM | 6.0s | Power delivery: DrMOS stages, alloy chokes, and solid capacitors. |
| **S6** | Wide Return | High 3/4 back-to-front | Rapid pull back & snap assembly | 5.0s | Components reassemble; mechanical landing response. |
| **S7** | Engineering Wide | Isometric profile | Drift while dimensions draw | 6.0s | Perspective dimension lines (304 mm, 137 mm, 61 mm) and final lock. |

Total runtime: ~43.0s (BPM 96, 4/4 grid).

---

## 5. Beat Sheet & Timing

- **0.0s – 4.0s (Bar 1–2):** Intro & Hook. Kartu grafis berputar di studio packshot.
- **4.0s – 11.5s (Bar 3–5):** The Big Separation. Shroud, Heatsink, Midplate, PCB, dan Backplate terangkat. Label 01–05 muncul di kolom kanan/kiri.
- **11.5s – 17.5s (Bar 6–7):** Thermal Inspection. Kamera meluncur ke ruang uap tembaga (Vapor Chamber) & heatpipe.
- **17.5s – 25.5s (Bar 8–10):** The Core. Macro close-up die AD102 dan 12 chip Micron GDDR6X.
- **25.5s – 31.5s (Bar 11–13):** Power Delivery. VRM 24 fase dan soket 12VHPWR.
- **31.5s – 36.5s (Bar 14–15):** Snap Reassembly. Komponen menyatu kembali dengan presisi.
- **36.5s – 43.0s (Bar 16–18):** Dimensions & Outro. Dimensi teknis terproyeksi, kartu terkunci, closing punchline.

---

## 6. Sound Design & Audio Palette

- **Ambience:** Low electrical room hum (-38 dBFS) with slight studio air tone.
- **Instruments:** Tuned mallets (wooden marimba, dry vibraphone) playing a steady rhythmic pulse at 96 BPM.
- **Foley:**
  - Air swooshes on layer expansion.
  - Delicate metallic clicks (`ting`, `click`) when parts hit their apex.
  - Solid mechanical `thud-snap` when reassembling.
  - Pen scratch / digital tick when leader lines and dimension arrows draw.
- **Mastering Target:** EBU R128 (-14 LUFS integrated, True Peak < -1.0 dBFS).

---

## 7. Safe Zone & Typography

- **Canvas:** 1080 × 1920 px (9:16 vertical).
- **Social Media Safe Area:** Bottom 440 px ($y \ge 1480$) reserved for TikTok/Reels UI.
- **Subtitles:** Centered at $y = 1420\text{ px}$, font size 36 px (Inter/Noto Sans), max width 920 px, soft drop shadow.
- **Callout Labels:**
  - Indices: JetBrains Mono, 16 px, accent orange `#ff6b3d`.
  - Titles: Clean Sans 28 px, warm white `#f1efe9`.
  - Specs: JetBrains Mono 18 px, dimmed white `#a4a7ae`.
