<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('draf_persetujuan_agen')) {
            Schema::create('draf_persetujuan_agen', function (Blueprint $table) {
                $table->uuid('id')->primary();
                $table->foreignUuid('id_sesi_obrolan_agen')
                    ->nullable()
                    ->index()
                    ->constrained('sesi_obrolan_agen')
                    ->nullOnDelete();
                $table->string('kategori', 80);
                $table->string('sumber_label', 80);
                $table->string('judul', 200);
                $table->text('ringkasan');
                $table->jsonb('spesifikasi')->nullable();
                $table->string('status', 30)->default('menunggu')->index();
                $table->timestamp('diputuskan_pada')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('draf_persetujuan_agen');
    }
};
