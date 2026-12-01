# Established Preferences and Editorial Precedence

Use this document as the series' core editorial memory and golden standard. The latest explicit user request overrides these defaults.

| Decision | Established Direction |
|---|---|
| **Content** | One useful, surprising fact with deep technical background and an intuitive mechanism. The user strictly rejected dense seven-fact lists and rushed delivery. |
| **Identity** | “SEBENTAR, PAHAM.” Warm pastel editorial motion; preserve a coherent visual identity while drawing a brand-new recognizable subject each time. |
| **The Hit Formula** | Grounded in the series' top viral hits (**"Cabut Router 10 Detik"** and **"Password Sama Hash Berbeda"**): Relatable Everyday Paradox Hook + Physical Real-World Metaphor + Genuine Deep-Tech "Aha!" Mechanism + Object Anatomy Visuals + Warm Punchy Resolution. |
| **Visual Philosophy** | **Show the actual subject** (cutaways of routers, capacitors, chips, matrix grids, blender hash, cables). Never fall back to generic text boxes or desktop presentation slides. One focal hero object (width 500–700 px) per scene. |
| **Anti-AI Slop** | **Strictly no generic pulsing dots / fake 'LIVE' circles.** Avoid meaningless glowing orbs, decorative radar pulses, or cheesy AI-generated slop. Every visual element must depict real hardware, schematics, pinouts, or technical UI with functional precision. |
| **Pre-Delivery Inspection** | **Mandatory frame-by-frame extraction.** Extract keyframes from all 7 scenes via FFmpeg before delivery to verify zero text overflow, zero badge collision, and clean typography. |
| **Typography & Legibility** | **Mobile-First Hard Floor:** Headers 68–88 px, subtitles 55 px, educational titles/labels 32–44 px, chips/badges 26–32 px. **Absolute floor is 24 px**. Strictly forbid desktop micro-fonts (9–18 px). Text must never touch or leave its container; mandatory ≥ 20–30 px padding. |
| **Brevity on Screen** | **Budget the words, not the pixels.** Visual cards contain only punchy badges (2–4 words per chip). The spoken audio narration tells the story; the visual validates the mechanism instantly. |
| **Language & Script** | Relaxed, conversational Indonesian; preserve technical English terms naturally (NAT table, capacitor, salt, hash, volatile RAM, reverse proxy, PMIC, bufferbloat). Avoid awkward literal translations. |
| **Pace & Rhythm** | 7 connected beats (Hook, Background, Analogy, Mechanism, Consequence, Caveat, Ending). Speech must breathe; never speed up narration just to compress an overlong script. Ideal speech duration: 70–90 seconds. |
| **Voice & Delivery** | Single-take Gemini TTS generation (`gemini-3.8-flash-tts`), followed by single-pass forced alignment and splitting. Spends 1 API request per episode instead of burning 7 requests. Expressive, curious opening, engaged middle, and a noticeably warmer, slightly slower, resolved cadence for the ending ("Sekarang kamu paham!"). |
| **Mechanism Scene** | Beat 4 (the central mechanism) must use `mood: "dark"` (Dark Mode cybernetic/hardware cutaway) to reset the viewer's visual attention at the video's midpoint. |
| **Timeline Bar** | Removed. No progress bar in current and future videos. |
| **Topic Blacklist** | Check [topic-blacklist.md](topic-blacklist.md) before proposing topics. Strictly avoid rejected hardware/gadget trivia (OLED burn-in, battery 80% limit, fiber optic bending, fan burst 2s, water on screen, headset jack jitter). Focus on software, OS, network, protocol, data structures, and computer science paradoxes. |
| **Default Delivery** | Deliver **only a 9:16 vertical MP4 (1080×1920 at 30 fps) and one clean narration WAV** to `c:\Generate Video\OUTPUT_VIDEO_FINAL`. Video contains full mix (voice, music, SFX); WAV contains timeline-aligned voice only. Keep internal documents (scripts, SRT, research, drafts) internal. |

---

## The Hit Formula: "Router 10 Detik" & "Password Sama Hash Berbeda"

These two episodes represent the peak engagement benchmark for *Sebentar, Paham.* Every new episode should be evaluated against the narrative and visual mechanics that made these videos hit so strongly.

### Case Study 1: Episode 17 — "Cabut Router 10 Detik"
- **The Hook:** *"Tiap kali internet rumah ngadat, resep sakti keluarga selalu sama: cabut adaptor router, tunggu sepuluh detik, lalu colok lagi. Kenapa ritual ini selalu ampuh?"*
  - *Why it worked:* It takes a universal household habit that everyone has done, frames it as a "ritual sakti keluarga", and immediately triggers intense curiosity: *Why 10 seconds? Why not 1 second?*
- **The Hardware Reality:** Router is not a dumb plastic cable box, but an independent mini-computer with its own CPU and volatile RAM working 24/7.
- **The Physical Metaphor:** NAT (Network Address Translation) Table = *Buku tamu reservasi restoran/hotel super padat*. Stale sessions = *Sampah antrean koneksi basi*.
- **The "Aha!" Scientific Truth (Scene 4 & 5):** Inside the PCB circuit sits an electrolytic capacitor storing electrical charge. It takes exactly ~10 seconds for the charge to drain from 12V down to 0V. If plugged back in after only 2 seconds, residual charge keeps volatile RAM active and corrupt session data remains stuck!
- **The Visual Hero:** Physical cutaway of the router, showing the PCB board, chip, capacitor with voltage drain curve ($12\text{V} \to 0\text{V}$), stopwatch countdown, and fresh green Wi-Fi waves.
- **The Punchy Resolution:** *"Cabut sepuluh detik bukan mitos, tapi cuci otak total untuk membuang ribuan antrean macet. Internet ngebut lagi, sekarang kamu paham!"*

