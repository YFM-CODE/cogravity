<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('pesan_obrolan_agen')) {
            Schema::create('pesan_obrolan_agen', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->foreignUuid('id_sesi_obrolan_agen')
                    ->index()
                    ->constrained('sesi_obrolan_agen')
                    ->cascadeOnDelete();
                $table->string('pengirim', 20)->index();
                $table->string('peran_agen', 30)->nullable();
                $table->text('isi_pesan');
                $table->jsonb('lampiran')->nullable();
                $table->jsonb('metadata_agen')->nullable();
                $table->timestamps();
                $table->softDeletes();

                $table->index(['id_sesi_obrolan_agen', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('pesan_obrolan_agen');
    }
};
