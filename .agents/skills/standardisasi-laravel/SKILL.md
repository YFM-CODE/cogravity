---
name: standardisasi-laravel
description: Standar baku arsitektur, penamaan, keamanan, dan SOLID Principles untuk project REST API Laravel (Controller -> Interface flat di app/Interfaces/ -> Handler untuk logika kompleks & export DomPDF / Service untuk API pihak ke-3 -> Repository + QueryFilterHelper generik). Gunakan setiap kali membuat, merefactor, atau mereview fitur Laravel.
---

# Standarisasi Code Laravel & SOLID Principles

Dokumen ini adalah **template standar baku** untuk membangun fitur REST API Laravel (rekomendasi minimal **PHP `8.2+`** dan **Laravel `11/12+`**; **Sanctum** & **Spatie Permission** opsional sesuai kebutuhan project) yang **selaras dengan arsitektur perusahaan** dan **SOLID Principles**.

> **Catatan versi:** Pola arsitektur & SOLID di dokumen ini berlaku lintas versi (termasuk Laravel 10, dengan catatan konfigurasi middleware/exception masih di `Kernel.php` & `Exceptions/Handler.php`, bukan `bootstrap/app.php`). Fitur PHP 8.3/8.4 (*typed class constants*, *property hooks*) bersifat opsional.

---

## 1. Alur Layer Baku Perusahaan

Aturan utama alur request:
1. **`Controller`** **tidak boleh** memanggil `Handler` atau `Repository` konkret secara langsung—**semua pemanggilan melewati `Interface` terlebih dahulu**.
2. **`Handler`** menangani **logika bisnis & orkestrasi** fitur.
3. **`Service`** menangani **integrasi API / layanan pihak ke-3** (mis. Google OAuth, Email/SMTP, WhatsApp/Push Notification, Payment Gateway, Storage eksternal).
4. Setelah logika (`Handler`) dan integrasi pihak ke-3 (`Service`) selesai ditangani, data dilempar ke **`Repository`** (via `Interface`) untuk operasi database (`Model` → DB).
5. `DB::beginTransaction()` / `commit()` / `rollBack()` dan `try/catch` dengan `Api::response()` **boleh** tetap berada di `Controller`.

```mermaid
flowchart TD
    R["Route + Middleware (auth:sanctum, role, throttle)"] --> C["Controller"]
    C --> REQ["FormRequest (validasi & otorisasi input)"]
    C --> IF["Interface (kontrak nama function di app/Interfaces/)"]
    IF -.->|"logika kompleks / export"| H["NamaFileHandler"]
    IF -.->|"API pihak ke-3"| S["NamaFileService"]
    H -->|"jika perlu 3rd party"| S
    H -->|"data siap disimpan/diambil"| REP_IF["NamaFileInterface"]
    S -->|"hasil 3rd party siap disimpan"| REP_IF
    REP_IF -.->|"DI Binding (AppServiceProvider)"| REP["NamaFileRepository (Eloquent query)"]
    REP --> MDL["Model"]
    MDL --> DB[("Database")]
    C --> RES["JsonResource + Api::response()"]
```

> **Catatan cepat:**
> - **CRUD sederhana (simpan/edit ringan tanpa logika kompleks & tanpa 3rd party):** `Controller → NamaFileInterface → NamaFileRepository → Model`.
> - **Logika kompleks (multi-tabel, aturan bisnis, hitung status, export):** `Controller → NamaFileInterface → NamaFileHandler → NamaFileInterface → NamaFileRepository → Model`.
> - **Ada API pihak ke-3:** `Controller / Handler → NamaFileInterface → NamaFileService → NamaFileInterface → NamaFileRepository → Model`.
> - **Export (Excel/PDF):** `Controller → Export<NamaFile>Interface → Export<NamaFile>Handler` (memakai **DomPDF** sebagai satu-satunya standar PDF).

---

## 2. Pemetaan SOLID Principles ke Pola Perusahaan

