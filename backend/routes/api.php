<?php

use App\Http\Controllers\KesehatanSistemController;
use App\Http\Controllers\WebhookWhatsappController;
use Illuminate\Support\Facades\Route;

Route::get('/kesehatan', [KesehatanSistemController::class, 'status']);

Route::post('/webhooks/whatsapp', [WebhookWhatsappController::class, 'terima'])
    ->middleware('throttle:60,1');
