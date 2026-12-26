<?php

namespace App\Models;

use App\Traits\HasFormattedTimestamps;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SesiObrolanAgen extends Model
{
    use HasFactory, HasFormattedTimestamps, HasUuids, SoftDeletes;

    protected $table = 'sesi_obrolan_agen';

    public $incrementing = false;

    protected $keyType = 'string';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'id_user',
        'judul',
        'peran_agen',
        'mode_persetujuan',
        'disematkan',
        'konteks_draf',
        'waktu_pesan_terakhir',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'disematkan' => 'boolean',
            'konteks_draf' => 'array',
            'waktu_pesan_terakhir' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_user', 'id');
    }

    public function pesanObrolan(): HasMany
    {
        return $this->hasMany(PesanObrolanAgen::class, 'id_sesi_obrolan_agen', 'id')
            ->orderBy('created_at', 'asc');
    }

    public function drafPersetujuan(): HasMany
    {
        return $this->hasMany(DrafPersetujuanAgen::class, 'id_sesi_obrolan_agen', 'id')
            ->orderBy('created_at', 'desc');
    }
}
