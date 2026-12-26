<?php

namespace App\Http\Controllers;

use App\Helpers\Api;
use App\Interfaces\AgenAiInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class KesehatanSistemController extends Controller
{
    public function __construct(
        private readonly AgenAiInterface $agenAiService,
    ) {}

    public function status(): JsonResponse
    {
        $dbSehat = true;
        try {
            DB::select('SELECT 1');
        } catch (\Throwable) {
            $dbSehat = false;
        }

        try {
            $statusAgen = $this->agenAiService->cekKesehatan();
        } catch (\Throwable) {
            $statusAgen = ['status' => 'tidak_terjangkau'];
        }

        return Api::response(
            [
                'basis_data' => $dbSehat ? 'terhubung' : 'tidak_terhubung',
                'agen_ai' => $statusAgen,
            ],
            $dbSehat
                ? 'Status kesehatan sistem berhasil diambil.'
                : 'Basis data tidak dapat dijangkau.',
            $dbSehat ? Response::HTTP_OK : Response::HTTP_SERVICE_UNAVAILABLE,
        );
    }
}
