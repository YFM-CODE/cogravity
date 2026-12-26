<?php

namespace Tests\Feature;

use App\Helpers\Api;
use App\Helpers\FileHelper;
use App\Helpers\QueryFilterHelper;
use App\Interfaces\AgenAiInterface;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia;
use Mockery\MockInterface;
use Tests\TestCase;

class PondasiStandardisasiTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_helper_mengembalikan_struktur_meta_dan_data_baku(): void
    {
        $response = Api::response(['ok' => true], 'Berhasil.', Response::HTTP_OK);

        $this->assertSame(200, $response->getStatusCode());
        $payload = $response->getData(true);

        $this->assertSame(200, $payload['meta']['code']);
        $this->assertSame('success', $payload['meta']['status']);
        $this->assertSame('Berhasil.', $payload['meta']['message']);
        $this->assertTrue($payload['data']['ok']);
    }

    public function test_query_filter_helper_mendukung_pencarian_ilike_pgsql_dan_whitelist_sorting(): void
    {
        User::factory()->create(['name' => 'Budi Santoso', 'email' => 'budi@cogravity.test']);
        User::factory()->create(['name' => 'Siti Aminah', 'email' => 'siti@cogravity.test']);

        $query = User::query();
        $query = QueryFilterHelper::apply(
            query: $query,
            filters: ['search' => 'BUDI'],
            searchColumns: ['name', 'email'],
        );
        $query = QueryFilterHelper::applySorting(
            query: $query,
            filters: ['sort_by' => 'kolom_ilegal;DROP TABLE users', 'sort_direction' => 'asc'],
            allowedColumns: ['name', 'created_at'],
            defaultSort: 'created_at',
            defaultDirection: 'desc',
        );

        $hasil = $query->get();

        $this->assertCount(1, $hasil);
        $this->assertSame('Budi Santoso', $hasil->first()->name);
    }

    public function test_file_helper_menolak_path_traversal(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        FileHelper::resolveSafePath(storage_path('app'), '../../.env');
    }

    public function test_endpoint_kesehatan_api_memakai_interface_agen_ai(): void
    {
        $this->mock(AgenAiInterface::class, function (MockInterface $mock): void {
            $mock->shouldReceive('cekKesehatan')
                ->once()
                ->andReturn([
                    'status' => 'sehat',
                    'layanan' => 'cogravity-ai-agent',
                ]);
        });

        $response = $this->getJson('/api/kesehatan');

        $response->assertOk()
            ->assertJsonPath('meta.code', 200)
            ->assertJsonPath('meta.status', 'success')
            ->assertJsonPath('data.basis_data', 'terhubung')
            ->assertJsonPath('data.agen_ai.status', 'sehat');
    }

    public function test_endpoint_stub_webhook_whatsapp_tersedia_dan_tervalidasi(): void
    {
        $invalid = $this->postJson('/api/webhooks/whatsapp', []);

        $invalid->assertStatus(422)
            ->assertJsonPath('meta.code', 422)
            ->assertJsonPath('meta.status', 'error');

        $valid = $this->postJson('/api/webhooks/whatsapp', [
            'pengirim' => '628123456789',
            'pesan' => 'Tes pondasi webhook',
        ]);

        $valid->assertStatus(202)
            ->assertJsonPath('meta.code', 202)
            ->assertJsonPath('meta.status', 'success')
            ->assertJsonPath('data.diterima', true)
            ->assertJsonPath('data.pengirim', '628123456789');
    }

    public function test_exception_handler_api_menyembunyikan_detail_query_exception_saat_debug_false(): void
    {
        config(['app.debug' => false]);

        Route::get('/api/_uji-query-error', function (): void {
            throw new QueryException(
                'pgsql',
                'SELECT * FROM tabel_rahasia_internal',
                [],
                new \PDOException('SQLSTATE[42P01]: Undefined table: tabel_rahasia_internal'),
            );
        });

        $response = $this->getJson('/api/_uji-query-error');

        $response->assertStatus(500)
            ->assertJsonPath('meta.code', 500)
            ->assertJsonPath('meta.status', 'error');

        $this->assertStringNotContainsString('SQLSTATE', $response->getContent());
        $this->assertStringNotContainsString('tabel_rahasia_internal', $response->getContent());
    }

    public function test_halaman_utama_merender_komponen_inertia_welcome(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Welcome')
                ->where('namaAplikasi', 'Agen')
            );

        $asetGambar = [
            'lahan_kebun_utara.jpg',
            'lahan_kebun_selatan.jpg',
            'roadmap_2026_wa_agen.jpg',
            'roadmap_2027_sop_komoditas.jpg',
            'roadmap_2028_panen_kas.jpg',
            'roadmap_2030_nasional.jpg',
        ];

        foreach ($asetGambar as $berkas) {
            $path = public_path('images/welcome/'.$berkas);
            $this->assertFileExists($path);
            $this->assertGreaterThan(100_000, filesize($path));
        }
    }
}
