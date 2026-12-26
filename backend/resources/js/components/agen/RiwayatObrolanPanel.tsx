import { DAFTAR_PERAN_AGEN, type FilterPeranAgen, type SesiObrolanItem } from '@/types/agen';

interface RiwayatObrolanPanelProps {
    daftarSesi: SesiObrolanItem[];
    sesiAktifId: string | null;
    filterPeran: FilterPeranAgen;
    searchQuery: string;
    onSearchChange: (value: string) => void;
    onFilterPeran: (value: FilterPeranAgen) => void;
    onNewChat: () => void;
    onSelectSesi: (id: string) => void;
}

export default function RiwayatObrolanPanel({
    daftarSesi,
    sesiAktifId,
    filterPeran,
    searchQuery,
    onSearchChange,
    onFilterPeran,
    onNewChat,
    onSelectSesi,
}: RiwayatObrolanPanelProps) {
    const query = searchQuery.trim().toLowerCase();
    const tersaring = daftarSesi.filter(
        (sesi) =>
            (filterPeran === 'semua' || sesi.peran_agen === filterPeran) &&
            (query === '' || sesi.judul.toLowerCase().includes(query)),
    );

    const kelompok = [
        { key: 'hari_ini', label: 'Hari Ini', items: tersaring.filter((s) => s.kelompok_waktu === 'hari_ini') },
        { key: 'sebelumnya', label: 'Riwayat Sebelumnya', items: tersaring.filter((s) => s.kelompok_waktu === 'sebelumnya') },
    ];

    const chips: Array<{ kode: FilterPeranAgen; label: string }> = [
        { kode: 'semua', label: 'Semua' },
        ...DAFTAR_PERAN_AGEN.map((p) => ({ kode: p.kode, label: p.labelPendek })),
    ];

    return (
        <section
            aria-label="Riwayat obrolan"
            className="hidden min-h-0 w-[296px] shrink-0 flex-col gap-4 overflow-hidden border-r border-cream-border bg-cream px-5 py-5 lg:flex"
        >
            <div className="flex shrink-0 items-baseline justify-between gap-2">
                <h2 className="m-0 text-[20px] font-semibold tracking-tight text-ink">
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

            <div className="flex shrink-0 flex-wrap gap-1.5" role="group" aria-label="Filter riwayat per agen">
                {chips.map((chip) => (
                    <button
                        key={chip.kode}
                        type="button"
                        aria-pressed={filterPeran === chip.kode}
                        onClick={() => onFilterPeran(chip.kode)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
                            filterPeran === chip.kode
                                ? 'bg-obsidian text-white'
                                : 'border border-cream-border bg-white text-ink-muted hover:text-ink'
                        }`}
                    >
                        {chip.label}
                    </button>
                ))}
            </div>

            <div className="thin-scroll flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1">
                {tersaring.length === 0 && (
                    <p className="m-0 px-2 text-[12.5px] text-ink-muted">
                        Tidak ada obrolan yang cocok.
                    </p>
                )}

                {kelompok.map(
                    (grup) =>
                        grup.items.length > 0 && (
                            <div key={grup.key} className="flex flex-col gap-1.5">
                                <p className="m-0 px-2 text-[11px] font-semibold tracking-[0.12em] text-ink-muted/70 uppercase">
                                    {grup.label}
                                </p>
                                {grup.items.map((sesi) => {
                                    const aktif = sesi.id === sesiAktifId;
                                    return (
                                        <button
                                            key={sesi.id}
                                            type="button"
                                            onClick={() => onSelectSesi(sesi.id)}
                                            className={`flex w-full cursor-pointer items-start gap-2.5 rounded-2xl p-3 text-left transition-all ${
                                                aktif
                                                    ? 'border border-cream-border bg-white shadow-editorial'
                                                    : 'border border-transparent hover:bg-cream-dim/80'
                                            }`}
                                        >
                                            <span
                                                className={`material-symbols-outlined mt-0.5 shrink-0 text-[17px] ${
                                                    aktif ? 'text-emerald-agen' : 'text-ink-muted/70'
                                                }`}
                                            >
                                                {aktif ? 'chat_bubble' : 'chat_bubble_outline'}
                                            </span>
                                            <div className="flex min-w-0 flex-col">
                                                <span
                                                    className={`truncate text-[13px] text-ink ${
                                                        aktif ? 'font-semibold' : 'font-medium'
                                                    }`}
                                                >
                                                    {sesi.judul}
                                                </span>
                                                <span className="mt-0.5 text-[11.5px] text-ink-muted tabular-nums">
                                                    {sesi.waktu_ringkas} · {sesi.label_agen}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ),
                )}
            </div>
        </section>
    );
}
