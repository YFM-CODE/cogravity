# Keputusan Desain, Alur, & Tracking Fitur — Cogravity (Agen)

Dokumen ini menjadi catatan resmi setiap keputusan, alur, dan konfirmasi pengguna agar seluruh arah produk dan fitur selalu ter-track.

> **Aturan Kerja Utama & Protokol Konfirmasi:**
> 1. Desain di **Google Stitch** (`cogravity`) hanya berfungsi sebagai **referensi awal**, bukan acuan kaku.
> 2. **Wajib kirim response konfirmasi terlebih dahulu sebelum penerapan kode** (mencakup ringkasan alur, layout/bentuk UI, komponen yang disentuh, serta pertanyaan singkat bila masih ada pilihan terbuka) — **jangan langsung menerapkan sebelum disetujui pengguna**.
> 3. Setiap kemauan, preferensi, keputusan desain, koreksi, dan fakta domain baru dari pengguna **wajib langsung dicatat otomatis di dokumen ini** tanpa harus diminta pengguna mengatakan *"catat"*.
> 4. **Wajib tampilkan rencana pesan commit terlebih dahulu untuk dikonfirmasi/diedit pengguna sebelum menjalankan `git commit`**, dengan pemisahan commit per topik/modul yang rapi.
> 5. **Wajib responsif & ramah sentuhan (*touch-friendly*, mobile-first):** Setiap halaman baru dan komponen UI tidak boleh mengandalkan *hover* semata. Semua aksi yang memakai *hover* di desktop (lonceng notifikasi, kartu profil, sidebar, menu titik tiga `...`, dsb.) harus selalu bisa diakses dengan **tap/klik** dan nyaman disentuh jari di layar ponsel/tablet.
> 6. Selalu patuhi standar arsitektur `.agents/skills/standardisasi-laravel/SKILL.md` dan verifikasi nyata sebelum menyatakan selesai.

---

## Status Tracking Fitur

| Modul / Halaman | Rute | Status | Keterangan |
| :--- | :--- | :--- | :--- |
| **Pondasi Monorepo (Opsi C)** | — | Selesai (`738e263`) | Laravel 13.49, PHP 8.5.8, Inertia v3, React 19 TS, Tailwind v4, FastAPI Python 3.15 (`google-genai`), PostgreSQL 18.7 portabel di `D:\`, Docker Compose + Caddy |
| **Koneksi Gemini AI Live** | `POST /agent/run` | Selesai (`bf12bb0`, `5e1687a`) | Menggunakan `gemini-3.5-flash-lite` dengan `_GeminiOutputSchema` (tanpa `additionalProperties`) |
| **Halaman Welcome** | `/` | Selesai (`7039fc9`) | Adaptasi referensi Stitch `WelcomeCogravity.html` (Obsidian + Cream + 6 foto asli) |
| **Halaman Chat Agen (v1)** | `/agen` | Selesai (`fee4c7f`) | Full-stack PostgreSQL + FastAPI + Popover Notifikasi HITL |
| **Penyempurnaan Chat Agen (v2)** | `/agen` | Selesai | Sidebar hover-expand (Pilihan B), tanpa label sub-agen, mata mengikuti kursor, gaya ChatGPT/Gemini, & drawer edit Draf Approval Gate (`PATCH /agen/draf/{id}/edit`) |
| **Halaman Tim Agen (Sub-Agen)** | `/tim-agen` | Belum dimulai | Tempat chat langsung ke sub-agen spesifik (CFO, Agronomi, Gudang, WA) |
| **Autentikasi 2 Peran** | `/masuk`, `/daftar` | Belum dimulai | `pemilik_lahan` & `pekerja_lapangan` + pemetaan nomor WhatsApp |

---

## Keputusan Terkonfirmasi — Penyempurnaan Halaman `/agen` (v2)

Dikonfirmasi pengguna pada **2026-12-26**:

### 1. Alur & Peran Agen
- Halaman `/agen` adalah **chat utama (Master)** yang menangani seluruh koordinasi ke sub-agen secara otomatis di balik layar.
- **Hilangkan** seluruh pilihan, chip filter, maupun label `Agen Master`, `Agen CFO`, `Agen Agronomi`, `Agen Gudang`, dan `Agen WA` dari halaman `/agen`.
- Jika pengguna ingin mengobrol langsung dengan agen spesifik/sub-agen, itu diarahkan ke halaman **Tim Agen** (dibuat pada tahap berikutnya).
- Kolom `peran_agen` di basis data tetap dipertahankan untuk kompatibilitas modul Tim Agen nanti, namun dari `/agen` selalu diproses sebagai `master`.

### 2. Alur Approval Gate (Human-in-the-Loop)
- Tambahkan **laci kanan (drawer)** khusus saat meninjau Draf Approval Gate.
- Pemilik lahan dapat:
  1. **Melihat pratinjau** lengkap draf (`kategori`, `judul`, `ringkasan`, dan tabel parameter `spesifikasi`).
  2. **Mengedit isi draf langsung** (`judul`, `kategori`, `ringkasan`, dan nilai spesifikasi) lalu menyimpan perubahan sebelum diputuskan.
  3. **Menyetujui** atau **Menghapus/Mengarsipkan** draf tersebut secara permanen (`DB::transaction()`).
- Lonceng Notifikasi di header kanan atas tetap tersedia sebagai pintu masuk cepat menuju daftar draf menunggu/arsip dan membuka draf ke laci kanan.

### 3. Layout & Navigasi
- **3 kolom tetap** di desktop: `Sidebar Obsidian` + `Riwayat Obrolan` + `Ruang Chat`, **plus laci kanan (drawer)** yang muncul meluncur saat meninjau/mengedit Draf Approval Gate.
- **Sidebar Obsidian default mengecil (*collapsed*, `76px` ikon saja)** agar ruang chat lebih lega; saat kursor masuk ke area sidebar (**hover**), seluruh panel sidebar otomatis melebar mulus (`76px` → `256px`) sebagai **overlay** (Pilihan B) tanpa menggeser panggung chat. Tersedia juga tombol pin jika ingin dikunci terbuka.

### 4. Visual, Warna, & Maskot Interaktif
- **Palet warna tetap:** Sidebar Obsidian (`#0B0F0E`), panggung Cream (`#F7F5EF`), aksen Hijau (`#16A34A` / `#10B981`).
- **Mata maskot Agen mengikuti arah kursor mouse** secara halus (pupil bergerak di dalam bola mata dengan pembatasan radius *clamp* agar tetap natural dan tidak keluar dari mata).
- **Gaya percakapan fokus 1 kolom ala ChatGPT / Gemini:**
  - Pesan **pengguna**: gelembung ringkas di kanan (`bg-obsidian text-white`).
  - Respons **agen**: teks bersih langsung di atas panggung Cream (tanpa kotak putih tebal bershadow berlebihan), dengan ringkasan parameter dan kartu draf kompak hanya ketika ada data terstruktur / usulan Approval Gate.

