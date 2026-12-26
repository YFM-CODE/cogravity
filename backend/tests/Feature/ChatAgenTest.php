<?php

namespace Tests\Feature;

use App\Enums\ModePersetujuanAgenEnum;
use App\Enums\PeranAgenEnum;
use App\Enums\StatusDrafPersetujuanEnum;
use App\Interfaces\AgenAiInterface;
use App\Models\DrafPersetujuanAgen;
use App\Models\SesiObrolanAgen;
use Database\Seeders\ChatAgenSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Mockery\MockInterface;
use Tests\TestCase;

class ChatAgenTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_chat_agen_merender_komponen_inertia_beserta_riwayat_dan_notifikasi(): void
    {
        $this->seed(ChatAgenSeeder::class);

        $response = $this->get('/agen');

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Agen/ChatAgen')
                ->where('mode', 'aktif')
                ->has('daftarSesi', 5)
                ->has('notifikasiMenunggu', 2)
                ->whereNot('sesiAktif', null)
            );
    }

    public function test_halaman_chat_agen_mode_baru_merender_tanpa_sesi_aktif(): void
    {
        $this->seed(ChatAgenSeeder::class);

        $response = $this->get('/agen?mode=baru');

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Agen/ChatAgen')
                ->where('mode', 'baru')
                ->where('sesiAktif', null)
            );
    }

    public function test_kirim_pesan_membuat_sesi_baru_memanggil_agen_ai_dan_menyimpan_draf_hitl(): void
    {
        $this->mock(AgenAiInterface::class, function (MockInterface $mock): void {
            $mock->shouldReceive('jalankanAgen')
                ->once()
                ->andReturn([
                    'status' => 'stub_siap',
                    'model' => 'gemini-2.5-flash',
                    'ringkasan_rencana' => 'Rencana pembaruan dosis kocor.',
                    'balasan_teks' => 'Draf revisi dosis kocor 1,5 ml/L sudah disiapkan.',
                    'label_sumber' => 'Terhubung ke SOP & Lahan 1',
                    'ringkasan_kolom' => [
                        ['label' => 'Bahan', 'nilai' => 'Bakterisida Hayati B', 'aksen' => false],
                        ['label' => 'Dosis', 'nilai' => '1,5 ml/L', 'aksen' => true],
                    ],
                    'saran_balasan' => ['Hitung kebutuhan total liter'],
                    'usulan_draf' => [
                        'kategori' => 'Revisi SOP Kebun',
                        'sumber_label' => 'Agen Master · Draf SOP',
                        'judul' => 'Pembaruan Dosis Kocor Lahan 1',
                        'ringkasan' => 'Penyesuaian dosis kocor ke 1,5 ml/L.',
                        'nama_alat' => 'ajukan_revisi_sop_kebun',
                        'argumen' => ['dosis' => '1,5 ml/L'],
                    ],
                ]);
        });

        $response = $this->post('/agen/pesan', [
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'isi_pesan' => 'Ubah dosis kocor Lahan 1 menjadi 1,5 ml/L.',
        ]);

        $sesi = SesiObrolanAgen::query()->first();
        $this->assertNotNull($sesi);

        $response->assertRedirect('/agen?sesi='.$sesi->id);

        $this->assertDatabaseCount('sesi_obrolan_agen', 1);
        $this->assertDatabaseCount('pesan_obrolan_agen', 2);
        $this->assertDatabaseHas('draf_persetujuan_agen', [
            'id_sesi_obrolan_agen' => $sesi->id,
            'kategori' => 'Revisi SOP Kebun',
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);
    }

    public function test_kirim_pesan_menolak_payload_kosong_dengan_422(): void
    {
        $invalid = $this->postJson('/agen/pesan', []);
        $invalid->assertStatus(422);
    }

    public function test_kirim_pesan_dengan_lampiran_gambar_tersimpan_di_disk_media(): void
    {
        Storage::fake('media');

        $this->mock(AgenAiInterface::class, function (MockInterface $mock): void {
            $mock->shouldReceive('jalankanAgen')
                ->once()
                ->andReturn([
                    'status' => 'stub_siap',
                    'model' => 'gemini-2.5-flash',
                    'ringkasan_rencana' => 'Ekstraksi foto nota.',
                    'balasan_teks' => 'Foto nota pupuk berhasil dibaca.',
                    'ringkasan_kolom' => [],
                    'saran_balasan' => [],
                    'usulan_draf' => null,
                ]);
        });

        $berkas = UploadedFile::fake()->image('nota_pupuk.jpg', 600, 400);

        $valid = $this->post('/agen/pesan', [
            'peran_agen' => PeranAgenEnum::CFO->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'isi_pesan' => 'Tolong cek foto nota pupuk ini.',
            'lampiran' => $berkas,
        ]);

        $valid->assertRedirect();
        $files = Storage::disk('media')->allFiles('chat-agen');
        $this->assertCount(1, $files);
    }

    public function test_putuskan_draf_persetujuan_mengubah_status_menjadi_disetujui_atau_dihapus(): void
    {
        $draf = DrafPersetujuanAgen::query()->create([
            'kategori' => 'Revisi SOP Kebun',
            'sumber_label' => 'Agen Master',
            'judul' => 'Uji Persetujuan Draf',
            'ringkasan' => 'Ringkasan perubahan SOP.',
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);

        $response = $this->patch('/agen/draf/'.$draf->id, [
            'status' => StatusDrafPersetujuanEnum::DISETUJUI->value,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('draf_persetujuan_agen', [
            'id' => $draf->id,
            'status' => StatusDrafPersetujuanEnum::DISETUJUI->value,
        ]);
    }

    public function test_ubah_mode_persetujuan_sesi_obrolan(): void
    {
        $sesi = SesiObrolanAgen::query()->create([
            'judul' => 'Sesi Uji Mode',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
        ]);

        $response = $this->patch('/agen/sesi/'.$sesi->id.'/mode', [
            'mode_persetujuan' => ModePersetujuanAgenEnum::OTOMATIS->value,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('sesi_obrolan_agen', [
            'id' => $sesi->id,
            'mode_persetujuan' => ModePersetujuanAgenEnum::OTOMATIS->value,
        ]);
    }
}