### Case Study 2: Episode 09 — "Password Sama Hash Berbeda" (Cryptographic Salt)
- **The Hook:** *"Dua orang pakai password yang persis sama: kucing123. Tapi pas dicek di database server, deretan kode hash-nya berbeda total 100%! Komputernya yang rusak, atau ada trik rahasia?"*
  - *Why it worked:* A counter-intuitive paradox. Deterministic math should yield identical hashes, so a total mismatch sounds impossible.
- **The Physical Metaphor:** Hashing = *Mesin blender bumbu satu arah*. Salt = *Taburan garam bumbu dapur acak yang unik*.
- **The Threat / Dark Scene:** Rainbow Table = *Buku contekan contekan hacker yang berisi miliaran hash password populer*. Tanpa Salt, hacker bisa membobol jutaan akun sekaligus dalam hitungan detik.
- **The "Aha!" Scientific Truth:** Server otomatis menambahkan deretan string acak unik (Salt 16-byte) ke password sebelum di-blender ke fungsi hash (bcrypt/Argon2/SHA). Karena bumbu garam tiap user berbeda, hasil hash selalu unik, membuat Rainbow Table hacker lumpuh total.
- **The Visual Hero:** Mesin penggiling/blender transparan, garam acak berkilau yang ditaburkan ke teks password, kode hash acak yang keluar di sisi kanan, dan tabel hacker yang diberi tanda silang merah besar.
- **The Punchy Resolution:** Password sama tetap menghasilkan sidik jari berbeda. Bahkan jika database bocor, password tetap aman.

---

## The 5 Golden Rules of the Hit Formula

To reproduce the viral success of the hit episodes, every approved topic must satisfy these 5 rules:

### 1. The Relatable Paradox Hook (Rule of Intuition)
- **Never open with an academic definition or dry history.** (Avoid: *"Hasyim adalah algoritma satu arah..."* or *"Router adalah perangkat jaringan layer 3..."*).
- **Open with a relatable mystery, contradiction, or daily habit:**
  - An everyday annoyance everyone experiences (copy file 99% macet, HP panas di saku, baterai boros pas paket data).
  - A seemingly impossible paradox (password sama hash beda, sinyal HP bunyi di speaker sebelum dering).
  - A widely believed myth debunked (swipe close aplikasi bikin hemat baterai, charger KW cuma bikin ngecas lama).

### 2. The Physical Real-World Metaphor (Rule of Tangibility)
- Abstract software and networking concepts are invisible to ordinary viewers.
- You **must** anchor every abstract concept to a familiar physical object:
  - *NAT Table* $\to$ Buku tamu reservasi hotel/restoran.
  - *Cryptographic Salt* $\to$ Taburan garam unik pada adonan kue.
  - *Kapasitor Listrik* $\to$ Tangki ember air yang butuh waktu terkuras habis.
  - *Wakelock Android* $\to$ Satpam hotel yang menolak mematikan lampu kamar.
  - *Load Balancer NGINX* $\to$ Polisi lalu lintas di bundaran sibuk.
  - *Docker Container* $\to$ Kotak kargo pelabuhan yang membawa perlengkapan sendiri.

### 3. The Genuine Deep-Tech "Aha!" Mechanism (Rule of Insight)
- Do not dumb down the technology into vague hand-waving. Viewers love *Sebentar, Paham.* because it teaches **real engineering truth**:
  - Name the exact mechanism: *Electrolytic capacitor drain time, NAT connection tracking table, SHA-256 / bcrypt salt, piko-Farad capacitive variance, AC ripple noise, PMIC chip, Linux namespace & cgroups*.
  - Explain the cause-and-effect relationship visually: *Why does X cause Y?*

### 4. Object-Led Anatomy Visuals (Rule of Recognition)
- Draw the recognizable object at **50% to 70% of canvas width**:
  - Show the cross-section, interior circuitry, ports, wires, or concrete UI.
  - Maintain one clear focal hero per scene; avoid scattered postage-stamp icons.
  - Use `mood: "dark"` on Scene 4 (Mechanism) with glowing accent traces or oscilloscope graphs to reset viewer attention.
  - Ensure visible motion or state transition every 2 seconds (signal packets travelling, values changing, countdown ticking).

### 5. Mobile Typography & Punchy Badges (Rule of Legibility)
- A vertical 9:16 video on a phone screen is **not a desktop presentation slide**.
- **Hard typography floor:**
  - Headers: 68–88 px
  - Subtitles: 55 px
  - Object & section badges: 26–36 px
  - **Absolute floor: 24 px** (Strictly no 9–18 px micro-text!).
- **Word Budget:** Max 2–4 words per badge/chip. No paragraphs inside cards.
- **Zero Overflow:** All text must be verified inside its bounding container with at least 20–30 px padding on all sides.
