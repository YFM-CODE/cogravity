<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DrafPersetujuanAgenResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $rawCreated = $this->getRawOriginal('created_at');
        $waktu = $rawCreated
            ? Carbon::parse($rawCreated)->setTimezone('Asia/Jakarta')->format('H.i').' WIB'
            : '';

        return [
            'id' => $this->id,
            'id_sesi_obrolan_agen' => $this->id_sesi_obrolan_agen,
            'kategori' => $this->kategori,
            'sumber_label' => $this->sumber_label ?: $waktu,
            'judul' => $this->judul,
            'ringkasan' => $this->ringkasan,
            'spesifikasi' => $this->spesifikasi ?? [],
            'status' => $this->status,
        ];
    }
}
