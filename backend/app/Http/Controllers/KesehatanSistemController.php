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
        DB::select('SELECT 1');

        try {
            $statusAgen = $this->agenAiService->cekKesehatan();
        } catch (\Throwable) {
            $statusAgen = ['status' => 'tidak_terjangkau'];
        }

        return Api::response(
            [
                'basis_data' => 'terhubung',
                'agen_ai' => $statusAgen,
            ],
            'Status kesehatan sistem berhasil diambil.',
            Response::HTTP_OK,
        );
    }
}
