<?php

namespace App\Traits;

use Carbon\Carbon;

trait HasFormattedTimestamps
{
    private function formatJakartaTimestamp($value): ?string
    {
        if (! $value) {
            return null;
        }

        return Carbon::parse($value)
            ->setTimezone('Asia/Jakarta')
            ->translatedFormat('Y-F-d');
    }

    public function getCreatedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }

    public function getUpdatedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }

    public function getDeletedAtAttribute($value): ?string
    {
        return $this->formatJakartaTimestamp($value);
    }
}
