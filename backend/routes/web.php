<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'namaAplikasi' => config('app.name'),
        'versiLaravel' => app()->version(),
        'versiPhp' => PHP_VERSION,
    ]);
});
