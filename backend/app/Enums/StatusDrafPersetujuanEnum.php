<?php

namespace App\Enums;

enum StatusDrafPersetujuanEnum: string
{
    case MENUNGGU = 'menunggu';
    case DISETUJUI = 'disetujui';
    case DIHAPUS = 'dihapus';
}