| Prinsip | Penerapan pada Arsitektur Perusahaan |
|---|---|
| **S — Single Responsibility** | `FormRequest` = validasi, `Controller` = HTTP & transaksi, `Handler` = logika bisnis, `Service` = API pihak ke-3, `Repository` = query DB, `Resource` = format JSON. |
| **O — Open/Closed** | Tambah provider 3rd party baru, filter, atau strategi export dengan class/implementasi baru tanpa mengubah alur inti. |
| **L — Liskov Substitution** | Setiap implementasi `Handler`/`Service`/`Repository` wajib mengikuti tipe parameter dan return `Interface` (contoh: ID UUID selalu `string`, bukan `int`). |
| **I — Interface Segregation** | Tiap `NamaFileInterface` hanya mendeklarasikan nama function yang benar-benar dibutuhkan oleh fitur/class yang mengimplementasikannya (tanpa folder `Base/`). |
| **D — Dependency Inversion** | `Controller`, `Handler`, dan `Service` **selalu bergantung pada `Interface`**, bukan class konkret. Binding dilakukan satu kali per interface di `AppServiceProvider`. |

---

## 3. Struktur Folder & Konvensi Penamaan (PSR-4)

Pastikan **namespace selalu sama dengan path folder**.

```text
app/
├── Console/Commands/        # Artisan command terjadwal
├── Enums/                   # Backed enum PHP 8.1+ (RoleEnum, JamKantorStatus)
├── Exports/                 # Maatwebsite Excel export class
├── Helpers/                 # Helper murni (Api, PaginateHelper, FileHelper, QueryFilterHelper)
├── Http/
│   ├── Controllers/         # Endpoint HTTP, DB::transaction(), try/catch, Api::response()
│   ├── Handlers/            # Logika bisnis & orkestrasi (diakses via Interface)
│   ├── Middleware/
│   ├── Requests/            # BaseFormRequest + <Aksi><Fitur>Request
│   └── Resources/           # <Fitur>Resource
├── Interfaces/              # Satu folder flat: semua kontrak nama function
├── Jobs/                    # Queue job idempotent
├── Models/                  # Eloquent model (singular)
├── Policies/                # Otorisasi kepemilikan data
├── Providers/               # AppServiceProvider (DI binding & locale)
├── Repositories/            # Implementasi Eloquent dari Interface
├── Services/                # Integrasi API / layanan pihak ke-3 (diakses via Interface)
└── Traits/                  # Trait reusable (HasFormattedTimestamps)
```

### Aturan Penamaan
- **Bahasa:** Nama domain, kolom DB, method bisnis, pesan validasi/response memakai **Bahasa Indonesia** yang konsisten.
- **Tabel:** singular snake_case (`kehadiran`, `rekap_kehadiran`).
- **Foreign key:** `id_<nama_tabel>` (`id_peserta`, `id_absensi`, `id_sesi`).
- **Method:** camelCase sesuai PSR-12 (`exportPdf()`, `exportExcel()`).
- **Class:** PascalCase dengan suffix layer yang konsisten:
  - **Semua Interface:** satu folder flat di `app/Interfaces/` dengan pola **`NamaFileInterface.php`** — murni sebagai kontrak nama function (tanpa subfolder `Base/`, `Handlers/`, `Services/`, atau `Repositories/`).
  - Repository: `NamaFileRepository` (di `app/Repositories/`).
  - Handler: `NamaFileHandler` (di `app/Http/Handlers/`, export: `Export<NamaFile>Handler`).
  - Service (API pihak ke-3): `NamaFileService` (di `app/Services/`).
  - Layer lain: `*Controller`, `*Request`, `*Resource`, `*Export`.

---

## 4. Fondasi Wajib Proyek

### 4.1 Trait `HasFormattedTimestamps` (Null-Safe)
```php
<?php

namespace App\Traits;

use Carbon\Carbon;

trait HasFormattedTimestamps
{
    private function formatJakartaTimestamp($value): ?string
    {
        if (!$value) {
            return null;
        }

        return Carbon::parse($value)
            ->setTimezone('Asia/Jakarta')
            ->translatedFormat('Y-F-d');
    }

    public function getCreatedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }

    public function getUpdatedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }

    public function getDeletedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }
}
```

### 4.2 UUID & Slug
- **UUID:** Bawaan Laravel (`HasUuids`, `$incrementing = false`, `$keyType = 'string'`, `$table->uuid('id')->primary()`, `foreignUuid('id_*')`).
- **Slug (opsional):** Hanya untuk resource publik berbasis URL, memakai `Str::slug()`.

