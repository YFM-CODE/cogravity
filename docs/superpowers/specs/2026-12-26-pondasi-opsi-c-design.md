# Desain Pondasi Monorepo Cogravity (Opsi C — Boilerplate & Infrastruktur Murni)

**Tanggal:** 2026-12-26  
**Kompetisi:** Tech League 2026 — Software Development (*"Agentic Era: Human-AI Collaboration in the Digital Economy"*)

## 1. Tujuan & Ruang Lingkup
Membangun pondasi awal monorepo 5 lapis dengan seluruh runtime dan pustaka pada versi stabil terbaru, tanpa membangun autentikasi peran maupun tabel domain pertanian dulu (Opsi C).

### Termasuk dalam Ruang Lingkup
1. **Frontend:** Inertia.js v3 + React 19 (TypeScript) + Tailwind CSS v4 (Vite) pada `backend/`.
2. **Backend Inti & ERP:** Laravel 13.x + Queue Worker (database driver) + paket standar (`inertiajs/inertia-laravel`, `laravel/sanctum`, `spatie/laravel-permission`, `barryvdh/laravel-dompdf`, `maatwebsite/excel`), mengikuti penuh `.agents/skills/standardisasi-laravel/SKILL.md`.
3. **Layanan Agen AI:** FastAPI + Pydantic v2 + SDK `google-genai` pada Python 3.15 (`uv`), menyediakan `GET /health` dan `POST /agent/run` (terproteksi `X-Internal-Token`).
4. **Basis Data & Penyimpanan:** PostgreSQL 18.7 portabel di lokal (`D:` `.tooling/`) dan `postgres:18-alpine` pada Docker Compose, ditambah direktori/volume media bersama (`storage-media` / `media_storage`).
5. **Infrastruktur & Deployment:** `docker-compose.yml`, `Dockerfile` multi-stage, dan `infra/caddy/Caddyfile` untuk GCE VPS di belakang Cloudflare SSL Full (strict).

### Di Luar Ruang Lingkup (Tahap Berikutnya)
- Alur login 2 peran (`pemilik_lahan`, `pekerja_lapangan`) dan pemetaan nomor WhatsApp.
- Skema tabel domain agrikultur (multilahan, jadwal & dosis, stok & PO, arus kas panen, draf pending *approval gate*).

## 2. Keputusan Arsitektur & Adaptasi
- **Hibrida Inertia + `/standardisasi-laravel`:** Seluruh request mengikuti alur `Controller → FormRequest → Interface (flat di app/Interfaces/) → Handler/Service → Repository`. Halaman web mengembalikan `Inertia::render()`, sedangkan `/api/*` mengembalikan `Api::response()` dengan *global exception handler* yang menyembunyikan detail `QueryException` saat `app.debug = false`.
- **PostgreSQL Case-Insensitive Search:** `QueryFilterHelper` otomatis menggunakan `ilike` pada driver `pgsql` dan `like` pada driver lain, dengan *whitelist* `allowedColumns` untuk sorting.
- **UUID Baseline:** Tabel `users` & `sessions` menggunakan UUID dan `softDeletes()` sejak awal agar selaras dengan `standardisasi-laravel` pada PostgreSQL.
- **Isolasi Drive `D:` di Lokal Windows:** Karena drive `C:` hanya memiliki 2.8 GB kosong dan shell berjalan non-administrator, seluruh toolchain portabel (`uv`, Python 3.15, PostgreSQL 18.7) serta cache ditempatkan di `.tooling/` pada drive `D:` melalui `scripts/dev-env.ps1`.

## 3. Pendekatan yang Dipertimbangkan
1. **Opsi A — Monorepo + Auth 2 Peran + Pipa Approval Gate Dasar:** Cepat mendemokan HITL, tetapi mengunci beberapa skema auth/draf lebih awal.
2. **Opsi B — Opsi A + Seluruh Skema DB Pertanian:** Langsung punya semua tabel, berisiko bongkar-pasang migrasi.
3. **Opsi C — Boilerplate & Infrastruktur Murni *(Dipilih Pengguna)*:** Berdiri paling bersih dengan seluruh runtime versi terbaru terpasang lokal dan infrastruktur produksi siap pakai sebelum mendesain modul bisnis.
