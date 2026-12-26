<?php

namespace App\Repositories;

use App\Helpers\QueryFilterHelper;
use App\Interfaces\SesiObrolanAgenInterface;
use App\Models\SesiObrolanAgen;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class SesiObrolanAgenRepository implements SesiObrolanAgenInterface
{
    /**
     * @param  array<string, mixed>  $filters
     */
    private function buildFilteredQuery(array $filters): Builder
    {
        $peran = $filters['peran_agen'] ?? null;

        $query = SesiObrolanAgen::query()
            ->when(
                $peran && $peran !== 'semua',
                fn (Builder $q) => $q->where('peran_agen', $peran),
            );

        $query = QueryFilterHelper::apply(
            query: $query,
            filters: $filters,
            searchColumns: ['judul', 'pesanObrolan.isi_pesan'],
            dateColumn: 'waktu_pesan_terakhir',
        );

        $query->orderByDesc('disematkan');

        return QueryFilterHelper::applySorting(
            query: $query,
            filters: $filters,
            allowedColumns: ['waktu_pesan_terakhir', 'created_at', 'judul'],
            defaultSort: 'waktu_pesan_terakhir',
            defaultDirection: 'desc',
        );
    }

    public function getDaftarRingkas(array $filters = [], int $limit = 30): Collection
    {
        return $this->buildFilteredQuery($filters)->limit($limit)->get();
    }

    public function findWithPesan(string $id): ?SesiObrolanAgen
    {
        return SesiObrolanAgen::with(['pesanObrolan'])->find($id);
    }

    public function create(array $data): SesiObrolanAgen
    {
        return SesiObrolanAgen::query()->create($data);
    }

    public function update(string $id, array $data): SesiObrolanAgen
    {
        $sesi = SesiObrolanAgen::query()->findOrFail($id);
        $sesi->update($data);

        return $sesi;
    }

    public function delete(string $id): SesiObrolanAgen
    {
        $sesi = SesiObrolanAgen::query()->findOrFail($id);
        $sesi->delete();

        return $sesi;
    }
}
