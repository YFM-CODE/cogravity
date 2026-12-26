<?php

namespace App\Models;

use App\Traits\HasFormattedTimestamps;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class PesanObrolanAgen extends Model
{
    use HasFactory, HasFormattedTimestamps, HasUuids, SoftDeletes;

    protected $table = 'pesan_obrolan_agen';

    public $incrementing = false;

    protected $keyType = 'string';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'id_sesi_obrolan_agen',
        'pengirim',
        'peran_agen',
        'isi_pesan',
        'lampiran',
        'metadata_agen',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'lampiran' => 'array',
            'metadata_agen' => 'array',
        ];
    }

    public function sesiObrolan(): BelongsTo
    {
        return $this->belongsTo(SesiObrolanAgen::class, 'id_sesi_obrolan_agen', 'id');
    }
}
