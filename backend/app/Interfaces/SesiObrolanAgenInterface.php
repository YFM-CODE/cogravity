<?php

namespace App\Interfaces;

use App\Models\SesiObrolanAgen;
use Illuminate\Database\Eloquent\Collection;

interface SesiObrolanAgenInterface
{
    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, SesiObrolanAgen>
     */
    public function getDaftarRingkas(array $filters = [], int $limit = 30): Collection;

    public function findWithPesan(string $id): ?SesiObrolanAgen;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): SesiObrolanAgen;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(string $id, array $data): SesiObrolanAgen;

    public function delete(string $id): SesiObrolanAgen;
}
