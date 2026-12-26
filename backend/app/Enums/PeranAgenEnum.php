<?php

namespace App\Enums;

enum PeranAgenEnum: string
{
    case MASTER = 'master';
    case CFO = 'cfo';
    case AGRONOMI = 'agronomi';
    case GUDANG = 'gudang';
    case WA = 'wa';

    public function label(): string
    {
        return match ($this) {
            self::MASTER => 'Agen Master',
            self::CFO => 'Agen CFO',
            self::AGRONOMI => 'Agen Agronomi',
            self::GUDANG => 'Agen Gudang',
            self::WA => 'Agen WhatsApp',
        };
    }

    public function subjudul(): string
    {
        return match ($this) {
            self::MASTER => 'Pengatur Utama Kebun Nusantara · Terhubung ke SOP & Lahan 1',
            self::CFO => 'Agen CFO (Keuangan) · Koordinasi via Agen Master',
            self::AGRONOMI => 'Agen Agronomi (SOP & Dosis) · Koordinasi via Agen Master',
            self::GUDANG => 'Agen Gudang (Stok Alat & Bahan) · Koordinasi via Agen Master',
            self::WA => 'Agen WhatsApp (Ekstraktor Lapangan) · Koordinasi via Agen Master',
        };
    }

    public function ikon(): string
    {
        return match ($this) {
            self::MASTER => 'smart_toy',
            self::CFO => 'payments',
            self::AGRONOMI => 'eco',
            self::GUDANG => 'inventory_2',
            self::WA => 'perm_phone_msg',
        };
    }
}
