<?php

namespace Database\Seeders;

use App\Enums\ModePersetujuanAgenEnum;
use App\Enums\PeranAgenEnum;
use App\Enums\StatusDrafPersetujuanEnum;
use App\Models\DrafPersetujuanAgen;
use App\Models\PesanObrolanAgen;
use App\Models\SesiObrolanAgen;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class ChatAgenSeeder extends Seeder
{
    public function run(): void
    {
        if (SesiObrolanAgen::query()->exists()) {
            return;
        }

        $sekarang = Carbon::now('Asia/Jakarta');

        // 1. Sesi Utama Agen Master (sesuai ChatAgen.html)
        $sesiSop = SesiObrolanAgen::query()->forceCreate([
            'judul' => 'Edit Draf: catatan_sop_bibit.jpg',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'konteks_draf' => [
                'judul_draf' => 'Draf Aktif · Perubahan Bab 3 SOP Kebun',
                'status_label' => 'Sedang Diedit',
                'nama_lampiran' => 'catatan_sop_bibit.jpg',
                'lokasi' => 'Lahan 1 (2.000 batang)',
                'gambar_pratinjau' => '/images/welcome/lahan_kebun_utara.jpg',
            ],
            'waktu_pesan_terakhir' => $sekarang->copy()->subMinutes(12),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiSop->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'isi_pesan' => 'Saya membuka draf perubahan Bab 3 dari foto catatan_sop_bibit.jpg. Bagian mana yang ingin Anda revisi sebelum diterapkan? (Target 14 hari / 3 helai daun, nama Larutan Imunisasi A, atau takaran penyiraman pertama?)',
            'metadata_agen' => [
                'waktu_label' => '10.18 WIB',
            ],
            'created_at' => $sekarang->copy()->subMinutes(14),
            'updated_at' => $sekarang->copy()->subMinutes(14),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiSop->id,
            'pengirim' => 'pengguna',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'isi_pesan' => 'Ganti nama cairannya jadi Bakterisida Hayati B, dosis acuan 1,25 ml/L metode kocor untuk penyiraman pertama vaksinasi sesuai 2.000 batang di Lahan 1, lalu pastikan masuk ke Bab 3.',
            'lampiran' => [
                'nama_berkas' => 'catatan_sop_bibit.jpg',
                'url' => '/images/welcome/lahan_kebun_utara.jpg',
                'mime_type' => 'image/jpeg',
            ],
            'metadata_agen' => [
                'waktu_label' => '10.19 WIB',
            ],
            'created_at' => $sekarang->copy()->subMinutes(13),
            'updated_at' => $sekarang->copy()->subMinutes(13),
        ]);

        $drafSop = DrafPersetujuanAgen::query()->create([
            'id_sesi_obrolan_agen' => $sesiSop->id,
            'kategori' => 'Revisi SOP Kebun',
            'sumber_label' => 'Agen Master · Foto SOP',
            'judul' => 'Bab 3 (Acuan populasi 2.000 batang Lahan 1 · Penerapan Lahan 2 H0)',
            'ringkasan' => 'Dosis acuan eksplisit: 1,25 ml/L (Bakterisida Hayati B · metode kocor).',
            'spesifikasi' => [
                ['label' => 'Bahan Aktif', 'nilai' => 'Bakterisida Hayati B'],
                ['label' => 'Dosis Acuan', 'nilai' => '1,25 ml/L · Kocor'],
                ['label' => 'Target Lokasi', 'nilai' => 'Bab 3 · Lahan 1', 'aksen' => true],
            ],
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiSop->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'isi_pesan' => 'Draf sudah diperbarui: cairan vaksinasi diubah ke Bakterisida Hayati B dengan perhitungan dinamis menyesuaikan 2.000 batang di Lahan 1 (metode kocor). Silakan tinjau ulang spesifikasi lengkapnya sebelum menyetujui.',
            'metadata_agen' => [
                'waktu_label' => '10.19 WIB',
                'id_draf_persetujuan' => $drafSop->id,
                'ringkasan_kolom' => [
                    ['label' => 'Bahan Aktif', 'nilai' => 'Bakterisida Hayati B', 'aksen' => false],
                    ['label' => 'Dosis Acuan', 'nilai' => '1,25 ml/L · Kocor', 'aksen' => false],
                    ['label' => 'Target Lokasi', 'nilai' => 'Bab 3 · Lahan 1', 'aksen' => true],
                ],
                'saran_balasan' => [
                    'Hitung kebutuhan total liter',
                    'Cek sisa stok bahan di gudang',
                ],
            ],
            'created_at' => $sekarang->copy()->subMinutes(12),
            'updated_at' => $sekarang->copy()->subMinutes(12),
        ]);

        // 2. Sesi Sub-Agen CFO (sesuai ChatSubAgen.html)
        $sesiCfo = SesiObrolanAgen::query()->forceCreate([
            'judul' => 'Cek Upah Lembur Pak A & Laba Lahan 1',
            'peran_agen' => PeranAgenEnum::CFO->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'waktu_pesan_terakhir' => $sekarang->copy()->subMinutes(25),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiCfo->id,
            'pengirim' => 'pengguna',
            'peran_agen' => PeranAgenEnum::CFO->value,
            'isi_pesan' => 'Cek perbandingan laba Lahan 1 dan Lahan 2, sekalian berapa harga cabai rawit pasar hari ini dibanding harga Pengepul Jaya?',
            'metadata_agen' => ['waktu_label' => '10.24 WIB'],
            'created_at' => $sekarang->copy()->subMinutes(28),
            'updated_at' => $sekarang->copy()->subMinutes(28),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiCfo->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::CFO->value,
            'isi_pesan' => 'Lahan 1 surplus bersih Rp 10.950.000 (pemasukan Rp 14.250.000 dikurangi belanja kebun Rp 2.150.000 & upah Rp 1.150.000). Lahan 2 masih posisi modal awal -Rp 1.380.000 karena baru masuk Bab 1 Olah Lahan. Untuk harga Pengepul Jaya Rp 38.000/kg, posisinya sudah wajar dibanding rata-rata pasar Jawa Timur hari ini di kisaran Rp 37.500–Rp 40.000/kg.',
            'metadata_agen' => [
                'waktu_label' => '10.24 WIB',
                'label_sumber' => 'Info Pasar (Internet)',
            ],
            'created_at' => $sekarang->copy()->subMinutes(27),
            'updated_at' => $sekarang->copy()->subMinutes(27),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiCfo->id,
            'pengirim' => 'pengguna',
            'peran_agen' => PeranAgenEnum::CFO->value,
            'isi_pesan' => 'Tambahkan Rp 50.000 untuk lembur Pak A dari upah pokok Rp 100.000, lalu siapkan spesifikasinya.',
            'metadata_agen' => ['waktu_label' => '10.25 WIB'],
            'created_at' => $sekarang->copy()->subMinutes(26),
            'updated_at' => $sekarang->copy()->subMinutes(26),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiCfo->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::CFO->value,
            'isi_pesan' => 'Siap, draf upah Pak A diperbarui menjadi Rp 150.000 (Pokok Rp 100.000 + Bonus Lembur Rp 50.000) dan siap ditinjau di Lonceng Notifikasi sebelum slip privat dikirim ke WA Pak A.',
            'metadata_agen' => [
                'waktu_label' => '10.25 WIB',
                'ringkasan_kolom' => [
                    ['label' => 'Penerima', 'nilai' => 'Pak A (Lapangan)', 'aksen' => false],
                    ['label' => 'Total Upah', 'nilai' => 'Rp 150.000', 'aksen' => false],
                    ['label' => 'Status', 'nilai' => 'Menunggu Persetujuan', 'aksen' => true],
                ],
            ],
            'created_at' => $sekarang->copy()->subMinutes(25),
            'updated_at' => $sekarang->copy()->subMinutes(25),
        ]);

        // 3. Sesi Nota Belanja Pak A + Draf Notifikasi kedua
        $sesiNota = SesiObrolanAgen::query()->forceCreate([
            'judul' => 'Cek Nota Belanja Pak A',
            'peran_agen' => PeranAgenEnum::WA->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'waktu_pesan_terakhir' => $sekarang->copy()->subHours(1),
        ]);

        $drafNota = DrafPersetujuanAgen::query()->create([
            'id_sesi_obrolan_agen' => $sesiNota->id,
            'kategori' => 'Laporan Nota / Belanja Pak A',
            'sumber_label' => 'WA · 08.12 WIB',
            'judul' => 'Foto Nota Toko Tani Makmur · Total -Rp 280.500',
            'ringkasan' => 'Mahakam Jagoan 2 botol + Pasak Mulsa 100 pcs → Gudang Utama & Kas.',
            'spesifikasi' => [
                ['label' => 'Toko', 'nilai' => 'Toko Tani Makmur'],
                ['label' => 'Nominal', 'nilai' => '-Rp 280.500'],
                ['label' => 'Tujuan', 'nilai' => 'Gudang Utama & Kas', 'aksen' => true],
            ],
            'status' => StatusDrafPersetujuanEnum::MENUNGGU->value,
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiNota->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::WA->value,
            'isi_pesan' => 'Nota belanja dari WhatsApp Pak A di Toko Tani Makmur senilai Rp 280.500 (Mahakam Jagoan 2 botol + Pasak Mulsa 100 pcs) telah diekstrak dan menunggu persetujuan di Lonceng Notifikasi.',
            'metadata_agen' => [
                'waktu_label' => '09.42 WIB',
                'id_draf_persetujuan' => $drafNota->id,
            ],
            'created_at' => $sekarang->copy()->subHours(1),
            'updated_at' => $sekarang->copy()->subHours(1),
        ]);

        // 4. Sesi Riwayat 7 Hari Terakhir
        $sesiH2o2 = SesiObrolanAgen::query()->forceCreate([
            'judul' => 'Takaran H2O2 Bab 1',
            'peran_agen' => PeranAgenEnum::AGRONOMI->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'waktu_pesan_terakhir' => $sekarang->copy()->subDays(3),
            'created_at' => $sekarang->copy()->subDays(3),
            'updated_at' => $sekarang->copy()->subDays(3),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiH2o2->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::AGRONOMI->value,
            'isi_pesan' => 'Untuk sterilisasi bedengan Bab 1 Lahan 2, konsentrasi H2O2 50% yang disarankan adalah 2 ml/L air pada H-5 sebelum pindah tanam.',
            'metadata_agen' => ['waktu_label' => '22 Des'],
            'created_at' => $sekarang->copy()->subDays(3),
            'updated_at' => $sekarang->copy()->subDays(3),
        ]);

        $sesiJadwal = SesiObrolanAgen::query()->forceCreate([
            'judul' => 'Jadwal Semprot Lahan 1',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'mode_persetujuan' => ModePersetujuanAgenEnum::MANUAL->value,
            'waktu_pesan_terakhir' => $sekarang->copy()->subDays(5),
            'created_at' => $sekarang->copy()->subDays(5),
            'updated_at' => $sekarang->copy()->subDays(5),
        ]);

        PesanObrolanAgen::query()->forceCreate([
            'id_sesi_obrolan_agen' => $sesiJadwal->id,
            'pengirim' => 'agen',
            'peran_agen' => PeranAgenEnum::MASTER->value,
            'isi_pesan' => 'Jadwal semprot fungisida preventif Lahan 1 ditetapkan setiap pukul 05.15 WIB dengan rotasi Dithane M-45 dan perekat Durastic.',
            'metadata_agen' => ['waktu_label' => '20 Des'],
            'created_at' => $sekarang->copy()->subDays(5),
            'updated_at' => $sekarang->copy()->subDays(5),
        ]);
    }
}
