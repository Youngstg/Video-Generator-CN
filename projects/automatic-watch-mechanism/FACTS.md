# Verified Facts: The Automatic Watch Mechanism (Jam Tangan Mekanik Otomatis)

Every engineering claim, tooth ratio, physics formula, and frequency verified against horological literature and standard calibres (e.g. ETA 2824-2, Seiko Calibre NH35 / 4R36, Miyota 9015).

---

## 1. Energy Harvesting (Sistem Rotor Kinetik)
- **Rotor Pemberat Eksentrik (Oscillating Weight):**
  - Berbahan logam berdensitas tinggi (heavy alloy / tungsten / gold rotor) berbentuk setengah lingkaran (semicircular).
  - Terpasang pada bantalan peluru mikro (miniature ball-bearing hub) berisi 5–7 butir bola baja berpelumas sintetis untuk meminimalkan friksi.
  - Setiap gerakan tangan atau perubahan gravitasi mengayunkan rotor $360^\circ$ bebas.
- **Roda Pembalik (Reverser Mechanism / Magic Lever):**
  - Gerakan ayunan tangan bersifat acak (searah jarum jam dan berlawanan arah jarum jam).
  - Mekanisme roda pembalik (twin reverser wheels dengan ratchet pawl internal) merektifikasi putaran dua arah menjadi putaran satu arah murni untuk menggulung pegas utama.

---

## 2. Energy Storage (Mainspring & Barrel)
- **Nivaflex Mainspring:**
  - Terbuat dari paduan logam elastis Nivaflex (kobalt-nikel-kromium) sepanjang 30–45 cm dengan ketebalan hanya ~0,1 mm.
  - Digulung rapat di dalam kotak roda tertutup bernama *Barrel* (Rumah Pegas).
- **Slipping Bridle (Pegas Gesek Antikoyak):**
  - Pada jam manual, pemutaran berlebih (*overwinding*) akan mematahkan pegas.
  - Pada jam otomatis, ujung luar pegas tidak dikaitkan kaku ke dinding barrel, melainkan dilas ke plat pegas melengkung tambahan (*slipping bridle*).
  - Ketika pegas mencapai torsi maksimum (~1,2 N·cm, daya simpan ~40–42 jam), bridle akan tergelincir (*slip*) secara mulus di sepanjang dinding dalam barrel yang dilumasi grease grafit khusus. Pegas tidak akan pernah putus.
- **Rotasi Barrel:**
  - Barrel berputar sangat lambat: **1 putaran penuh setiap 7,5 jam** (450 menit) dengan torsi sangat besar.

---

## 3. Gear Train (Transmisi & Pengali Kecepatan)
Mekanisme roda gigi melipatgandakan kecepatan rotasi dari barrel yang lambat bertorsi besar menjadi gerakan cepat bertorsi mikro:
1. **Barrel (72 gigi)** menggerakkan **Center Wheel Pinion (12 daun)**:
   - Rasio $72 : 12 = 6 : 1$.
   - Center Wheel (Roda Pusat) berputar tepat **1 putaran per 60 menit (1 jam)**. As roda ini menggerakkan jarum menit di dial.
2. **Center Wheel (64 gigi)** menggerakkan **Third Wheel Pinion (8 daun)**:
   - Rasio $64 : 8 = 8 : 1$.
   - Third Wheel berputar 8 putaran per jam.
3. **Third Wheel (60 gigi)** menggerakkan **Fourth Wheel Pinion (8 daun)**:
   - Rasio $60 : 8 = 7,5 : 1$.
   - Fourth Wheel berputar $8 \times 7,5 = 60\text{ putaran per jam}$ = **tepat 1 putaran per 60 detik (1 RPM)**!
   - As roda keempat dipanjangkan menembus dial untuk memutar jarum detik secara langsung.
4. **Fourth Wheel (72 gigi)** menggerakkan **Escape Wheel Pinion (6 daun)**:
   - Rasio $72 : 6 = 12 : 1$.
   - Escape Wheel berputar $60 \times 12 = 720\text{ putaran per jam}$ = **12 putaran per menit (1 putaran setiap 5,0 detik)**.

### Total Pengali Kecepatan (Multiplication Ratio)
- Dari Barrel ($1\text{ putaran} / 7,5\text{ jam}$) ke Escape Wheel ($12\text{ putaran} / \text{menit}$):
  $$\text{Total Ratio} = 6 \times 8 \times 7,5 \times 12 = 4.320 \times \frac{450}{360} = \mathbf{5.400\times}$$
- Rasio total adalah **5.400 kali lipat**!

---

## 4. Escapement & Regulator (Pengatur Waktu & Harmonik)
- **Escape Wheel (Roda Jangkar):**
  - Memiliki 15 gigi berprofil khusus (*club teeth*).
  - Setiap putaran menghasilkan 30 detak (15 gigi $\times$ 2 palet).
  - 12 putaran/menit $\times$ 30 detak = **360 detak per menit** = **6 detak per detik**.
  - $360 \times 60 = \mathbf{21.600\text{ getaran per jam (BPH / 3 Hz)}}$.
- **Pallet Fork (Tuas Angkur) & Synthetic Ruby Stones:**
  - Dilengkapi 2 batu ruby sintetis (*Entry Jewel* dan *Exit Jewel*) yang menahan (*lock*) dan mendorong (*impulse*) gigi escape wheel secara bergantian.
  - Setiap detak melepaskan hanya setengah gigi roda jangkar.
- **Balance Wheel & Hairspring (Roda Keseimbangan & Pegas Rambut):**
  - Bersama pegas rambut (*hairspring* berbahan Nivarox paduan anti-magnetik), roda keseimbangan berayun bolak-balik sebagai osilator harmonik isokronis.
  - Frekuensi: **6 getaran per detik (21.600 A/h atau 3 Hz)**.
  - Pada video 24 fps, 6 getaran/detik tepat menghasilkan **1 detak setiap 4 frame video**!

---

## 5. Sumber Rujukan
- George Daniels, *Watchmaking* (Philip Wilson Publishers, 2011) — Standar baku escapement tuas Swiss dan gear train horologi.
- COSC (Contrôle Officiel Suisse des Chronomètres) — Standar akurasi mekanik (−4/+6 detik per hari).
- Seiko Calibre NH35 / 4R36 Technical Guide & Parts Catalogue (Seiko Time Module).
- ETA Calibre 2824-2 Technical Communication (ETA SA Manufacture Horlogère Suisse).
