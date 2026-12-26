<?php

namespace App\Http\Resources;

use App\Enums\PeranAgenEnum;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SesiObrolanAgenResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $enumPeran = PeranAgenEnum::tryFrom((string) $this->peran_agen) ?? PeranAgenEnum::MASTER;
        $rawWaktu = $this->getRawOriginal('waktu_pesan_terakhir') ?: $this->getRawOriginal('created_at');
        $carbonWaktu = $rawWaktu ? Carbon::parse($rawWaktu)->setTimezone('Asia/Jakarta') : Carbon::now('Asia/Jakarta');
        $isHariIni = $carbonWaktu->isSameDay(Carbon::now('Asia/Jakarta'));

        return [
            'id' => $this->id,
            'judul' => $this->judul,
            'peran_agen' => $enumPeran->value,
            'label_agen' => $enumPeran->label(),
            'subjudul_agen' => $enumPeran->subjudul(),
            'ikon_agen' => $enumPeran->ikon(),
            'mode_persetujuan' => $this->mode_persetujuan,
            'disematkan' => (bool) $this->disematkan,
            'konteks_draf' => $this->konteks_draf,
            'kelompok_waktu' => $isHariIni ? 'hari_ini' : 'sebelumnya',
            'waktu_ringkas' => $isHariIni
                ? $carbonWaktu->format('H.i')
                : $carbonWaktu->translatedFormat('d M'),
            'pesan_obrolan' => $this->whenLoaded(
                'pesanObrolan',
                fn () => PesanObrolanAgenResource::collection($this->pesanObrolan)->resolve(),
            ),
        ];
    }
}