### 4.3 Enum (`app/Enums/`)
```php
<?php

namespace App\Enums;

enum RoleEnum: string
{
    case SUPERADMIN = 'superadmin';
    case PERUSAHAAN = 'perusahaan';
    case CABANG = 'cabang';
    case ADMIN = 'admin';
    case MENTOR = 'mentor';
    case PESERTA = 'peserta';
}
```
Selalu bandingkan string dengan `->value` (contoh: `in_array($role, [RoleEnum::PESERTA->value], true)`).

### 4.4 `Api` Response Helper (`app/Helpers/Api.php`)
```php
public static function response(
    mixed $data,
    string $message,
    int $statusCode = Response::HTTP_OK,
    array $meta = [],
    ?string $status = null
): JsonResponse {
    $status ??= $statusCode >= 400 ? 'error' : 'success';

    return response()->json([
        'meta' => array_merge([
            'code' => $statusCode,
            'status' => $status,
            'message' => $message,
        ], $meta),
        'data' => $data,
    ], $statusCode);
}
```

### 4.5 `AppServiceProvider` (Binding Tunggal)
```php
public function register(): void
{
    // Semua interface berada langsung di App\Interfaces\NamaFileInterface
    $this->app->bind(KehadiranInterface::class, KehadiranRepository::class);
    $this->app->bind(RekapKehadiranInterface::class, RekapKehadiranRepository::class);
    $this->app->bind(NotificationInterface::class, NotificationService::class);
    // Handler juga di-bind ke NamaFileInterface-nya (di App\Interfaces\)
}

public function boot(): void
{
    Carbon::setLocale('id');
    Model::preventLazyLoading(! $this->app->isProduction());
}
```

### 4.6 `bootstrap/app.php`
- Alias middleware `role` (Spatie Permission) dan `throttle` untuk endpoint sensitif.
- Exception handler global JSON untuk `api/*` (sembunyikan detail SQL `QueryException` saat `app.debug === false`).
- `CorsMiddleware` wajib mengizinkan `PATCH` (atau gunakan `HandleCors` bawaan Laravel + `config/cors.php`).

---

## 5. Standar per Layer

### 5.1 Migration
- Idempotent (`if (!Schema::hasTable(...))`, `if (!Schema::hasColumn(...))`).
- UUID primary key, FK `id_*`, `timestamps()`, `softDeletes()`.
- Tambahkan index pada kolom filter yang sering di-query (`tanggal`, `id_peserta`).

### 5.2 Model
- Trait: `HasUuids`, `HasFormattedTimestamps`, `SoftDeletes`.
- Pilih **salah satu**: `$fillable` **atau** `$guarded` (disarankan `$fillable`).
- Jangan set `$timestamps = false` jika tabel punya kolom `timestamps()`.
- Gunakan method `protected function casts(): array` (gaya Laravel 11/12+; di Laravel 10 gunakan properti `protected $casts = []`).
- Relasi dengan FK/owner key eksplisit.

### 5.3 FormRequest (`BaseFormRequest`)
- Wajib untuk semua endpoint yang menerima input (`store`, `update`, filter `index`, `export`). Hindari `$request->all()`.
- Extend `BaseFormRequest` (pesan validasi Bahasa Indonesia).
- Pastikan `authorize()` sesuai (jangan biarkan `return false;` tertinggal).

### 5.4 Controller (Contoh Sesuai Pola Perusahaan)
- Inject **hanya `Interface`** (tidak langsung ke `Handler` / `Service` / `Repository` konkret).
- Tidak ada **dead dependency** di constructor.
- Teruskan `$perPage` secara eksplisit ke method `getAllKehadiran($filters, $perPage)`.
- `DB::beginTransaction()` + `try/catch` + `Api::response()` diperbolehkan di Controller.

