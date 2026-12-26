import { router, useForm } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

import KomposerPesan, { type KomposerData } from '@/components/agen/KomposerPesan';
import AgenGreenMascot from '@/components/layout/AgenGreenMascot';
import type { DrafPersetujuanItem, PesanObrolanItem, SesiObrolanItem } from '@/types/agen';

interface RuangObrolanAktifProps {
    sesi: SesiObrolanItem;
    semuaDraf: DrafPersetujuanItem[];
    onOpenDraf: (draf: DrafPersetujuanItem) => void;
    onOpenNotif: () => void;
}

function PesanAgenFokus({
    pesan,
    drafTerkait,
    onPilihSaran,
    onOpenDraf,
    onOpenNotif,
}: {
    pesan: PesanObrolanItem;
    drafTerkait: DrafPersetujuanItem | null;
    onPilihSaran: (teks: string) => void;
    onOpenDraf: (draf: DrafPersetujuanItem) => void;
    onOpenNotif: () => void;
}) {
    const meta = pesan.metadata_agen ?? {};
    const kolom = meta.ringkasan_kolom ?? [];
    const saran = meta.saran_balasan ?? [];
    const hasDraftButton = Boolean(meta.id_draf_persetujuan);

    return (
        <div className="msg-enter flex items-start gap-3.5">
            <AgenGreenMascot size="sm" className="mt-0.5" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-ink">Agen</span>
                    {meta.waktu_label && (
                        <span className="text-[11.5px] text-ink-muted tabular-nums">
                            {meta.waktu_label}
                        </span>
                    )}
                </div>

                {/* Teks bersih langsung di panggung Cream ala ChatGPT / Gemini */}
                <p className="m-0 text-[14.5px] leading-[1.7] whitespace-pre-line text-ink">
                    {pesan.isi_pesan}
                </p>

                {kolom.length > 0 && (
                    <div className="grid max-w-xl grid-cols-1 gap-3 rounded-xl border border-cream-border bg-white/75 px-4 py-3 sm:grid-cols-3">
                        {kolom.map((k) => (
                            <div key={k.label} className="flex flex-col gap-0.5">
                                <span className="text-[11px] tracking-wider text-ink-muted uppercase">
                                    {k.label}
                                </span>
                                <span
                                    className={`text-[13px] font-semibold tabular-nums ${
                                        k.aksen ? 'text-emerald-agen' : 'text-ink'
                                    }`}
                                >
                                    {k.nilai}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {(hasDraftButton || saran.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {hasDraftButton && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (drafTerkait) {
                                        onOpenDraf(drafTerkait);
                                    } else {
                                        onOpenNotif();
                                    }
                                }}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-obsidian px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-obsidian-card"
                            >
                                <span>Tinjau &amp; Edit Draf</span>
                                <span className="material-symbols-outlined text-[15px]">
                                    arrow_forward
                                </span>
                            </button>
                        )}
                        {saran.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => onPilihSaran(s)}
                                className="cursor-pointer rounded-full border border-cream-border bg-white/80 px-3.5 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:border-obsidian/30 hover:bg-white"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function RuangObrolanAktif({
    sesi,
    semuaDraf,
    onOpenDraf,
    onOpenNotif,
}: RuangObrolanAktifProps) {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const pesanList = sesi.pesan_obrolan ?? [];

    const form = useForm<KomposerData>({
        id_sesi_obrolan_agen: sesi.id,
        peran_agen: 'master',
        mode_persetujuan: sesi.mode_persetujuan,
        isi_pesan: '',
        lampiran: null,
    });

    useEffect(() => {
        form.setData((prev) => ({
            ...prev,
            id_sesi_obrolan_agen: sesi.id,
            peran_agen: 'master',
            mode_persetujuan: sesi.mode_persetujuan,
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sesi.id, sesi.mode_persetujuan]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [pesanList.length, sesi.id]);

    const toggleMode = () => {
        const next = form.data.mode_persetujuan === 'manual' ? 'otomatis' : 'manual';
        form.setData('mode_persetujuan', next);
        router.patch(
            `/agen/sesi/${sesi.id}/mode`,
            { mode_persetujuan: next },
            { preserveScroll: true, preserveState: true },
        );
    };

    const konteks = sesi.konteks_draf;
    const drafSesiAktif =
        (konteks?.id_draf && semuaDraf.find((d) => d.id === konteks.id_draf)) ||
        semuaDraf.find((d) => d.id_sesi_obrolan_agen === sesi.id) ||
        null;

    return (
        <section
            aria-label="Chat Agen"
            className="cream-stage-bg flex min-h-0 min-w-0 flex-1 flex-col justify-between overflow-hidden"
        >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-cream-border bg-cream/85 px-4 py-3.5 backdrop-blur-md lg:px-8">
                <div className="flex min-w-0 items-center gap-3">
                    <AgenGreenMascot size="md" />
                    <div className="flex min-w-0 flex-col">
                        <h1 className="m-0 truncate text-[19px] leading-tight font-semibold tracking-tight text-ink">
                            Agen
                        </h1>
                        <p className="m-0 truncate text-[12px] text-ink-muted">
                            Asisten Utama Kebun Nusantara
                        </p>
                    </div>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-8"
            >
                <div className="mx-auto flex max-w-[740px] flex-col gap-7 lg:gap-8">
                    {konteks && (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-border bg-white/90 px-4 py-3 shadow-xs">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-cream-border bg-obsidian">
                                    <img
                                        src={konteks.gambar_pratinjau}
                                        alt={konteks.nama_lampiran}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="flex min-w-0 flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="truncate text-[13.5px] font-semibold text-ink">
                                            {konteks.judul_draf}
                                        </span>
                                        <span className="inline-flex rounded-full bg-emerald-soft px-2 py-0.5 text-[11px] font-semibold text-emerald-agen">
                                            {konteks.status_label}
                                        </span>
                                    </div>
                                    <span className="truncate text-[12px] text-ink-muted">
                                        {konteks.nama_lampiran} · {konteks.lokasi}
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    if (drafSesiAktif) {
                                        onOpenDraf(drafSesiAktif);
                                    } else {
                                        onOpenNotif();
                                    }
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-border bg-cream px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-ink transition-colors hover:bg-cream-dim"
                            >
                                <span>Tinjau &amp; Edit</span>
                                <span className="material-symbols-outlined text-[15px]">
                                    arrow_forward
                                </span>
                            </button>
                        </div>
                    )}

                    {pesanList.map((pesan) => {
                        if (pesan.pengirim === 'pengguna') {
                            return (
                                <div
                                    key={pesan.id}
                                    className="msg-enter flex flex-col items-end gap-1.5"
                                >
                                    {pesan.lampiran && (
                                        <a
                                            href={pesan.lampiran.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-full border border-cream-border bg-white px-3 py-1 text-[12px] font-medium text-ink no-underline"
                                        >
                                            <span className="material-symbols-outlined text-[15px] text-emerald-agen">
                                                image
                                            </span>
                                            {pesan.lampiran.nama_berkas}
                                        </a>
                                    )}
                                    <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-obsidian px-4.5 py-3 text-[14.5px] leading-[1.6] whitespace-pre-line text-white">
                                        {pesan.isi_pesan}
                                    </div>
                                    {pesan.metadata_agen?.waktu_label && (
                                        <span className="text-[11px] text-ink-muted tabular-nums">
                                            {pesan.metadata_agen.waktu_label}
                                        </span>
                                    )}
                                </div>
                            );
                        }

                        const idDraf = pesan.metadata_agen?.id_draf_persetujuan;
                        const drafTerkait = idDraf
                            ? (semuaDraf.find((d) => d.id === idDraf) ?? null)
                            : null;

                        return (
                            <PesanAgenFokus
                                key={pesan.id}
                                pesan={pesan}
                                drafTerkait={drafTerkait}
                                onOpenDraf={onOpenDraf}
                                onOpenNotif={onOpenNotif}
                                onPilihSaran={(teks) => form.setData('isi_pesan', teks)}
                            />
                        );
                    })}

                    {form.processing && (
                        <div className="flex items-center gap-3.5">
                            <AgenGreenMascot size="sm" />
                            <span className="text-[13.5px] text-ink-muted">
                                Agen sedang menyusun jawaban...
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="shrink-0 px-4 pt-2 pb-5 lg:px-8">
                <div className="mx-auto flex max-w-[740px] flex-col gap-2">
                    <KomposerPesan
                        form={form}
                        placeholder="Kirim pesan atau lampiran ke Agen..."
                        onToggleMode={toggleMode}
                    />
                    <p className="m-0 text-center text-[11.5px] text-ink-muted">
                        Agen bisa keliru. Periksa kembali draf dan takaran sebelum menyetujui.
                    </p>
                </div>
            </div>
        </section>
    );
}
