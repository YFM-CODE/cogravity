<?php

namespace App\Repositories;

use App\Interfaces\PesanObrolanAgenInterface;
use App\Models\PesanObrolanAgen;
use Illuminate\Database\Eloquent\Collection;

class PesanObrolanAgenRepository implements PesanObrolanAgenInterface
{
    public function getBySesi(string $idSesi, int $limit = 100): Collection
    {
        return PesanObrolanAgen::query()
            ->where('id_sesi_obrolan_agen', $idSesi)
            ->orderBy('created_at', 'asc')
            ->limit($limit)
            ->get();
    }

    public function getRiwayatTerakhir(string $idSesi, int $limit = 8): Collection
    {
        return PesanObrolanAgen::query()
            ->where('id_sesi_obrolan_agen', $idSesi)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->reverse()
            ->values();
    }

    public function create(array $data): PesanObrolanAgen
    {
        return PesanObrolanAgen::query()->create($data);
    }
}