```php
class KehadiranController extends Controller
{
    public function __construct(
        private readonly KehadiranInterface $kehadiranRepository,
        private readonly RekapKehadiranInterface $rekapRepository,
        private readonly ExportKehadiranInterface $exportKehadiran,
    ) {}

    public function store(StoreKehadiranRequest $request): JsonResponse
    {
        DB::beginTransaction();

        try {
            $absen = $this->kehadiranRepository->create($request->validated());

            DB::commit();

            return Api::response(
                KehadiranResource::make($absen),
                'Berhasil menyimpan kehadiran.',
                Response::HTTP_CREATED,
            );
        } catch (\Throwable $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan kehadiran: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST,
            );
        }
    }

    public function index(IndexKehadiranRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $perPage = (int) ($filters['per_page'] ?? 10);

        $data = $this->kehadiranRepository->getAllKehadiran($filters, $perPage);

        return Api::response(
            KehadiranResource::collection($data),
            'Berhasil mengambil semua kehadiran.',
            Response::HTTP_OK,
            PaginateHelper::getPaginate($data),
        );
    }
}
```

### 5.5 Handler (Logika Kompleks & Export)
- Digunakan untuk **proses kompleks** (validasi aturan bisnis, hitung keterlambatan, mutasi multi-tabel, update rekap, serta export multi-role).
- Untuk **CRUD sederhana** (simpan/edit ringan 1 tabel tanpa aturan bisnis kompleks), **tidak perlu Handler** — panggil langsung `NamaFileInterface` dari Controller.
- **Export Excel / PDF** tetap ditangani lewat interface: `Export<NamaFile>Interface` → `Export<NamaFile>Handler` (mis. `ExportKehadiranInterface` → `ExportKehadiranHandler`). Standar tunggal library PDF adalah **DomPDF** (`barryvdh/laravel-dompdf`), tidak mencampur `FPDF`.
- Jika perlu memanggil **API pihak ke-3** (email, notifikasi, storage cloud, dll.), panggil **`App\Interfaces\NamaFileInterface`** milik Service tersebut.
- Setelah semua logika dan integrasi selesai, panggil **`App\Interfaces\NamaFileInterface`** (di-bind ke `NamaFileRepository`) untuk baca/tulis database.
- Tidak mengembalikan `Api::response()` secara langsung (penanganan exception & `Api::response()` dilakukan di Controller).

#### Contoh `KehadiranHandler`
```php
<?php

namespace App\Http\Handlers;

use App\Interfaces\KehadiranInterface;
use App\Interfaces\NotificationInterface;
use App\Models\Kehadiran;
use App\Models\User;
use Carbon\Carbon;

class KehadiranHandler
{
    public function __construct(
        private readonly KehadiranInterface $kehadiranRepository,
        private readonly NotificationInterface $notificationService,
    ) {}

    public function simpanKehadiran(User $user, array $payload): Kehadiran
    {
        $peserta = $user->peserta;
        if (!$peserta) {
            throw new \DomainException('Profil peserta tidak ditemukan.');
        }

        $tanggal = Carbon::now('Asia/Jakarta')->toDateString();
        $sudahAda = $this->kehadiranRepository->findByDate($peserta->id, $tanggal);

        if ($sudahAda) {
            throw new \DomainException('Anda sudah melakukan absensi masuk hari ini.');
        }

        $kehadiran = $this->kehadiranRepository->create([
            'id_peserta' => $peserta->id,
            'tanggal' => $tanggal,
            'jam_masuk' => Carbon::now('Asia/Jakarta')->format('H:i:s'),
            'metode' => $payload['metode'] ?? 'online',
        ]);

        // Contoh pemanggilan API pihak ke-3 melalui NotificationInterface
        $this->notificationService->kirim(
            target: $user->email,
            judul: 'Absensi Berhasil',
            pesan: "Kehadiran tanggal {$tanggal} berhasil dicatat.",
        );

        return $kehadiran;
    }
}
```

### 5.6 Service (API / Layanan Pihak ke-3)
- Khusus untuk komunikasi dengan layanan eksternal (OAuth, SMTP/Mail, Push Notification, Payment Gateway, WhatsApp API, S3/GCS, dll.).
- Diakses melalui `App\Interfaces\NamaFileInterface` sehingga mudah di-swap/di-mock saat testing.
- Tangani timeout, retry, dan error mapping dari pihak ke-3 di sini.

