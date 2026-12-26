<?php

namespace App\Helpers;

class FileHelper
{
    public static function resolveSafePath(string $baseDirectory, string $relativePath): string
    {
        $realBase = realpath($baseDirectory);
        if ($realBase === false) {
            throw new \InvalidArgumentException('Direktori dasar penyimpanan tidak ditemukan.');
        }

        $normalizedRelative = ltrim(str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $relativePath), DIRECTORY_SEPARATOR);
        $candidate = $realBase.DIRECTORY_SEPARATOR.$normalizedRelative;
        $realTarget = realpath($candidate);

        if ($realTarget === false) {
            throw new \InvalidArgumentException('Berkas tidak ditemukan atau jalur tidak valid.');
        }

        $basePrefix = rtrim($realBase, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR;
        if (! str_starts_with($realTarget, $basePrefix)) {
            throw new \InvalidArgumentException('Akses jalur berkas di luar direktori yang diizinkan ditolak.');
        }

        return $realTarget;
    }
}
