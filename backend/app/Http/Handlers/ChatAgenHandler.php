<?php

namespace App\Http\Handlers;

use App\Enums\ModePersetujuanAgenEnum;
use App\Enums\PeranAgenEnum;
use App\Enums\StatusDrafPersetujuanEnum;
use App\Interfaces\AgenAiInterface;
use App\Interfaces\ChatAgenHandlerInterface;
use App\Interfaces\DrafPersetujuanAgenInterface;
use App\Interfaces\PesanObrolanAgenInterface;
use App\Interfaces\SesiObrolanAgenInterface;
use App\Models\DrafPersetujuanAgen;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ChatAgenHandler implements ChatAgenHandlerInterface
{
    public function __construct(
        private readonly SesiObrolanAgenInterface $sesiRepository,
        private readonly PesanObrolanAgenInterface $pesanRepository,
        private readonly DrafPersetujuanAgenInterface $drafRepository,
        private readonly AgenAiInterface $agenAiService,
    ) {}

    public function kirimPesan(?string $idUser, array $payload, ?UploadedFile $lampiran = null): array
    {
        $sekarang = Carbon::now('Asia/Jakarta');
        $waktuLabel = $sekarang->format('H.i').' WIB';
        $peranAgen = $payload['peran_agen'] ?? PeranAgenEnum::MASTER->value;
        $modePersetujuan = $payload['mode_persetujuan'] ?? ModePersetujuanAgenEnum::MANUAL->value;
        $isiPesan = trim((string) $payload['isi_pesan']);

        $sesi = null;
        if (! empty($payload['id_sesi_obrolan_agen'])) {
            $sesi = $this->sesiRepository->findWithPesan((string) $payload['id_sesi_obrolan_agen']);
        }

        $riwayatSebelumnya = [];
        if ($sesi) {
            $riwayatSebelumnya = $this->pesanRepository->getRiwayatTerakhir($sesi->id, 6)
                ->map(fn ($p) => [
                    'pengirim' => $p->pengirim,
                    'isi_pesan' => $p->isi_pesan,
                ])
                ->values()
                ->all();
        }

        $storedPath = null;
        $dataLampiran = null;
        $mediaUntukAgen = [];

        if ($lampiran) {
            $uploaded = Storage::disk('media')->putFile('chat-agen', $lampiran);
            if ($uploaded !== false) {
                $storedPath = $uploaded;
                $basename = basename($storedPath);
                $mimeType = $lampiran->getMimeType() ?: 'image/jpeg';
                $isGambar = str_starts_with($mimeType, 'image/');

                $dataLampiran = [
                    'nama_berkas' => $lampiran->getClientOriginalName(),
                    'path_berkas' => $storedPath,
                    'mime_type' => $mimeType,
                    'url' => route('agen.lampiran', ['berkas' => $basename], false),
                ];

                if ($isGambar) {
                    $mediaUntukAgen[] = [
                        'tipe' => 'gambar',
                        'path_berkas' => $storedPath,
                        'mime_type' => $mimeType,
                    ];
                }
            }
        }

        try {
            $hasilAgen = $this->agenAiService->jalankanAgen([
                'instruksi' => $isiPesan,
                'sumber' => 'web',
                'peran_agen' => $peranAgen,
                'mode_persetujuan' => $modePersetujuan,
                'riwayat' => $riwayatSebelumnya,
                'media' => $mediaUntukAgen,
            ]);
        } catch (\Throwable) {
            $enumPeran = PeranAgenEnum::tryFrom($peranAgen) ?? PeranAgenEnum::MASTER;
            $hasilAgen = [
                'balasan_teks' => "{$enumPeran->label()} sedang terputus sementara dari mesin penalaran internal. Pesan Anda sudah tersimpan; silakan kirim ulang sesaat lagi.",
                'label_sumber' => 'Mode Siaga Lokal',
                'ringkasan_kolom' => [],
                'saran_balasan' => [],
                'usulan_draf' => null,
            ];
        }

        try {
            return DB::transaction(function () use (
                $sesi,
                $idUser,
                $lampiran,
                $isiPesan,
                $peranAgen,
                $modePersetujuan,
                $sekarang,
                $waktuLabel,
                $dataLampiran,
                $hasilAgen,
            ): array {
                if (! $sesi) {
                    $judulAwal = $lampiran
                        ? 'Lampiran: '.$lampiran->getClientOriginalName()
                        : Str::limit($isiPesan, 54, '...');

                    $sesi = $this->sesiRepository->create([
                        'id_user' => $idUser,
                        'judul' => $judulAwal,
                        'peran_agen' => $peranAgen,
                        'mode_persetujuan' => $modePersetujuan,
                        'waktu_pesan_terakhir' => $sekarang,
                    ]);
                }

                $this->pesanRepository->create([
                    'id_sesi_obrolan_agen' => $sesi->id,
                    'pengirim' => 'pengguna',
                    'peran_agen' => $peranAgen,
                    'isi_pesan' => $isiPesan,
                    'lampiran' => $dataLampiran,
                    'metadata_agen' => [
                        'waktu_label' => $waktuLabel,
                    ],
                ]);

                $drafBaru = null;
                $usulanDraf = $hasilAgen['usulan_draf'] ?? null;

                if (is_array($usulanDraf) && ! empty($usulanDraf['judul'])) {
                    $statusDraf = $modePersetujuan === ModePersetujuanAgenEnum::OTOMATIS->value
                        ? StatusDrafPersetujuanEnum::DISETUJUI->value
                        : StatusDrafPersetujuanEnum::MENUNGGU->value;

                    $drafBaru = $this->drafRepository->create([
                        'id_sesi_obrolan_agen' => $sesi->id,
                        'kategori' => (string) ($usulanDraf['kategori'] ?? 'Usulan Agen AI'),
                        'sumber_label' => (string) ($usulanDraf['sumber_label'] ?? 'Chat Agen'),
                        'judul' => (string) $usulanDraf['judul'],
                        'ringkasan' => (string) ($usulanDraf['ringkasan'] ?? $isiPesan),
                        'spesifikasi' => $hasilAgen['ringkasan_kolom'] ?? [],
                        'status' => $statusDraf,
                        'diputuskan_pada' => $statusDraf === StatusDrafPersetujuanEnum::DISETUJUI->value ? $sekarang : null,
                    ]);
                }

                $this->pesanRepository->create([
                    'id_sesi_obrolan_agen' => $sesi->id,
                    'pengirim' => 'agen',
                    'peran_agen' => $peranAgen,
                    'isi_pesan' => (string) ($hasilAgen['balasan_teks'] ?? 'Instruksi telah diproses.'),
                    'metadata_agen' => [
                        'waktu_label' => $waktuLabel,
                        'label_sumber' => $hasilAgen['label_sumber'] ?? null,
                        'ringkasan_kolom' => $hasilAgen['ringkasan_kolom'] ?? [],
                        'saran_balasan' => $hasilAgen['saran_balasan'] ?? [],
                        'id_draf_persetujuan' => $drafBaru?->id,
                    ],
                ]);

                $updateSesi = [
                    'peran_agen' => $peranAgen,
                    'mode_persetujuan' => $modePersetujuan,
                    'waktu_pesan_terakhir' => Carbon::now('Asia/Jakarta'),
                ];

                if ($drafBaru) {
                    $updateSesi['konteks_draf'] = [
                        'id_draf' => $drafBaru->id,
                        'judul_draf' => 'Draf Aktif · '.$drafBaru->judul,
                        'status_label' => $drafBaru->status === StatusDrafPersetujuanEnum::DISETUJUI->value
                            ? 'Disetujui Otomatis'
                            : 'Menunggu Persetujuan',
                        'nama_lampiran' => $dataLampiran['nama_berkas'] ?? $drafBaru->kategori,
                        'lokasi' => 'Kebun Nusantara',
                        'gambar_pratinjau' => $dataLampiran['url'] ?? '/images/welcome/lahan_kebun_utara.jpg',
                    ];
                }

                $sesiTerbaru = $this->sesiRepository->update($sesi->id, $updateSesi);

                return [
                    'sesi' => $sesiTerbaru,
                    'draf' => $drafBaru,
                ];
            });
        } catch (\Throwable $e) {
            if ($storedPath !== null) {
                Storage::disk('media')->delete($storedPath);
            }

            throw $e;
        }
    }

    public function editDraf(string $idDraf, array $data): DrafPersetujuanAgen
    {
        $spesifikasi = collect($data['spesifikasi'] ?? [])
            ->map(fn (array $item): array => [
                'label' => trim((string) $item['label']),
                'nilai' => trim((string) $item['nilai']),
                'aksen' => (bool) ($item['aksen'] ?? false),
            ])
            ->values()
            ->all();

        $draf = $this->drafRepository->update($idDraf, [
            'kategori' => trim((string) $data['kategori']),
            'judul' => trim((string) $data['judul']),
            'ringkasan' => trim((string) $data['ringkasan']),
            'spesifikasi' => $spesifikasi,
        ]);

        if ($draf->id_sesi_obrolan_agen) {
            $sesi = $this->sesiRepository->findWithPesan($draf->id_sesi_obrolan_agen);
            if ($sesi && is_array($sesi->konteks_draf)) {
                $konteks = $sesi->konteks_draf;
                $konteks['judul_draf'] = 'Draf Aktif · '.$draf->judul;
                $this->sesiRepository->update($sesi->id, ['konteks_draf' => $konteks]);
            }
        }

        return $draf;
    }

    public function putuskanDraf(string $idDraf, string $status): DrafPersetujuanAgen
    {
        if (! in_array($status, [
            StatusDrafPersetujuanEnum::DISETUJUI->value,
            StatusDrafPersetujuanEnum::DIHAPUS->value,
        ], true)) {
            throw new \DomainException('Keputusan draf tidak valid.');
        }

        $drafSaatIni = $this->drafRepository->find($idDraf);
        if (! $drafSaatIni) {
            throw new ModelNotFoundException('Draf persetujuan tidak ditemukan.');
        }

        if ($drafSaatIni->status !== StatusDrafPersetujuanEnum::MENUNGGU->value) {
            throw new \DomainException('Draf ini sudah diputuskan sebelumnya.');
        }

        $draf = $this->drafRepository->update($idDraf, [
            'status' => $status,
            'diputuskan_pada' => Carbon::now('Asia/Jakarta'),
        ]);

        if ($draf->id_sesi_obrolan_agen) {
            $sesi = $this->sesiRepository->findWithPesan($draf->id_sesi_obrolan_agen);
            if ($sesi && is_array($sesi->konteks_draf)) {
                $konteks = $sesi->konteks_draf;
                $konteks['status_label'] = $status === StatusDrafPersetujuanEnum::DISETUJUI->value
                    ? 'Disetujui'
                    : 'Diarsipkan';
                $this->sesiRepository->update($sesi->id, ['konteks_draf' => $konteks]);
            }
        }

        return $draf;
    }
}
