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

    /**
     * @param  array<string, mixed>  $data
     */
    public function editDraf(string $idDraf, array $data): DrafPersetujuanAgen;

    public function putuskanDraf(string $idDraf, string $status): DrafPersetujuanAgen;
}
