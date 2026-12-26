<?php

namespace App\Interfaces;

use App\Models\DrafPersetujuanAgen;
use Illuminate\Database\Eloquent\Collection;

interface DrafPersetujuanAgenInterface
{
    /**
     * @return Collection<int, DrafPersetujuanAgen>
     */
    public function getByStatus(string $status, int $limit = 25): Collection;

    /**
     * @return Collection<int, DrafPersetujuanAgen>
     */
    public function getArsip(int $limit = 25): Collection;

    public function find(string $id): ?DrafPersetujuanAgen;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DrafPersetujuanAgen;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(string $id, array $data): DrafPersetujuanAgen;
}
