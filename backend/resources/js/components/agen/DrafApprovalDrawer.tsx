import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useEffect } from 'react';

import type { DrafPersetujuanItem, KolomRingkasan } from '@/types/agen';

interface DrafApprovalDrawerProps {
    draf: DrafPersetujuanItem | null;
    onClose: () => void;
    onShowToast: (pesan: string) => void;
}

interface EditDrafFormData {
    kategori: string;
    judul: string;
    ringkasan: string;
    spesifikasi: KolomRingkasan[];
}

export default function DrafApprovalDrawer({
    draf,
    onClose,
    onShowToast,
}: DrafApprovalDrawerProps) {
    const form = useForm<EditDrafFormData>({
        kategori: draf?.kategori ?? '',
        judul: draf?.judul ?? '',
        ringkasan: draf?.ringkasan ?? '',
        spesifikasi: draf?.spesifikasi ?? [],
    });

    useEffect(() => {
        if (!draf) {
            return;
        }
        form.setData({
            kategori: draf.kategori,
            judul: draf.judul,
            ringkasan: draf.ringkasan,
            spesifikasi: (draf.spesifikasi ?? []).map((item) => ({
                label: item.label,
                nilai: item.nilai,
                aksen: Boolean(item.aksen),
            })),
        });
        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [draf?.id]);

    if (!draf) {
        return null;
    }

    const isMenunggu = draf.status === 'menunggu';

    const updateSpec = (index: number, field: 'label' | 'nilai', value: string) => {
        const next = form.data.spesifikasi.map((row, idx) =>
            idx === index ? { ...row, [field]: value } : row,
        );
        form.setData('spesifikasi', next);
    };

    const addSpecRow = () => {
        if (form.data.spesifikasi.length >= 12) {
            return;
        }
        form.setData('spesifikasi', [
            ...form.data.spesifikasi,
            { label: '', nilai: '', aksen: false },
        ]);
    };

    const removeSpecRow = (index: number) => {
        form.setData(
            'spesifikasi',
            form.data.spesifikasi.filter((_, idx) => idx !== index),
        );
    };

    const handleSave = (event: FormEvent) => {
        event.preventDefault();
        form.patch(`/agen/draf/${draf.id}/edit`, {
            preserveScroll: true,
            onSuccess: () => onShowToast('Perubahan draf berhasil disimpan.'),
        });
    };

    const handleDecision = (status: 'disetujui' | 'dihapus') => {
        router.patch(
            `/agen/draf/${draf.id}`,
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onShowToast(
                        `${draf.kategori} — ${status === 'disetujui' ? 'Disetujui' : 'Diarsipkan'}`,
                    );
                    onClose();
                },
            },
        );
    };

    return (
        <>
            <div
                aria-hidden="true"
                onClick={onClose}
                className="fixed inset-0 z-40 bg-obsidian/20 backdrop-blur-[1px]"
            />

            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Pratinjau dan Edit Draf Approval Gate"
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-cream-border bg-white shadow-2xl"
            >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-cream-border bg-cream/70 px-5 py-4">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-700">
                                <span className="material-symbols-outlined text-[15px]">
                                    fact_check
                                </span>
                            </span>
                            <h2 className="m-0 truncate text-[16px] font-semibold text-ink">
                                Tinjau &amp; Edit Draf
                            </h2>
                        </div>
                        <p className="m-0 mt-0.5 text-[11.5px] text-ink-muted">
                            {draf.sumber_label} ·{' '}
                            {isMenunggu
                                ? 'Menunggu Persetujuan'
                                : draf.status === 'disetujui'
                                  ? 'Disetujui'
                                  : 'Diarsipkan'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup panel draf"
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-cream-dim hover:text-ink"
                    >
                        <span className="material-symbols-outlined text-[19px]">close</span>
                    </button>
                </div>

                <form
                    onSubmit={handleSave}
                    className="thin-scroll flex min-h-0 flex-1 flex-col justify-between overflow-y-auto"
                >
                    <div className="flex flex-col gap-4 p-5">
                        <label className="flex flex-col gap-1.5">
                            <span className="text-[12px] font-medium text-ink-muted">Kategori</span>
                            <input
                                type="text"
                                value={form.data.kategori}
                                onChange={(e) => form.setData('kategori', e.target.value)}
                                disabled={!isMenunggu}
                                className="rounded-xl border border-cream-border bg-cream/40 px-3.5 py-2 text-[13.5px] text-ink focus:border-obsidian focus:ring-2 focus:ring-obsidian/10 focus:outline-none disabled:opacity-65"
                            />
                            {form.errors.kategori && (
                                <span className="text-[11.5px] text-red-600">
                                    {form.errors.kategori}
                                </span>
                            )}
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-[12px] font-medium text-ink-muted">Judul Draf</span>
                            <input
                                type="text"
                                value={form.data.judul}
                                onChange={(e) => form.setData('judul', e.target.value)}
                                disabled={!isMenunggu}
                                className="rounded-xl border border-cream-border bg-cream/40 px-3.5 py-2 text-[13.5px] font-medium text-ink focus:border-obsidian focus:ring-2 focus:ring-obsidian/10 focus:outline-none disabled:opacity-65"
                            />
                            {form.errors.judul && (
                                <span className="text-[11.5px] text-red-600">
                                    {form.errors.judul}
                                </span>
                            )}
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-[12px] font-medium text-ink-muted">
                                Ringkasan Perubahan
                            </span>
                            <textarea
                                rows={3}
                                value={form.data.ringkasan}
                                onChange={(e) => form.setData('ringkasan', e.target.value)}
                                disabled={!isMenunggu}
                                className="resize-none rounded-xl border border-cream-border bg-cream/40 px-3.5 py-2 text-[13.5px] leading-relaxed text-ink focus:border-obsidian focus:ring-2 focus:ring-obsidian/10 focus:outline-none disabled:opacity-65"
                            />
                            {form.errors.ringkasan && (
                                <span className="text-[11.5px] text-red-600">
                                    {form.errors.ringkasan}
                                </span>
                            )}
                        </label>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] font-medium text-ink-muted">
                                    Parameter Spesifikasi
                                </span>
                                {isMenunggu && (
                                    <button
                                        type="button"
                                        onClick={addSpecRow}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-border bg-cream px-2.5 py-0.5 text-[11.5px] font-medium text-ink hover:bg-cream-dim"
                                    >
                                        <span className="material-symbols-outlined text-[14px]">
                                            add
                                        </span>
                                        Tambah
                                    </button>
                                )}
                            </div>

                            {form.data.spesifikasi.length === 0 ? (
                                <p className="m-0 rounded-xl border border-dashed border-cream-border bg-cream/30 p-3 text-[12px] text-ink-muted">
                                    Belum ada parameter terstruktur.
                                </p>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {form.data.spesifikasi.map((row, idx) => (
                                        <div
                                            key={idx}
                                            className="grid grid-cols-[1fr_1.3fr_auto] items-center gap-2 rounded-xl border border-cream-border bg-cream/40 p-2"
                                        >
                                            <input
                                                type="text"
                                                value={row.label}
                                                onChange={(e) =>
                                                    updateSpec(idx, 'label', e.target.value)
                                                }
                                                placeholder="Label"
                                                disabled={!isMenunggu}
                                                className="min-w-0 rounded-lg border border-cream-border bg-white px-2.5 py-1.5 text-[12.5px] text-ink focus:border-obsidian focus:outline-none disabled:opacity-65"
                                            />
                                            <input
                                                type="text"
                                                value={row.nilai}
                                                onChange={(e) =>
                                                    updateSpec(idx, 'nilai', e.target.value)
                                                }
                                                placeholder="Nilai"
                                                disabled={!isMenunggu}
                                                className="min-w-0 rounded-lg border border-cream-border bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-ink focus:border-obsidian focus:outline-none disabled:opacity-65"
                                            />
                                            {isMenunggu && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSpecRow(idx)}
                                                    aria-label="Hapus parameter"
                                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">
                                                        delete
                                                    </span>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {Object.entries(form.errors)
                                .filter(([key]) => key === 'spesifikasi' || key.startsWith('spesifikasi.'))
                                .map(([key, message]) => (
                                    <span key={key} className="text-[11.5px] text-red-600">
                                        {message}
                                    </span>
                                ))}
                        </div>
                    </div>

                    {isMenunggu && (
                        <div className="flex shrink-0 flex-col gap-2.5 border-t border-cream-border bg-cream/50 px-5 py-4">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-cream-border bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-cream disabled:opacity-50"
                            >
                                <span className="material-symbols-outlined text-[17px]">save</span>
                                <span>
                                    {form.processing ? 'Menyimpan...' : 'Simpan Perubahan Draf'}
                                </span>
                            </button>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={() => handleDecision('disetujui')}
                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-emerald-agen px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-emerald-light disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[17px]">
                                        check_circle
                                    </span>
                                    <span>Setujui</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={() => handleDecision('dihapus')}
                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[17px]">
                                        archive
                                    </span>
                                    <span>Arsipkan</span>
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </aside>
        </>
    );
}
