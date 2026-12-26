import { router } from '@inertiajs/react';
import { useState } from 'react';

import type { DrafPersetujuanItem } from '@/types/agen';

interface NotifikasiPopoverProps {
    isOpen: boolean;
    onClose: () => void;
    menunggu: DrafPersetujuanItem[];
    arsip: DrafPersetujuanItem[];
    onShowToast: (pesan: string) => void;
    onSelectDraf?: (draf: DrafPersetujuanItem) => void;
}

export default function NotifikasiPopover({
    isOpen,
    onClose,
    menunggu,
    arsip,
    onShowToast,
    onSelectDraf,
}: NotifikasiPopoverProps) {
    const [activeTab, setActiveTab] = useState<'menunggu' | 'arsip'>('menunggu');
    const [processingId, setProcessingId] = useState<string | null>(null);

    if (!isOpen) {
        return null;
    }

    const handleDecision = (draf: DrafPersetujuanItem, status: 'disetujui' | 'dihapus') => {
        setProcessingId(draf.id);
        router.patch(
            `/agen/draf/${draf.id}`,
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onShowToast(
                        `${draf.kategori} — ${status === 'disetujui' ? 'Disetujui' : 'Dihapus ke Arsip'}`,
                    );
                },
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const items = activeTab === 'menunggu' ? menunggu : arsip;

    return (
        <>
            <div
                aria-hidden="true"
                onClick={onClose}
                className="fixed inset-0 z-40 bg-obsidian/15 backdrop-blur-[1px]"
            />

            <section
                role="dialog"
                aria-label="Notifikasi Approval Gate"
                className="fixed top-[72px] right-4 z-50 w-[min(420px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-cream-border bg-white shadow-composer lg:right-7"
            >
                <div className="border-b border-cream-border bg-cream/70 px-4 pt-3.5">
                    <div className="flex items-center justify-between gap-2 pb-2.5">
                        <h2 className="font-headline m-0 text-[15px] font-semibold text-ink">
                            Notifikasi Approval Gate
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup notifikasi"
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-cream-dim hover:text-ink"
                        >
                            <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-5" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'menunggu'}
                            onClick={() => setActiveTab('menunggu')}
                            className={`-mb-px cursor-pointer border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
                                activeTab === 'menunggu'
                                    ? 'border-obsidian font-semibold text-ink'
                                    : 'border-transparent text-ink-muted hover:text-ink'
                            }`}
                        >
                            Menunggu ({menunggu.length})
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'arsip'}
                            onClick={() => setActiveTab('arsip')}
                            className={`-mb-px cursor-pointer border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
                                activeTab === 'arsip'
                                    ? 'border-obsidian font-semibold text-ink'
                                    : 'border-transparent text-ink-muted hover:text-ink'
                            }`}
                        >
                            Arsip ({arsip.length})
                        </button>
                    </div>
                </div>

                <div className="thin-scroll max-h-[410px] divide-y divide-cream-border overflow-y-auto">
                    {items.length === 0 ? (
                        <div className="px-5 py-9 text-center">
                            <p className="m-0 text-[13.5px] font-semibold text-ink">
                                {activeTab === 'menunggu'
                                    ? 'Semua notifikasi selesai'
                                    : 'Belum ada arsip keputusan'}
                            </p>
                            <p className="m-0 mt-1 text-[12px] text-ink-muted">
                                {activeTab === 'menunggu'
                                    ? 'Tidak ada draf HITL yang menunggu persetujuan.'
                                    : 'Draf yang disetujui atau dihapus akan tampil di sini.'}
                            </p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="flex flex-col gap-1.5 p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11.5px] font-semibold text-amber-700">
                                        {item.kategori}
                                    </span>
                                    <span className="text-[11px] text-ink-muted">
                                        {item.sumber_label}
                                    </span>
                                </div>
                                <p className="m-0 text-[13.5px] leading-snug font-semibold text-ink">
                                    {item.judul}
                                </p>
                                <p className="m-0 text-[12px] leading-relaxed text-ink-muted">
                                    {item.ringkasan}
                                </p>

                                {activeTab === 'menunggu' ? (
                                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                                        {onSelectDraf && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    onClose();
                                                    onSelectDraf(item);
                                                }}
                                                className="inline-flex cursor-pointer items-center rounded-full border border-cream-border bg-cream px-3 py-1 text-[12px] font-medium text-ink transition-colors hover:bg-cream-dim"
                                            >
                                                Tinjau &amp; Edit
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            disabled={processingId === item.id}
                                            onClick={() => handleDecision(item, 'disetujui')}
                                            className="inline-flex cursor-pointer items-center rounded-full bg-obsidian px-3.5 py-1 text-[12px] font-medium text-white transition-colors hover:bg-obsidian-card disabled:opacity-50"
                                        >
                                            Setujui
                                        </button>
                                        <button
                                            type="button"
                                            disabled={processingId === item.id}
                                            onClick={() => handleDecision(item, 'dihapus')}
                                            className="inline-flex cursor-pointer items-center rounded-full border border-red-200 bg-white px-3 py-1 text-[12px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between pt-1">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                item.status === 'disetujui'
                                                    ? 'bg-emerald-soft text-emerald-agen'
                                                    : 'bg-cream text-ink-muted'
                                            }`}
                                        >
                                            {item.status === 'disetujui'
                                                ? 'Disetujui ✓'
                                                : 'Dihapus ke Arsip'}
                                        </span>
                                        {onSelectDraf && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    onClose();
                                                    onSelectDraf(item);
                                                }}
                                                className="cursor-pointer border-0 bg-transparent text-[12px] font-medium text-ink-muted hover:text-ink"
                                            >
                                                Detail
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </section>
        </>
    );
}
