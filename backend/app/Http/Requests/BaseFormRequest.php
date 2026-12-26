<?php

namespace App\Http\Requests;

use App\Helpers\Api;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Response;

abstract class BaseFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'Kolom :attribute wajib diisi.',
            'string' => 'Kolom :attribute harus berupa teks.',
            'max' => 'Kolom :attribute tidak boleh lebih dari :max karakter.',
            'integer' => 'Kolom :attribute harus berupa angka bulat.',
            'email' => 'Kolom :attribute harus berupa alamat email yang valid.',
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        if ($this->is('api/*') || ($this->expectsJson() && ! $this->header('X-Inertia'))) {
            throw new HttpResponseException(
                Api::response(
                    $validator->errors(),
                    'Validasi input gagal.',
                    Response::HTTP_UNPROCESSABLE_ENTITY,
                ),
            );
        }

        parent::failedValidation($validator);
    }
}
