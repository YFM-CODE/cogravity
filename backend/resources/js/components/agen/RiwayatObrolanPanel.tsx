import { router } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import type { SesiObrolanItem } from '@/types/agen';

interface RiwayatObrolanPanelProps {
    daftarSesi: SesiObrolanItem[];
    sesiAktifId: string | null;
    searchQuery: string;
    onSearchChange: (value: string) => void;
    onNewChat: () => void;
    onSelectSesi: (id: string) => void;
    onShowToast: (pesan: string) => void;
}

export default function RiwayatObrolanPanel({
    daftarSesi,
    sesiAktifId,
    searchQuery,
    onSearchChange,
    onNewChat,
    onSelectSesi,
    onShowToast,
}: RiwayatObrolanPanelProps) {
    const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingJudul, setEditingJudul] = useState('');

    useEffect(() => {
        if (!menuOpenId) {
            return;
        }
        const handleClick = () => setMenuOpenId(null);
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, [menuOpenId]);

    const query = searchQuery.trim().toLowerCase();
    const tersaring = daftarSesi.filter(
        (sesi) => query === '' || sesi.judul.toLowerCase().includes(query),
    );

    const kelompok = [
        {
            key: 'disematkan',
            label: 'Disematkan',
            items: tersaring.filter((s) => Boolean(s.disematkan)),
        },
        {
            key: 'hari_ini',
            label: 'Hari Ini',
            items: tersaring.filter((s) => !s.disematkan && s.kelompok_waktu === 'hari_ini'),
        },
        {
            key: 'sebelumnya',
            label: 'Riwayat Sebelumnya',
            items: tersaring.filter((s) => !s.disematkan && s.kelompok_waktu === 'sebelumnya'),
        },
    ];

    const mulaiEdit = (sesi: SesiObrolanItem) => {
        setMenuOpenId(null);
        setEditingId(sesi.id);
        setEditingJudul(sesi.judul);
    };

    const simpanJudul = (event: FormEvent, id: string) => {
        event.preventDefault();
        const judulBersih = editingJudul.trim();
        if (!judulBersih) {
            setEditingId(null);
            return;
        }
        router.patch(
            `/agen/sesi/${id}/judul`,
            { judul: judulBersih },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingId(null);
                    onShowToast('Judul obrolan diperbarui.');
                },
            },
        );
    };

    const togglePin = (sesi: SesiObrolanItem) => {
        setMenuOpenId(null);
        const nextPin = !sesi.disematkan;
        router.patch(
            `/agen/sesi/${sesi.id}/pin`,
            { disematkan: nextPin },
            {
                preserveScroll: true,
                onSuccess: () =>
                    onShowToast(nextPin ? 'Obrolan disematkan.' : 'Semat obrolan dilepas.'),
            },
        );
    };

    const hapusSesi = (sesi: SesiObrolanItem) => {
        setMenuOpenId(null);
        if (!window.confirm(`Hapus obrolan "${sesi.judul}"?`)) {
            return;
        }
        router.delete(`/agen/sesi/${sesi.id}`, {
            preserveScroll: true,
            onSuccess: () => onShowToast('Obrolan dihapus.'),
        });
    };

    return (
        <section
            aria-label="Riwayat obrolan"
            className="hidden min-h-0 w-[280px] shrink-0 flex-col gap-4 overflow-hidden border-r border-cream-border bg-cream px-4 py-5 lg:flex"
        >
            <div className="flex shrink-0 items-baseline justify-between gap-2 px-1">
                <h2 className="m-0 text-[18px] font-semibold tracking-tight text-ink">
                    Riwayat obrolan
                </h2>
                <span className="text-[11.5px] text-ink-muted tabular-nums">
                    {tersaring.length} sesi
                </span>
            </div>

            <button
                type="button"
                onClick={onNewChat}
                className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-obsidian-card"
            >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Obrolan baru</span>
            </button>

            <label className="relative flex shrink-0 items-center">
                <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[17px] text-ink-muted">
                    search
                </span>
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Filter riwayat..."
                    className="w-full rounded-xl border border-cream-border bg-white py-2 pr-3 pl-9 text-[13px] text-ink placeholder:text-ink-muted/70 focus:border-obsidian/40 focus:ring-2 focus:ring-obsidian/10 focus:outline-none"
                />
            </label>

            <div className="thin-scroll flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1">
                {tersaring.length === 0 && (
                    <p className="m-0 px-2 text-[12.5px] text-ink-muted">
                        Tidak ada obrolan yang cocok.
                    </p>
                )}

                {kelompok.map(
                    (grup) =>
                        grup.items.length > 0 && (
                            <div key={grup.key} className="flex flex-col gap-1">
                                <p className="m-0 px-2 pb-0.5 text-[11px] font-semibold tracking-[0.12em] text-ink-muted/70 uppercase">
                                    {grup.label}
                                </p>
                                {grup.items.map((sesi) => {
                                    const aktif = sesi.id === sesiAktifId;
                                    const sedangEdit = editingId === sesi.id;
                                    const menuTerbuka = menuOpenId === sesi.id;

                                    if (sedangEdit) {
                                        return (
                                            <form
                                                key={sesi.id}
                                                onSubmit={(e) => simpanJudul(e, sesi.id)}
                                                className="flex items-center gap-1.5 rounded-xl border border-obsidian/30 bg-white p-2 shadow-editorial"
                                            >
                                                <input
                                                    type="text"
                                                    autoFocus
                                                    value={editingJudul}
                                                    onChange={(e) =>
                                                        setEditingJudul(e.target.value)
                                                    }
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Escape') {
                                                            setEditingId(null);
                                                        }
                                                    }}
                                                    className="min-w-0 flex-1 rounded-lg border border-cream-border px-2 py-1 text-[12.5px] text-ink focus:border-obsidian focus:outline-none"
                                                />
                                                <button
                                                    type="submit"
                                                    aria-label="Simpan judul"
                                                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-obsidian text-white"
                                                >
                                                    <span className="material-symbols-outlined text-[15px]">
                                                        check
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingId(null)}
                                                    aria-label="Batal edit judul"
                                                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-cream-border bg-cream text-ink-muted"
                                                >
                                                    <span className="material-symbols-outlined text-[15px]">
                                                        close
                                                    </span>
                                                </button>
                                            </form>
                                        );
                                    }

                                    return (
                                        <div
                                            key={sesi.id}
                                            className={`group relative flex items-start justify-between gap-1 rounded-xl p-2.5 transition-all ${
                                                aktif
                                                    ? 'border border-cream-border bg-white shadow-editorial'
                                                    : 'border border-transparent hover:bg-cream-dim/80'
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => onSelectSesi(sesi.id)}
                                                className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 border-0 bg-transparent p-0 text-left"
                                            >
                                                <span
                                                    className={`material-symbols-outlined mt-0.5 shrink-0 text-[16px] ${
                                                        sesi.disematkan
                                                            ? 'text-emerald-agen'
                                                            : aktif
                                                              ? 'text-emerald-agen'
                                                              : 'text-ink-muted/65'
                                                    }`}
                                                >
                                                    {sesi.disematkan
                                                        ? 'push_pin'
                                                        : aktif
                                                          ? 'chat_bubble'
                                                          : 'chat_bubble_outline'}
                                                </span>
                                                <div className="flex min-w-0 flex-col">
                                                    <span
                                                        className={`truncate text-[13px] text-ink ${
                                                            aktif ? 'font-semibold' : 'font-medium'
                                                        }`}
                                                    >
                                                        {sesi.judul}
                                                    </span>
                                                    <span className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                                                        {sesi.waktu_ringkas}
                                                    </span>
                                                </div>
                                            </button>

                                            <button
                                                type="button"
                                                aria-label="Opsi obrolan"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setMenuOpenId(menuTerbuka ? null : sesi.id);
                                                }}
                                                className={`inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink-muted transition-opacity hover:bg-cream-dim hover:text-ink ${
                                                    menuTerbuka
                                                        ? 'opacity-100'
                                                        : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
                                                }`}
                                            >
                                                <span className="material-symbols-outlined text-[16px]">
                                                    more_horiz
                                                </span>
                                            </button>

                                            {menuTerbuka && (
                                                <div
                                                    role="menu"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="absolute top-9 right-2 z-30 w-40 overflow-hidden rounded-xl border border-cream-border bg-white p-1 shadow-composer"
                                                >
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={() => mulaiEdit(sesi)}
                                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[12.5px] font-medium text-ink hover:bg-cream"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px] text-ink-muted">
                                                            edit
                                                        </span>
                                                        <span>Edit judul</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={() => togglePin(sesi)}
                                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[12.5px] font-medium text-ink hover:bg-cream"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px] text-ink-muted">
                                                            {sesi.disematkan
                                                                ? 'keep_off'
                                                                : 'push_pin'}
                                                        </span>
                                                        <span>
                                                            {sesi.disematkan ? 'Lepas Pin' : 'Pin'}
                                                        </span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={() => hapusSesi(sesi)}
                                                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-600 hover:bg-red-50"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">
                                                            delete
                                                        </span>
                                                        <span>Hapus</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ),
                )}
            </div>
        </section>
    );
}
