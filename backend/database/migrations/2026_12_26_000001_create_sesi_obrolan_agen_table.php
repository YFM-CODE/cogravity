<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('sesi_obrolan_agen')) {
            Schema::create('sesi_obrolan_agen', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->foreignUuid('id_user')->nullable()->index()->constrained('users')->nullOnDelete();
                $table->string('judul', 180);
                $table->string('peran_agen', 30)->default('master')->index();
                $table->string('mode_persetujuan', 20)->default('manual');
                $table->jsonb('konteks_draf')->nullable();
                $table->timestamp('waktu_pesan_terakhir')->nullable()->index();
                $table->timestamps();
                $table->softDeletes();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('sesi_obrolan_agen');
    }
};