#### Contoh `NotificationService`
```php
<?php

namespace App\Services;

use App\Interfaces\NotificationInterface;
use Illuminate\Support\Facades\Http;

class NotificationService implements NotificationInterface
{
    public function kirim(string $target, string $judul, string $pesan): bool
    {
        $response = Http::timeout(10)
            ->retry(2, 200)
            ->post(config('services.notification.url'), [
                'target' => $target,
                'title' => $judul,
                'body' => $pesan,
            ]);

        return $response->successful();
    }
}
```

### 5.7 Interface (Satu Folder Flat `app/Interfaces/`)
Semua interface berada langsung di **`app/Interfaces/`** tanpa subfolder `Base/`, `Handlers/`, `Services/`, atau `Repositories/`. Fungsinya murni sebagai **kontrak nama function** yang wajib diimplementasikan:

```php
<?php

namespace App\Interfaces;

use App\Models\Kehadiran;
use Illuminate\Pagination\LengthAwarePaginator;

interface KehadiranInterface
{
    public function getAllKehadiran(array $filters = [], int $perPage = 10): LengthAwarePaginator;
    public function find(string $id): ?Kehadiran;
    public function findByDate(string $idPeserta, string $tanggal): ?Kehadiran;
    public function create(array $data): Kehadiran;
    public function update(string $id, array $data): Kehadiran;
    public function delete(string $id): Kehadiran;
}
```

### 5.8 Repository & `QueryFilterHelper`
- Murni query Eloquent/DB, eager loading (`with()`), filter helper, sorting, dan pagination.
- Tanpa aturan bisnis, tanpa HTTP/3rd party call, tanpa `Api::response()`.
- `DB::beginTransaction()` / `commit()` / `rollBack()` wajib membungkus operasi yang **mengubah data (`Create`, `Update`, `Delete`)** di Controller (tidak perlu untuk query baca/`GET`).

#### Contoh `KehadiranRepository`
```php
<?php

namespace App\Repositories;

use App\Helpers\QueryFilterHelper;
use App\Interfaces\KehadiranInterface;
use App\Models\Kehadiran;
use Illuminate\Pagination\LengthAwarePaginator;

class KehadiranRepository implements KehadiranInterface
{
    public function getAllKehadiran(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $searchColumns = [
            'peserta.user.nama',
            'metode',
        ];

        $query = Kehadiran::with([
            'peserta',
            'peserta.user',
            'absensi',
        ])
            // Filter relasi spesifik fitur Kehadiran ditaruh di Repository
            ->when($filters['id_peserta'] ?? null, fn ($q, $id) => $q->where('id_peserta', $id))
            ->when($filters['id_cabang'] ?? null, function ($q, $idCabang) {
                $q->whereHas('peserta', fn ($pq) => $pq->where('id_cabang', $idCabang));
            })
            ->when($filters['status'] ?? null, function ($q, $status) {
                $q->whereHas('absensi', fn ($aq) => $aq->where('status', $status));
            });

        // Filter & sorting generik lintas fitur lewat QueryFilterHelper
        $query = QueryFilterHelper::apply(
            query: $query,
            filters: $filters,
            searchColumns: $searchColumns,
            dateColumn: 'tanggal',
        );
        $query = QueryFilterHelper::applySorting(
            query: $query,
            filters: $filters,
            allowedColumns: ['tanggal', 'jam_masuk', 'jam_pulang', 'created_at'],
            defaultSort: 'tanggal',
            defaultDirection: 'desc',
        );

        return $query->paginate($perPage);
    }

    public function find(string $id): ?Kehadiran
    {
        return Kehadiran::with(['peserta.user', 'absensi'])->findOrFail($id);
    }

    public function findByDate(string $idPeserta, string $tanggal): ?Kehadiran
    {
        return Kehadiran::where('id_peserta', $idPeserta)
            ->whereDate('tanggal', $tanggal)
            ->first();
    }

    public function create(array $data): Kehadiran
    {
        $kehadiran = Kehadiran::create($data);

        return $kehadiran->load(['peserta.user', 'absensi']);
    }

    public function update(string $id, array $data): Kehadiran
    {
        $kehadiran = Kehadiran::findOrFail($id);
        $kehadiran->update($data);

        return $kehadiran->load(['peserta.user', 'absensi']);
    }

    public function delete(string $id): Kehadiran
    {
        $kehadiran = Kehadiran::findOrFail($id);
        $kehadiran->delete();

        return $kehadiran;
    }
}
```

