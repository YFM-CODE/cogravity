<?php

namespace App\Services;

use App\Interfaces\AgenAiInterface;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;

class AgenAiService implements AgenAiInterface
{
    private function client(): PendingRequest
    {
        return Http::baseUrl((string) config('services.ai_agent.base_url'))
            ->timeout((int) config('services.ai_agent.timeout', 30))
            ->retry(2, 200, throw: false)
            ->acceptJson()
            ->withHeaders([
                'X-Internal-Token' => (string) config('services.ai_agent.internal_token'),
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function cekKesehatan(): array
    {
        $response = $this->client()->get('/health');

        if (! $response->successful()) {
            throw new \RuntimeException('Layanan Agen AI tidak merespons dengan benar.');
        }

        return (array) $response->json();
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function jalankanAgen(array $payload): array
    {
        $response = $this->client()->post('/agent/run', $payload);

        if (! $response->successful()) {
            throw new \RuntimeException('Gagal menjalankan Layanan Agen AI.');
        }

        return (array) $response->json();
    }
}
