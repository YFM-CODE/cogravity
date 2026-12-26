<?php

namespace App\Http\Requests;

class UbahModeSesiAgenRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'mode_persetujuan' => ['required', 'in:manual,otomatis'],
        ];
    }
}
