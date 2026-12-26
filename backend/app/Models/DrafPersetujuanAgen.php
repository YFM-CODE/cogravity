<?php

namespace App\Models;

use App\Traits\HasFormattedTimestamps;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class DrafPersetujuanAgen extends Model
{
    use HasFactory, HasFormattedTimestamps, HasUuids, SoftDeletes;

    protected $table = 'draf_persetujuan_agen';

    public $incrementing = false;

    protected $keyType = 'string';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'id_sesi_obrolan_agen',
        'kategori',
        'sumber_label',
        'judul',
        'ringkasan',
        'spesifikasi',
        'status',
        'diputuskan_pada',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'spesifikasi' => 'array',
            'diputuskan_pada' => 'datetime',
        ];
    }

    public function sesiObrolan(): BelongsTo
    {
        return $this->belongsTo(SesiObrolanAgen::class, 'id_sesi_obrolan_agen', 'id');
    }
}
