<?php

use App\Http\Controllers\ChatAgenController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'namaAplikasi' => 'Agen',
        'tautanMasuk' => '/agen',
        'tautanDaftar' => '/agen',
        'tautanLupaSandi' => '/agen',
    ]);
});

Route::prefix('agen')->name('agen.')->group(function (): void {
    Route::get('/', [ChatAgenController::class, 'index'])->name('index');
    Route::post('/pesan', [ChatAgenController::class, 'kirimPesan'])->name('pesan.kirim');
    Route::patch('/sesi/{id}/judul', [ChatAgenController::class, 'ubahJudul'])
        ->whereUuid('id')
        ->name('sesi.judul');
    Route::patch('/sesi/{id}/pin', [ChatAgenController::class, 'pinSesi'])
        ->whereUuid('id')
        ->name('sesi.pin');
    Route::delete('/sesi/{id}', [ChatAgenController::class, 'hapusSesi'])
        ->whereUuid('id')
        ->name('sesi.hapus');
    Route::patch('/sesi/{id}/mode', [ChatAgenController::class, 'ubahMode'])
        ->whereUuid('id')
        ->name('sesi.mode');
    Route::patch('/draf/{id}/edit', [ChatAgenController::class, 'editDraf'])
        ->whereUuid('id')
        ->name('draf.edit');
    Route::patch('/draf/{id}', [ChatAgenController::class, 'putuskanDraf'])
        ->whereUuid('id')
        ->name('draf.putuskan');
    Route::get('/lampiran/{berkas}', [ChatAgenController::class, 'lampiran'])
        ->where('berkas', '[A-Za-z0-9._-]+')
        ->name('lampiran');
});
