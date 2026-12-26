# Cogravity — Pondasi Monorepo ERP Agrikultur Kolaborasi Manusia–Agen AI

Pondasi monorepo 5 lapis untuk kompetisi **Tech League 2026 — Software Development** (*"Agentic Era: Human-AI Collaboration in the Digital Economy"*), dibangun dengan **Opsi C (Boilerplate & Infrastruktur Murni)** pada versi stabil terbaru dan mematuhi standar arsitektur `.agents/skills/standardisasi-laravel/SKILL.md`.

## Arsitektur & Versi Terpasang

| Lapisan | Lokasi | Teknologi & Versi Terverifikasi | Tanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Frontend** | `backend/resources/js/` | Inertia.js `v3.12.0`, React `19.3.1`, TypeScript `7.1.2`, Tailwind CSS `4.3.5`, Vite `8.4.6` | Antarmuka dasbor pemilik lahan (*approval gate*) & halaman input ringan pekerja lapangan. |
| **Backend Inti & ERP** | `backend/` | PHP `8.5.8`, Laravel `13.49.0`, `inertia-laravel 3.8.0`, `sanctum 4.5.0`, `spatie/laravel-permission 8.6.7`, `laravel-dompdf 3.1.2`, `maatwebsite/excel 4.0.8` | Endpoint webhook WhatsApp (`/api/webhooks/whatsapp`), Queue Worker, validasi bisnis, dan transaksi permanen `DB::transaction()`. |
| **Layanan Agen AI** | `ai-agent/` | Python `3.15.3`, `uv 0.14.0`, FastAPI `0.168.5`, Pydantic `2.14.4`, `google-genai 3.12.0`, Uvicorn `0.58.0` | Layanan internal (`POST /agent/run` + `X-Internal-Token`) untuk *task decomposition*, *tool calling*, dan ekstraksi multimodal. |
| **Basis Data & Penyimpanan** | `.tooling/pgsql` (lokal) & `postgres:18-alpine` (Docker) | PostgreSQL `18.7` + volume media bersama (`storage-media/` / `media_storage`) | Penyimpanan relasional (UUID baseline) serta arsip media lintas layanan. |
| **Infrastruktur & Deployment** | `docker-compose.yml`, `infra/caddy/` | Docker Compose, Caddy `2-alpine`, Cloudflare SSL Full (strict) | Kontainer pada jaringan privat `cogravity_private` di belakang HTTPS Cloudflare pada GCE VPS. |

## Menjalankan Lingkungan Pengembangan Lokal (Windows)

Seluruh toolchain portabel (`uv`, Python 3.15, PostgreSQL 18.7) dan cache paket ditempatkan di `.tooling/` pada drive `D:` agar drive `C:` tetap lega.

### 1. Aktifkan Lingkungan Shell
Jalankan di setiap sesi PowerShell baru:
```powershell
. .\scripts\dev-env.ps1
```

### 2. Jalankan PostgreSQL 18.7 Lokal
```powershell
. .\scripts\dev-env.ps1
postgres -D "$env:PGDATA" -h 127.0.0.1 -p 5432
```
*(Basis data lokal yang tersedia: `cogravity` dan `cogravity_testing` dengan user `postgres` tanpa password pada `127.0.0.1:5432`.)*

### 3. Jalankan Layanan Agen AI (FastAPI — Port `8001`)
```powershell
. .\scripts\dev-env.ps1
Set-Location .\ai-agent
uv run uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

### 4. Jalankan Backend Laravel, Queue Worker, & Vite
```powershell
. .\scripts\dev-env.ps1
Set-Location .\backend

# Terminal 1: Laravel HTTP Server (port 8000)
php artisan serve

# Terminal 2: Queue Worker
php artisan queue:work --tries=3 --timeout=90

# Terminal 3: Vite HMR
npm run dev
```

## Pengujian & Pemeriksaan Kualitas

```powershell
. .\scripts\dev-env.ps1

# Layanan Agen AI (pytest + ruff)
Set-Location .\ai-agent
uv run pytest -v
uv run ruff check .

# Backend Laravel + Frontend TypeScript/Vite (PostgreSQL 18.7)
Set-Location ..\backend
npx tsc --noEmit
npm run build
.\vendor\bin\pint --test
php artisan test
```

## Deployment Produksi (Google Cloud Compute Engine VPS + Cloudflare)

1. Salin `.env.docker.example` menjadi `.env` di root repositori, lalu isi `APP_DOMAIN`, `APP_KEY`, `POSTGRES_PASSWORD`, `AI_AGENT_INTERNAL_TOKEN`, dan `GEMINI_API_KEY`.
2. Letakkan sertifikat Cloudflare Origin CA (`origin.pem` dan `origin.key`) di `infra/caddy/certs/` (lihat `infra/caddy/certs/README.md`) dan atur `CADDY_TLS_CONFIG=/etc/caddy/certs/origin.pem /etc/caddy/certs/origin.key`.
3. Aktifkan mode **SSL/TLS → Full (strict)** di Cloudflare.
4. Bangun dan jalankan seluruh kontainer pada jaringan privat:
   ```bash
   docker compose --env-file .env up -d --build
   docker compose exec backend php artisan migrate --force
   ```
5. Hanya layanan `caddy` yang membuka port `80` dan `443`; `postgres` dan `ai-agent` terisolasi sepenuhnya dalam jaringan privat `cogravity_private`.