#### Contoh `QueryFilterHelper` (Murni Generik)
Hanya berisi filter yang bisa dipakai lintas fitur (`date`, `date_from`, `date_to`, `month`, `year`, `search` dot-notation) dan `applySorting` dengan `allowedColumns`. Filter relasi spesifik fitur ditaruh langsung di masing-masing `NamaFileRepository`.

```php
<?php

namespace App\Helpers;

use Illuminate\Database\Eloquent\Builder;

class QueryFilterHelper
{
    public static function apply(
        Builder $query,
        array $filters,
        array $searchColumns = [],
        string $dateColumn = 'created_at',
    ): Builder {
        return $query
            ->when($filters['date'] ?? null, fn ($q, $date) => $q->whereDate($dateColumn, $date))
            ->when($filters['date_from'] ?? null, fn ($q, $from) => $q->whereDate($dateColumn, '>=', $from))
            ->when($filters['date_to'] ?? null, fn ($q, $to) => $q->whereDate($dateColumn, '<=', $to))
            ->when($filters['month'] ?? null, fn ($q, $month) => $q->whereMonth($dateColumn, $month))
            ->when($filters['year'] ?? null, fn ($q, $year) => $q->whereYear($dateColumn, $year))
            ->when($filters['search'] ?? null, function ($q, $search) use ($searchColumns) {
                if (empty($searchColumns)) {
                    return;
                }

                $q->where(function ($subQuery) use ($search, $searchColumns) {
                    foreach ($searchColumns as $column) {
                        if (str_contains($column, '.')) {
                            $parts = explode('.', $column);
                            $relation = implode('.', array_slice($parts, 0, -1));
                            $field = end($parts);

                            $subQuery->orWhereHas($relation, fn ($rq) => $rq->where($field, 'like', "%{$search}%"));
                        } else {
                            $subQuery->orWhere($column, 'like', "%{$search}%");
                        }
                    }
                });
            });
    }

    public static function applySorting(
        Builder $query,
        array $filters,
        array $allowedColumns = ['created_at'],
        string $defaultSort = 'created_at',
        string $defaultDirection = 'desc',
    ): Builder {
        $sortBy = $filters['sort_by'] ?? $defaultSort;
        $sortBy = in_array($sortBy, $allowedColumns, true) ? $sortBy : $defaultSort;

        $direction = strtolower($filters['sort_direction'] ?? $defaultDirection);
        $direction = in_array($direction, ['asc', 'desc'], true) ? $direction : $defaultDirection;

        return $query->orderBy($sortBy, $direction);
    }
}
```
> **Kenapa `allowedColumns` wajib?** Mencegah error SQL atau manipulasi kolom `orderBy` dari parameter `sort_by` yang dikirim client.

### 5.9 Resource
- Gunakan `whenLoaded()` untuk relasi agar bebas N+1 query.

---

## 6. Standar Keamanan, Anti-Bug & Testing

### Keamanan & Anti-Bug (Wajib Dilarang)
- ❌ Endpoint `assign-role` publik tanpa `auth:sanctum` & whitelist role.
- ❌ Logging `$request->all()` yang memuat password, OTP, atau token.
- ❌ Bocor pesan mentah `QueryException` saat `app.debug === false`.
- ❌ Path traversal pada download file (wajib validasi `realpath()`).
- ❌ OTP memakai `rand()` (wajib `random_int()`) atau tanpa `throttle`.
- ❌ `$perPage` tidak diteruskan ke Repository atau dependency constructor yang tidak dipakai.
- ❌ `$guarded` dan `$fillable` ditulis bersamaan pada Model.
- ❌ `CorsMiddleware` lupa method `PATCH`.

### Testing & Code Style
- Minimal **Feature Test** per fitur: happy path (`200`/`201`), validasi (`422`), otorisasi (`401`/`403`).
- Service pihak ke-3 di-mock lewat `NamaFileInterface` (`App\Interfaces\*`) agar test cepat & deterministik.
- Jalankan `./vendor/bin/pint` (PSR-12) sebelum commit.
- Bersihkan sisa `dd()`, file coba-coba, dan kode komentar mati.
