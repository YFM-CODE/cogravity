import { router, useForm } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

import KomposerPesan, { type KomposerData } from '@/components/agen/KomposerPesan';
import AgenGreenMascot from '@/components/layout/AgenGreenMascot';
import type { PesanObrolanItem, SesiObrolanItem } from '@/types/agen';

interface RuangObrolanAktifProps {
    sesi: SesiObrolanItem;
    onOpenNotif: () => void;
}

function PesanAgen({
    pesan,
    labelAgen,
    onPilihSaran,
    onOpenNotif,
}: {
    pesan: PesanObrolanItem;
    labelAgen: string;
    onPilihSaran: (teks: string) => void;
    onOpenNotif: () => void;
}) {
    const meta = pesan.metadata_agen ?? {};
    const kolom = meta.ringkasan_kolom ?? [];
    const saran = meta.saran_balasan ?? [];
    const adaAksi = Boolean(meta.id_draf_persetujuan) || saran.length > 0;

    return (
        <div className="msg-enter flex items-start gap-3.5">
            <AgenGreenMascot size="sm" className="mt-0.5" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-ink">{labelAgen}</span>
                    {meta.label_sumber && (
                        <span className="rounded-full border border-cream-border bg-cream px-2 py-0.5 text-[11px] text-ink-muted">
                            {meta.label_sumber}
                        </span>
                    )}
                    <span className="text-[11.5px] text-ink-muted tabular-nums">{meta.waktu_label}</span>
                </div>
                <div className="flex flex-col gap-4 rounded-2xl rounded-tl-sm border border-cream-border bg-white px-5 py-4 shadow-editorial">
                    <p className="m-0 text-[14px] leading-[1.65] whitespace-pre-line text-ink">{pesan.isi_pesan}</p>

                    {kolom.length > 0 && (
                        <div className="grid grid-cols-1 gap-3 rounded-xl border border-cream-border bg-cream p-3.5 sm:grid-cols-3">
                            {kolom.map((k) => (
                                <div key={k.label} className="flex flex-col gap-0.5">
                                    <span className="text-[11px] tracking-wider text-ink-muted uppercase">{k.label}</span>
                                    <span
                                        className={`text-[13px] font-semibold tabular-nums ${k.aksen ? 'text-emerald-agen' : 'text-ink'}`}
                                    >
                                        {k.nilai}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {adaAksi && (
                        <div className="flex flex-wrap items-center gap-2.5">
                            {meta.id_draf_persetujuan && (
                                <button
                                    type="button"
                                    onClick={onOpenNotif}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-obsidian-card"
                                >
                                    <span>Tinjau Ulang Spesifikasi</span>
                                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                </button>
                            )}
                            {saran.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => onPilihSaran(s)}
                                    className="cursor-pointer rounded-full border border-cream-border bg-cream px-4 py-2 text-[12.5px] font-medium text-ink transition-colors hover:bg-cream-dim"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function RuangObrolanAktif({ sesi, onOpenNotif }: RuangObrolanAktifProps) {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const pesanList = sesi.pesan_obrolan ?? [];
    const isSubAgen = sesi.peran_agen !== 'master';

    const form = useForm<KomposerData>({
        id_sesi_obrolan_agen: sesi.id,
        peran_agen: sesi.peran_agen,
        mode_persetujuan: sesi.mode_persetujuan,
        isi_pesan: '',
        lampiran: null,
    });

    useEffect(() => {
        form.setData((prev) => ({
            ...prev,
            id_sesi_obrolan_agen: sesi.id,
            peran_agen: sesi.peran_agen,
            mode_persetujuan: sesi.mode_persetujuan,
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sesi.id, sesi.peran_agen, sesi.mode_persetujuan]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [pesanList.length, sesi.id]);

    const toggleMode = () => {
        const next = form.data.mode_persetujuan === 'manual' ? 'otomatis' : 'manual';
        form.setData('mode_persetujuan', next);
        router.patch(`/agen/sesi/${sesi.id}/mode`, { mode_persetujuan: next }, { preserveScroll: true, preserveState: true });
    };

    const konteks = sesi.konteks_draf;

    return (
        <section aria-label="Chat Agen" className="cream-stage-bg flex min-h-0 min-w-0 flex-1 flex-col justify-between overflow-hidden">
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-cream-border bg-cream/85 px-4 py-4 backdrop-blur-md lg:px-8">
                <div className="flex min-w-0 items-center gap-3.5">
                    {isSubAgen ? (
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-obsidian text-emerald-bright">
                            <span className="material-symbols-outlined text-[20px]">{sesi.ikon_agen}</span>
                        </span>
                    ) : (
                        <AgenGreenMascot size="md" />
                    )}
                    <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-2">
                            <h1 className="m-0 truncate text-[20px] leading-tight font-semibold tracking-tight text-ink">
                                {sesi.label_agen}
                            </h1>
                            {isSubAgen && (
                                <span className="shrink-0 rounded-full border border-cream-border bg-white px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                                    Fokus Sub-Agen
                                </span>
                            )}
                        </div>
                        <p className="m-0 truncate text-[12px] text-ink-muted">{sesi.subjudul_agen}</p>
                    </div>
                </div>
                {isSubAgen && (
                    <button
                        type="button"
                        onClick={() => router.get('/agen', { mode: 'baru' })}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cream-border bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-ink transition-all hover:border-ink/30"
                    >
                        <span className="material-symbols-outlined text-[16px] text-emerald-agen">arrow_back</span>
                        <span>Kembali ke Agen Master</span>
                    </button>
                )}
            </div>

            <div ref={scrollRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-7">
                <div className="mx-auto flex max-w-[760px] flex-col gap-6 lg:gap-7">
                    {konteks && (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-border bg-white p-4 shadow-editorial">
                            <div className="flex min-w-0 items-center gap-3.5">
                                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-cream-border bg-obsidian">
                                    <img src={konteks.gambar_pratinjau} alt={konteks.nama_lampiran} className="h-full w-full object-cover" />
                                </div>
                                <div className="flex min-w-0 flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[14px] font-semibold text-ink">{konteks.judul_draf}</span>
                                        <span className="inline-flex rounded-full bg-emerald-soft px-2.5 py-0.5 text-[11px] font-semibold text-emerald-agen">
                                            {konteks.status_label}
                                        </span>
                                    </div>
                                    <span className="text-[12.5px] text-ink-muted">
                                        Lampiran: <span className="font-medium text-ink">{konteks.nama_lampiran}</span> · {konteks.lokasi}
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onOpenNotif}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-border bg-cream px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-ink transition-colors hover:bg-cream-dim"
                            >
                                <span>Lihat Spesifikasi</span>
                                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                            </button>
                        </div>
                    )}

                    {pesanList.map((pesan) =>
                        pesan.pengirim === 'pengguna' ? (
                            <div key={pesan.id} className="msg-enter flex flex-col items-end gap-1.5">
                                <span className="text-[11.5px] text-ink-muted tabular-nums">
                                    Anda · {pesan.metadata_agen?.waktu_label}
                                </span>
                                {pesan.lampiran && (
                                    <a
                                        href={pesan.lampiran.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-cream-border bg-white px-3 py-1 text-[12px] font-medium text-ink no-underline"
                                    >
                                        <span className="material-symbols-outlined text-[15px] text-emerald-agen">image</span>
                                        {pesan.lampiran.nama_berkas}
                                    </a>
                                )}
                                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-obsidian px-5 py-3.5 text-[14px] leading-[1.65] whitespace-pre-line text-white shadow-editorial">
                                    {pesan.isi_pesan}
                                </div>
                            </div>
                        ) : (
                            <PesanAgen
                                key={pesan.id}
                                pesan={pesan}
                                labelAgen={sesi.label_agen}
                                onOpenNotif={onOpenNotif}
                                onPilihSaran={(teks) => form.setData('isi_pesan', teks)}
                            />
                        ),
                    )}

                    {form.processing && (
                        <div className="flex items-center gap-3.5">
                            <AgenGreenMascot size="sm" />
                            <span className="text-[13px] text-ink-muted">{sesi.label_agen} sedang menyusun jawaban...</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="shrink-0 px-4 pt-2 pb-5 lg:px-8">
                <div className="mx-auto flex max-w-[760px] flex-col gap-2">
                    <KomposerPesan
                        form={form}
                        placeholder={`Diskusikan revisi draf atau beri instruksi ke ${sesi.label_agen}...`}
                        onToggleMode={toggleMode}
                    />
                    <p className="m-0 text-center text-[11.5px] text-ink-muted">
                        {sesi.label_agen} bisa keliru. Periksa kembali takaran dan aturan sebelum diterapkan.
                    </p>
                </div>
            </div>
        </section>
    );
}
