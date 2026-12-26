export type PeranAgen = 'master' | 'cfo' | 'agronomi' | 'gudang' | 'wa';

export type FilterPeranAgen = 'semua' | PeranAgen;

export type ModePersetujuan = 'manual' | 'otomatis';

export interface LampiranPesan {
    nama_berkas: string;
    path_berkas?: string;
    mime_type?: string;
    url: string;
}

export interface KolomRingkasan {
    label: string;
    nilai: string;
    aksen?: boolean;
}

export interface MetadataPesanAgen {
    waktu_label?: string;
    label_sumber?: string | null;
    ringkasan_kolom?: KolomRingkasan[];
    saran_balasan?: string[];
    id_draf_persetujuan?: string | null;
}

export interface PesanObrolanItem {
    id: string;
    id_sesi_obrolan_agen: string;
    pengirim: 'pengguna' | 'agen';
    peran_agen?: PeranAgen | null;
    isi_pesan: string;
    lampiran?: LampiranPesan | null;
    metadata_agen: MetadataPesanAgen;
    created_at?: string | null;
}

export interface KonteksDrafSesi {
    id_draf?: string;
    judul_draf: string;
    status_label: string;
    nama_lampiran: string;
    lokasi: string;
    gambar_pratinjau: string;
}

export interface SesiObrolanItem {
    id: string;
    judul: string;
    peran_agen: PeranAgen;
    label_agen: string;
    subjudul_agen: string;
    ikon_agen: string;
    mode_persetujuan: ModePersetujuan;
    disematkan?: boolean;
    konteks_draf?: KonteksDrafSesi | null;
    kelompok_waktu: 'hari_ini' | 'sebelumnya';
    waktu_ringkas: string;
    pesan_obrolan?: PesanObrolanItem[];
}

export interface DrafPersetujuanItem {
    id: string;
    id_sesi_obrolan_agen?: string | null;
    kategori: string;
    sumber_label: string;
    judul: string;
    ringkasan: string;
    spesifikasi: KolomRingkasan[];
    status: 'menunggu' | 'disetujui' | 'dihapus';
}

export const DAFTAR_PERAN_AGEN: ReadonlyArray<{
    kode: PeranAgen;
    labelPendek: string;
    labelLengkap: string;
    ikon: string;
}> = [
    { kode: 'master', labelPendek: 'Master', labelLengkap: 'Agen Master', ikon: 'smart_toy' },
    { kode: 'cfo', labelPendek: 'CFO', labelLengkap: 'Agen CFO', ikon: 'payments' },
    { kode: 'agronomi', labelPendek: 'Agronomi', labelLengkap: 'Agen Agronomi', ikon: 'eco' },
    { kode: 'gudang', labelPendek: 'Gudang', labelLengkap: 'Agen Gudang', ikon: 'inventory_2' },
    { kode: 'wa', labelPendek: 'WA', labelLengkap: 'Agen WhatsApp', ikon: 'perm_phone_msg' },
];
