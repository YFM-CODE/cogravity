<?php

namespace App\Http\Requests;

class IndexChatAgenRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'sesi' => ['nullable', 'uuid'],
            'mode' => ['nullable', 'in:aktif,baru'],
            'peran_agen' => ['nullable', 'in:semua,master,cfo,agronomi,gudang,wa'],
            'search' => ['nullable', 'string', 'max:120'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ];
    }
}
