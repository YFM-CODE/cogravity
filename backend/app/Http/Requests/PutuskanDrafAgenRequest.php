<?php

namespace App\Http\Requests;

class PutuskanDrafAgenRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'in:disetujui,dihapus'],
        ];
    }
}
