<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PesanObrolanAgenResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'id_sesi_obrolan_agen' => $this->id_sesi_obrolan_agen,
            'pengirim' => $this->pengirim,
            'peran_agen' => $this->peran_agen,
            'isi_pesan' => $this->isi_pesan,
            'lampiran' => $this->lampiran,
            'metadata_agen' => $this->metadata_agen ?? [],
            'created_at' => $this->created_at,
        ];
    }
}
