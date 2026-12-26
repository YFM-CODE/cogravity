<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('sesi_obrolan_agen') && ! Schema::hasColumn('sesi_obrolan_agen', 'disematkan')) {
            Schema::table('sesi_obrolan_agen', function (Blueprint $table) {
                $table->boolean('disematkan')->default(false)->index()->after('mode_persetujuan');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('sesi_obrolan_agen') && Schema::hasColumn('sesi_obrolan_agen', 'disematkan')) {
            Schema::table('sesi_obrolan_agen', function (Blueprint $table) {
                $table->dropColumn('disematkan');
            });
        }
    }
};
