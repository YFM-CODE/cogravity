<?php

namespace App\Http\Requests;

class KirimPesanAgenRequest extends BaseFormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'id_sesi_obrolan_agen' => ['nullable', 'uuid'],
            'peran_agen' => ['required', 'in:master,cfo,agronomi,gudang,wa'],
            'mode_persetujuan' => ['required', 'in:manual,otomatis'],
            'isi_pesan' => ['required', 'string', 'max:4000'],
            'lampiran' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'id_sesi_obrolan_agen' => 'sesi obrolan',
            'peran_agen' => 'peran agen',
            'mode_persetujuan' => 'mode persetujuan',
            'isi_pesan' => 'isi pesan',
            'lampiran' => 'berkas lampiran',
        ];
    }
}