### 5. Penyempurnaan Interaksi Header & Riwayat Obrolan (v2.1 — 2026-12-26)
- **Ikon Lonceng Notifikasi (hover):** Saat kursor di-hover ke ikon lonceng, card Notifikasi Approval Gate langsung muncul (dengan jeda kecil saat kursor berpindah masuk ke card agar tidak langsung tertutup).
- **Ikon Profil (hover):** Saat kursor di-hover ke ikon profil di header, muncul card ringkasan akun (`Kebun Nusantara · Pemilik Lahan`) beserta pintasan cepat.
- **Header tanpa pill/oval di samping `Chat Agen`:** Ganti label oval `Obrolan Baru` / `Revisi Draf Aktif` menjadi teks biasa yang bersih (`Obrolan Baru`).
- **Menu Titik Tiga (`...`) pada Riwayat Obrolan:** Setiap item obrolan memiliki menu aksi **Edit judul**, **Pin / Lepas Pin** (`disematkan`), dan **Hapus** (soft delete).
- **Pola URL (Opsi C — 2026-12-26):** `GET /agen` selalu membuka **Obrolan Baru** (tanpa `?mode=baru`), sedangkan membuka riwayat obrolan menggunakan `GET /agen?sesi={id}`.
- **Nama Kebun/Lahan Bersifat Dinamis (2026-12-26):** Identitas resmi platform adalah **Agen Cogravity**. `Kebun Nusantara` dan `Lahan 1` bukan nama tetap platform, melainkan contoh nama kebun/lahan milik pengguna saat registrasi. Agen AI tidak boleh meng-*hardcode* `Kebun Nusantara`/`Lahan 1` di prompt maupun fallback; gunakan konteks dinamis sesuai akun pengguna (atau kalimat netral *"lahan/kebun Anda"* bila belum ada konteks).

---

## Backlog Terjadwal (Temuan Audit `ponytail-audit` — 2026-12-26)

Temuan **#1–#5, #7–#11, dan #13** telah diperbaiki dan diverifikasi (21/21 PHPUnit tests pass, `tsc --noEmit`, `vite build`, dan `pint --test` lulus). Dua item berikut sengaja dicatat untuk dikerjakan pada fase berikutnya:

| ID | Item | Status | Rencana Fase |
| :--- | :--- | :--- | :--- |
| **#6** | **Autentikasi & cek kepemilikan `id_user` pada `/agen/*`** (`routes/web.php`, `ChatAgenController.php`) | Belum dikerjakan | Wajib diaktifkan bersamaan dengan modul **Autentikasi 2 Peran** (`/masuk`, `/daftar`) sebelum rilis/deploy publik |
| **#12** | **Pencarian riwayat obrolan ke server** (`RiwayatObrolanPanel.tsx`, `QueryFilterHelper`) | Belum dikerjakan | Saat ini memakai filter judul sisi klien (maks. 30 sesi). Sambungkan ke query backend (`?search=`) dengan debounce ketika jumlah obrolan sudah > 30 agar ikut mencari ke isi pesan |
