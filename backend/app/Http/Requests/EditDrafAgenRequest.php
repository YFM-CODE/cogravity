<?php

namespace App\Http\Requests;

class EditDrafAgenRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'kategori' => ['required', 'string', 'max:80'],
            'judul' => ['required', 'string', 'max:200'],
            'ringkasan' => ['required', 'string', 'max:2000'],
            'spesifikasi' => ['nullable', 'array', 'max:12'],
            'spesifikasi.*.label' => ['required', 'string', 'max:80'],
            'spesifikasi.*.nilai' => ['required', 'string', 'max:200'],
            'spesifikasi.*.aksen' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'kategori' => 'kategori draf',
            'judul' => 'judul draf',
            'ringkasan' => 'ringkasan draf',
            'spesifikasi' => 'parameter spesifikasi',
            'spesifikasi.*.label' => 'nama parameter',
            'spesifikasi.*.nilai' => 'nilai parameter',
        ];
    }
}
