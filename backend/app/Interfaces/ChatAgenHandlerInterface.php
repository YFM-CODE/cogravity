<?php

namespace App\Interfaces;

use App\Models\DrafPersetujuanAgen;
use App\Models\SesiObrolanAgen;
use Illuminate\Http\UploadedFile;

interface ChatAgenHandlerInterface
{
    /**
     * @param  array<string, mixed>  $payload
     * @return array{sesi: SesiObrolanAgen, draf: DrafPersetujuanAgen|null}
     */
    public function kirimPesan(?string $idUser, array $payload, ?UploadedFile $lampiran = null): array;

    public function putuskanDraf(string $idDraf, string $status): DrafPersetujuanAgen;
}
