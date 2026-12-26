<?php

namespace App\Helpers;

use Illuminate\Database\Eloquent\Builder;

class QueryFilterHelper
{
    public static function apply(
        Builder $query,
        array $filters,
        array $searchColumns = [],
        string $dateColumn = 'created_at',
    ): Builder {
        $likeOperator = $query->getConnection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        return $query
            ->when($filters['date'] ?? null, fn ($q, $date) => $q->whereDate($dateColumn, $date))
            ->when($filters['date_from'] ?? null, fn ($q, $from) => $q->whereDate($dateColumn, '>=', $from))
            ->when($filters['date_to'] ?? null, fn ($q, $to) => $q->whereDate($dateColumn, '<=', $to))
            ->when($filters['month'] ?? null, fn ($q, $month) => $q->whereMonth($dateColumn, $month))
            ->when($filters['year'] ?? null, fn ($q, $year) => $q->whereYear($dateColumn, $year))
            ->when($filters['search'] ?? null, function ($q, $search) use ($searchColumns, $likeOperator): void {
                if (empty($searchColumns)) {
                    return;
                }

                $q->where(function ($subQuery) use ($search, $searchColumns, $likeOperator): void {
                    foreach ($searchColumns as $column) {
                        if (str_contains($column, '.')) {
                            $parts = explode('.', $column);
                            $relation = implode('.', array_slice($parts, 0, -1));
                            $field = end($parts);

                            $subQuery->orWhereHas(
                                $relation,
                                fn ($rq) => $rq->where($field, $likeOperator, "%{$search}%"),
                            );
                        } else {
                            $subQuery->orWhere($column, $likeOperator, "%{$search}%");
                        }
                    }
                });
            });
    }

    public static function applySorting(
        Builder $query,
        array $filters,
        array $allowedColumns = ['created_at'],
        string $defaultSort = 'created_at',
        string $defaultDirection = 'desc',
    ): Builder {
        $sortBy = $filters['sort_by'] ?? $defaultSort;
        $sortBy = in_array($sortBy, $allowedColumns, true) ? $sortBy : $defaultSort;

        $direction = strtolower((string) ($filters['sort_direction'] ?? $defaultDirection));
        $direction = in_array($direction, ['asc', 'desc'], true) ? $direction : $defaultDirection;

        return $query->orderBy($sortBy, $direction);
    }
}
