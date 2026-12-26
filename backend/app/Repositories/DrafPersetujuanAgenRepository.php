<?php

namespace App\Repositories;

use App\Enums\StatusDrafPersetujuanEnum;
use App\Interfaces\DrafPersetujuanAgenInterface;
use App\Models\DrafPersetujuanAgen;
use Illuminate\Database\Eloquent\Collection;

class DrafPersetujuanAgenRepository implements DrafPersetujuanAgenInterface
{
    public function getByStatus(string $status, int $limit = 25): Collection
    {
        return DrafPersetujuanAgen::query()
            ->where('status', $status)
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function getArsip(int $limit = 25): Collection
    {
        return DrafPersetujuanAgen::query()
            ->whereIn('status', [
                StatusDrafPersetujuanEnum::DISETUJUI->value,
                StatusDrafPersetujuanEnum::DIHAPUS->value,
            ])
            ->orderByDesc('diputuskan_pada')
            ->orderByDesc('updated_at')
            ->limit($limit)
            ->get();
    }

    public function find(string $id): ?DrafPersetujuanAgen
    {
        return DrafPersetujuanAgen::query()->find($id);
    }

    public function create(array $data): DrafPersetujuanAgen
    {
        return DrafPersetujuanAgen::query()->create($data);
    }

    public function update(string $id, array $data): DrafPersetujuanAgen
    {
        $draf = DrafPersetujuanAgen::query()->findOrFail($id);
        $draf->update($data);

        return $draf;
    }
}
