<?php

namespace App\Interfaces;

use App\Models\PesanObrolanAgen;
use Illuminate\Database\Eloquent\Collection;

interface PesanObrolanAgenInterface
{
    /**
     * @return Collection<int, PesanObrolanAgen>
     */
    public function getBySesi(string $idSesi, int $limit = 100): Collection;

    /**
     * @return Collection<int, PesanObrolanAgen>
     */
    public function getRiwayatTerakhir(string $idSesi, int $limit = 8): Collection;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PesanObrolanAgen;
}
