<?php

namespace App\Http\Controllers;

use App\Helpers\Api;
use App\Http\Requests\WebhookWhatsappStubRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class WebhookWhatsappController extends Controller
{
    public function terima(WebhookWhatsappStubRequest $request): JsonResponse
    {
        $validated = $request->validated();

        return Api::response(
            [
                'diterima' => true,
                'pengirim' => $validated['pengirim'],
            ],
            'Endpoint webhook WhatsApp siap menerima pesan.',
            Response::HTTP_ACCEPTED,
        );
    }
}
