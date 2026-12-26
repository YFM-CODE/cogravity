import { useForm } from '@inertiajs/react';

import KomposerPesan, { type KomposerData } from '@/components/agen/KomposerPesan';
import AgenGreenMascot from '@/components/layout/AgenGreenMascot';
import { DAFTAR_PERAN_AGEN } from '@/types/agen';

const PROMPT_CEPAT: ReadonlyArray<{ label: string; prompt: string }> = [
    { label: 'Takaran semprot Lahan 1', prompt: 'Hitung takaran semprot Dithane & Durastic untuk Lahan 1.' },
    { label: 'Sisa bedengan kemarin', prompt: 'Cek sisa 4 bedengan barat kemarin yang belum disemprot.' },
    { label: 'Catat foto nota', prompt: 'Saya ingin kirim foto nota belanja untuk dicek di Lonceng Notifikasi.' },
    { label: 'Harga cabai hari ini', prompt: 'Berapa referensi harga cabai rawit dan cabai merah hari ini?' },
];

export default function ObrolanBaruStage() {
    const form = useForm<KomposerData>({
        id_sesi_obrolan_agen: '',
        peran_agen: 'master',
        mode_persetujuan: 'manual',
        isi_pesan: '',
        lampiran: null,
    });

    return (
        <section
            aria-label="Mulai obrolan baru"
            className="cream-stage-bg thin-scroll flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10 lg:px-8"
        >
            <div className="flex w-full max-w-2xl flex-col items-center gap-6">
                <div className="flex flex-col items-center gap-4 text-center">
                    <AgenGreenMascot size="lg" />
                    <h1 className="m-0 text-[28px] font-semibold tracking-tight text-balance text-ink lg:text-[30px]">
                        Mau mulai dari mana hari ini?
                    </h1>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Pilih peran agen">
                    {DAFTAR_PERAN_AGEN.map((peran) => {
                        const aktif = form.data.peran_agen === peran.kode;
                        return (
                            <button
                                key={peran.kode}
                                type="button"
                                aria-pressed={aktif}
                                onClick={() => form.setData('peran_agen', peran.kode)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                                    aktif
                                        ? 'bg-obsidian text-white'
                                        : 'border border-cream-border bg-white text-ink hover:border-obsidian/30'
                                }`}
                            >
                                <span
                                    className={`material-symbols-outlined text-[16px] ${aktif ? 'text-emerald-bright' : 'text-ink-muted'}`}
                                >
                                    {peran.ikon}
                                </span>
                                {peran.labelLengkap}
                            </button>
                        );
                    })}
                </div>

                <div className="w-full">
                    <KomposerPesan
                        form={form}
                        rows={3}
                        placeholder="Tanya takaran obat, lapor bedengan, atau kirim foto nota..."
                        onToggleMode={() =>
                            form.setData(
                                'mode_persetujuan',
                                form.data.mode_persetujuan === 'manual' ? 'otomatis' : 'manual',
                            )
                        }
                    />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    {PROMPT_CEPAT.map((chip) => (
                        <button
                            key={chip.label}
                            type="button"
                            onClick={() => form.setData('isi_pesan', chip.prompt)}
                            className="cursor-pointer rounded-full border border-cream-border bg-white px-4 py-1.5 text-[13px] text-ink transition-colors hover:border-obsidian/40"
                        >
                            {chip.label}
                        </button>
                    ))}
                </div>

                <p className="m-0 text-center text-[11.5px] text-ink-muted">
                    Mode Manual mengirim setiap usulan perubahan ke Lonceng Notifikasi (Approval Gate) sebelum diterapkan.
                </p>
            </div>
        </section>
    );
}
