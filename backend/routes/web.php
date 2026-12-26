<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    // shortcut: arahkan tautanMasuk/tautanDaftar/tautanLupaSandi ke route autentikasi saat modul auth 2 peran dibuat
    return Inertia::render('Welcome', [
        'namaAplikasi' => 'Agen',
        'tautanMasuk' => '#mulai',
        'tautanDaftar' => '#mulai',
        'tautanLupaSandi' => '#mulai',
    ]);
});
