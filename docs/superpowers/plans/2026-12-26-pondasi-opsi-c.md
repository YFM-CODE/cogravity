# Rencana Implementasi Pondasi Monorepo Cogravity (Opsi C)

**Tujuan:** Membangun pondasi monorepo Cogravity (Laravel 13 + Inertia React 19 TS + Tailwind v4, FastAPI + Pydantic v2 + `google-genai` pada Python 3.15, PostgreSQL 18.7, Docker Compose + Caddy Cloudflare SSL Full strict) dengan semua toolchain terpasang portabel di drive `D:`.

**Spec:** [2026-12-26-pondasi-opsi-c-design.md](../specs/2026-12-26-pondasi-opsi-c-design.md)

## Kendala Global
- Drive `C:` hanya tersisa ~2.8 GB dan shell non-admin: selalu dot-source `. .\scripts\dev-env.ps1` di setiap perintah shell agar `TEMP`, cache, `uv`, Python 3.15, dan PostgreSQL 18.7 tetap berada di `D:\project_percontohan\cogravity\.tooling\`.
- Patuhi `.agents/skills/standardisasi-laravel/SKILL.md`: folder flat `app/Interfaces/`, Controller hanya inject `Interface`, UUID + `HasFormattedTimestamps` + `SoftDeletes`, `Api::response()`, `QueryFilterHelper`, `PaginateHelper`, `FileHelper` anti path-traversal, CORS izinkan `PATCH`, dan masking `QueryException` pada `api/*`.
- Patuhi TDD (`test-driven-development`) dan verifikasi nyata (`verification-before-completion`).

## Tahapan Tugas
- [x] **Task 1:** Inisialisasi Git (`main` → branch `feat/pondasi-opsi-c`), `.gitignore`, `scripts/dev-env.ps1`, dan dokumen spec/plan.
- [x] **Task 2:** Pasang `uv` terbaru, Python 3.15, dan PostgreSQL 18.7 portabel di `.tooling/`, inisialisasi cluster & buat DB `cogravity` + `cogravity_testing`.
- [x] **Task 3:** Scaffold & uji `ai-agent/` (FastAPI + Pydantic v2 + `google-genai` via `uv`, `GET /health`, `POST /agent/run` dengan `X-Internal-Token`).
- [x] **Task 4:** Scaffold `backend/` Laravel 13 + paket Composer terbaru + konfigurasi PostgreSQL 18 + migrasi UUID `users`.
- [x] **Task 5:** Implementasi fondasi `standardisasi-laravel` dan endpoint stub (`/api/kesehatan`, `/api/webhooks/whatsapp`) secara TDD.
- [x] **Task 6:** Pasang & bangun frontend Inertia v3 + React 19 (TypeScript) + Tailwind CSS v4 (`Welcome.tsx`), jalankan test suite, Pint, `tsc`, dan `vite build`.
- [x] **Task 7:** Buat `Dockerfile`s, `docker-compose.yml`, `infra/caddy/Caddyfile`, `README.md`, dan jalankan *live cross-service smoke test* Laravel → FastAPI → PostgreSQL 18.
