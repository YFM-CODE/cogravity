<?php

namespace App\Http\Requests;

class WebhookWhatsappStubRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'pengirim' => ['required', 'string', 'max:30'],
            'pesan' => ['nullable', 'string', 'max:4000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'pengirim' => 'nomor pengirim',
            'pesan' => 'isi pesan',
        ];
    }
}
