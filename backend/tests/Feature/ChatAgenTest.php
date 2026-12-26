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

    public function test_halaman_chat_agen_default_membuka_obrolan_baru(): void
    {
        $this->seed(ChatAgenSeeder::class);

        $response = $this->get('/agen');

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Agen/ChatAgen')
                ->where('mode', 'baru')
                ->has('daftarSesi', 5)
                ->has('notifikasiMenunggu', 2)
                ->where('sesiAktif', null)
            );
    }

    public function test_halaman_chat_agen_dengan_query_sesi_membuka_riwayat_obrolan(): void
    {
        $this->seed(ChatAgenSeeder::class);
        $sesi = SesiObrolanAgen::query()->firstOrFail();

        $response = $this->get('/agen?sesi='.$sesi->id);

        $response->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Agen/ChatAgen')
                ->where('mode', 'aktif')
                ->where('sesiAktif.id', $sesi->id)
                ->has('sesiAktif.pesan_obrolan', $sesi->pesanObrolan()->count())
            );
    }

    public function test_kirim_pesan_membuat_sesi_baru_memanggil_agen_ai_dan_menyimpan_draf_hitl(): void
    {
        $this->mock(AgenAiInterface::class, function (MockInterface $mock): void {
            $mock->shouldReceive('jalankanAgen')
                ->once()
                ->andReturn([
                    'status' => 'stub_siap',
                    'model' => 'gemini-3.5-flash-lite',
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
                    'model' => 'gemini-3.5-flash-lite',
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

    public function test_edit_draf_persetujuan_memperbarui_isi_draf_sebelum_disetujui(): void
    {
        $sesi = SesiObrolanAgen::query()->create([
            'judul' => 'Edit Draf SOP',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'konteks_draf' => [
                'judul_draf' => 'Draf Aktif · Lama',
                'status_label' => 'Menunggu Persetujuan',
                'nama_lampiran' => 'sop.jpg',
                'lokasi' => 'Lahan 1',
                'gambar_pratinjau' => '/images/welcome/lahan_kebun_utara.jpg',
            ],
        ]);

        $draf = DrafPersetujuanAgen::query()->create([
            'id_sesi_obrolan_agen' => $sesi->id,
            'kategori' => 'Revisi SOP Kebun',
            'sumber_label' => 'Agen · Draf SOP',
            'judul' => 'Judul Lama',
            'ringkasan' => 'Ringkasan lama.',
            'spesifikasi' => [
                ['label' => 'Dosis', 'nilai' => '1,25 ml/L', 'aksen' => false],
            ],
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);

        $response = $this->patch('/agen/draf/'.$draf->id.'/edit', [
            'kategori' => 'Revisi SOP Bab 3',
            'judul' => 'Judul Baru Hasil Edit',
            'ringkasan' => 'Ringkasan diperbarui pemilik lahan.',
            'spesifikasi' => [
                ['label' => 'Dosis', 'nilai' => '1,50 ml/L', 'aksen' => true],
                ['label' => 'Lahan', 'nilai' => 'Lahan 1', 'aksen' => false],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('draf_persetujuan_agen', [
            'id' => $draf->id,
            'kategori' => 'Revisi SOP Bab 3',
            'judul' => 'Judul Baru Hasil Edit',
            'ringkasan' => 'Ringkasan diperbarui pemilik lahan.',
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);

        $drafSegar = $draf->fresh();
        $this->assertCount(2, $drafSegar->spesifikasi);
        $this->assertSame('1,50 ml/L', $drafSegar->spesifikasi[0]['nilai']);
    }

    public function test_ubah_judul_pin_dan_hapus_sesi_obrolan(): void
    {
        $sesi = SesiObrolanAgen::query()->create([
            'judul' => 'Judul Awal Sesi',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
        ]);

        // Edit judul
        $this->patch('/agen/sesi/'.$sesi->id.'/judul', [
            'judul' => 'Catatan Dosis Cabe Rawit',
        ])->assertRedirect();

        $this->assertDatabaseHas('sesi_obrolan_agen', [
            'id' => $sesi->id,
            'judul' => 'Catatan Dosis Cabe Rawit',
        ]);

        // Pin sesi
        $this->patch('/agen/sesi/'.$sesi->id.'/pin', [
            'disematkan' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('sesi_obrolan_agen', [
            'id' => $sesi->id,
            'disematkan' => true,
        ]);

        // Hapus sesi (soft delete) saat berada di sesi tersebut
        $this->from('/agen?sesi='.$sesi->id)
            ->delete('/agen/sesi/'.$sesi->id)
            ->assertRedirect('/agen');

        $this->assertSoftDeleted('sesi_obrolan_agen', [
            'id' => $sesi->id,
        ]);
    }

    public function test_route_dengan_id_bukan_uuid_mengembalikan_404(): void
    {
        $this->patch('/agen/sesi/bukan-uuid/pin', ['disematkan' => true])
            ->assertNotFound();

        $this->patch('/agen/draf/bukan-uuid', [
            'status' => StatusDrafPersetujuanEnum::DISETUJUI->value,
        ])->assertNotFound();
    }

    public function test_draf_yang_sudah_diputuskan_tidak_bisa_diubah_statusnya_lagi(): void
    {
        $draf = DrafPersetujuanAgen::query()->create([
            'kategori' => 'Revisi SOP Kebun',
            'sumber_label' => 'Agen Master',
            'judul' => 'Draf Final',
            'ringkasan' => 'Sudah disetujui sebelumnya.',
            'status' => StatusDrafPersetujuanEnum::DISETUJUI->value,
        ]);

        $this->patch('/agen/draf/'.$draf->id, [
            'status' => StatusDrafPersetujuanEnum::DIHAPUS->value,
        ])->assertStatus(409);

        $this->assertDatabaseHas('draf_persetujuan_agen', [
            'id' => $draf->id,
            'status' => StatusDrafPersetujuanEnum::DISETUJUI->value,
        ]);
    }

    public function test_hapus_sesi_lain_tidak_mengarahkan_keluar_dari_sesi_aktif(): void
    {
        $sesiAktif = SesiObrolanAgen::query()->create([
            'judul' => 'Sesi Aktif',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
        ]);
        $sesiLain = SesiObrolanAgen::query()->create([
            'judul' => 'Sesi Lain',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
        ]);

        $this->from('/agen?sesi='.$sesiAktif->id)
            ->delete('/agen/sesi/'.$sesiLain->id)
            ->assertRedirect('/agen?sesi='.$sesiAktif->id);

        $this->assertSoftDeleted('sesi_obrolan_agen', [
            'id' => $sesiLain->id,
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
