<?php

namespace App\Interfaces;

interface AgenAiInterface
{
    /**
     * @return array<string, mixed>
     */
    public function cekKesehatan(): array;

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function jalankanAgen(array $payload): array;
}
