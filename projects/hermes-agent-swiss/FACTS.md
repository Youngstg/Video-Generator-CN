# FACTS: Hermes Agent (Nous Research)

## 1. Gambaran Umum
- **Nama Proyek:** Hermes Agent (`NousResearch/hermes-agent`)
- **Pengembang:** Nous Research (Open-Source, lisensi MIT)
- **Konsep Utama:** Agen AI pribadi otonom dan *self-hosted* yang dirancang untuk hidup di infrastruktur pengguna dan terus berkembang (*learning loop*) seiring pemakaian—berbeda dari chatbot *stateless* di tab browser atau kopilot yang terkunci di satu IDE.

---

## 2. Empat Pilar Arsitektur Utama

### 01 — Self-Improving Learning Loop (`skills/`)
- Menggunakan standar terbuka modul skill (`agentskills.io`, folder berisi `SKILL.md`).
- Ketika menyelesaikan tugas rekayasa atau debugging yang kompleks, Hermes dapat mengekstrak alur kerja tersebut menjadi *reusable skill* baru dan memperbaikinya secara bertahap.
- Komunitas juga dapat memasang skill dari repositori GitHub dengan `hermes skills install owner/repo`.

### 02 — Transparent Memory & SQLite FTS5 (`~/.hermes/memory/`)
- Menghindari ketergantungan penuh pada *vector database* kotak hitam yang sulit diaudit.
- Menyimpan memori terstruktur dalam berkas Markdown yang terbaca dan dapat diedit langsung oleh manusia (`projects`, `people`, `procedures`, `journals`).
- Dipadukan dengan **SQLite FTS5** (*Full-Text Search* dengan peringkat BM25) untuk penelusuran riwayat percakapan lintas-sesi secara cepat dan presisi.

### 03 — Multi-Platform Persistent Gateway (`hermes gateway`)
- Satu proses *gateway* menghubungkan agen yang sama ke berbagai platform komunikasi sekaligus: **Terminal CLI, Telegram, Discord, Slack, WhatsApp, dan Signal**.
- Memori dan konteks percakapan tetap sinkron tanpa terputus saat pengguna berpindah dari laptop (CLI) ke ponsel (Telegram/Discord).

### 04 — Model Agnostic & Autonomous Execution (`hermes setup`)
- **Bebas Vendor (Model-Agnostic):** Mendukung model cloud maupun lokal—termasuk Claude, OpenAI, model cepat via OpenRouter, hingga model lokal privat melalui `llama.cpp`.
- **Eksekusi Otonom 24/7:** Dilengkapi *toolset* terminal sandbox, pengeditan file, otomasi browser, serta penjadwalan **cron** untuk pemantauan server, review PR GitHub, dan ringkasan log harian.
