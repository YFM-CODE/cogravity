<?php

namespace App\Helpers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class Api
{
    public static function response(
        mixed $data,
        string $message,
        int $statusCode = Response::HTTP_OK,
        array $meta = [],
        ?string $status = null,
    ): JsonResponse {
        $status ??= $statusCode >= 400 ? 'error' : 'success';

        return response()->json([
            'meta' => array_merge([
                'code' => $statusCode,
                'status' => $status,
                'message' => $message,
            ], $meta),
            'data' => $data,
        ], $statusCode);
    }
}
