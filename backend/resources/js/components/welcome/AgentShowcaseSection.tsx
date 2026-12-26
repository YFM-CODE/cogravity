import { useState } from 'react';

import { AGENT_ROLES } from '@/data/welcomeData';

export default function AgentShowcaseSection() {
    const [activeTab, setActiveTab] = useState<number>(0);

    return (
        <section id="agen-ai" className="bg-white py-16 text-obsidian lg:py-28">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 sm:px-7 lg:gap-12 lg:px-[72px]">
                <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end lg:gap-6">
                    <div className="flex max-w-2xl flex-col gap-2.5 lg:gap-3">
                        <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-light uppercase lg:text-xs">
                            Cara Kerja Tim Agen AI
                        </span>
                        <h2 className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] lg:text-[44px]">
                            Tiga Peran Agen yang{' '}
                            <span className="font-serif-cg text-[36px] lg:text-[52px]">
                                Bekerja Serempak.
                            </span>
                        </h2>
                    </div>
                    <p className="m-0 max-w-sm text-sm leading-relaxed text-muted-dark">
                        Pilih peran agen untuk melihat bagaimana laporan lapangan langsung berubah
                        menjadi aksi terstruktur di dasbor.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-10">
                    <div className="flex flex-col justify-between gap-3 lg:col-span-5 lg:gap-4">
                        {AGENT_ROLES.map((role, index) => {
                            const isActive = activeTab === index;

                            return (
                                <button
                                    key={role.eyebrow}
                                    type="button"
                                    onClick={() => setActiveTab(index)}
                                    aria-pressed={isActive}
                                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all duration-250 lg:px-[22px] lg:py-5 ${
                                        isActive
                                            ? 'border-[#16A34A] bg-cream shadow-[0_16px_36px_rgba(11,15,14,0.08)]'
                                            : 'border-border-cream bg-white hover:-translate-y-0.5 hover:border-obsidian/25 hover:shadow-[0_14px_32px_rgba(11,15,14,0.06)]'
                                    }`}
                                >
                                    <div className="mb-1.5 flex items-center justify-between lg:mb-2">
                                        <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-light uppercase lg:text-xs">
                                            {role.eyebrow}
                                        </span>
                                        <span className="text-xs font-medium text-muted-dark">
                                            {role.status}
                                        </span>
                                    </div>
                                    <h3 className="m-0 mb-1 text-base font-semibold text-obsidian lg:mb-1.5 lg:text-xl">
                                        {role.title}
                                    </h3>
                                    <p className="m-0 hidden text-sm leading-relaxed text-muted-dark sm:block">
                                        {role.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-col justify-center rounded-2xl border border-border-cream bg-cream p-4 sm:p-6 lg:col-span-7 lg:rounded-3xl lg:p-8">
                        {activeTab === 0 && (
                            <div key="panel-0" className="cg-panel-animate">
                                <div className="flex flex-col gap-4 rounded-2xl border border-border-cream bg-white p-4 shadow-sm sm:p-6 lg:gap-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-cream pb-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-obsidian text-xs font-bold text-white">
                                                WA
                                            </span>
                                            <div>
                                                <div className="text-sm font-semibold text-obsidian">
                                                    Grup Kebun Utara · Mandor Pak Hendra
                                                </div>
                                                <div className="text-xs font-medium text-emerald-light">
                                                    Terhubung dengan Agen Ekstraktor
                                                </div>
                                            </div>
                                        </div>
                                        <span className="rounded-full border border-border-cream bg-cream px-3 py-1 text-xs font-medium text-obsidian">
                                            Otomatisasi Aktif
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <div className="max-w-[85%] self-start rounded-2xl rounded-tl-sm border border-border-cream bg-cream p-4">
                                            <div className="mb-1 text-xs font-semibold text-muted-dark">
                                                Pak Hendra (Mandor) · 08:14
                                            </div>
                                            <p className="m-0 text-sm text-obsidian">
                                                [Foto Nota Toko Tani Makmur] Beli NPK 16-16-16 4
                                                sak @ Rp385.000 dan fungisida Dithane 2 kg untuk
                                                Lahan 1.
                                            </p>
                                        </div>

                                        <div className="max-w-[88%] self-end rounded-2xl rounded-tr-sm bg-obsidian p-4 text-white">
                                            <div className="mb-1.5">
                                                <span className="text-xs font-semibold text-emerald-bright">
                                                    Agen Lapangan · 08:14
                                                </span>
                                            </div>
                                            <p className="m-0 mb-3 text-sm text-white/90">
                                                Nota terverifikasi. Pengeluaran sebesar{' '}
                                                <strong>Rp1.820.000</strong> telah dicatat ke{' '}
                                                <strong>Buku Kas Musim 4 (Lahan 1)</strong> dan stok
                                                gudang diperbarui.
                                            </p>
                                            <div className="grid grid-cols-1 gap-2 rounded-xl bg-white/10 p-3 text-xs sm:grid-cols-3">
                                                <div>
                                                    <span className="block text-white/70">
                                                        Kategori
                                                    </span>
                                                    <strong>Pupuk &amp; Obat</strong>
                                                </div>
                                                <div>
                                                    <span className="block text-white/70">
                                                        Nominal
                                                    </span>
                                                    <strong>Rp1.820.000</strong>
                                                </div>
                                                <div>
                                                    <span className="block text-white/70">
                                                        Status
                                                    </span>
                                                    <strong className="text-emerald-bright">
                                                        Masuk Kas ✓
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 1 && (
                            <div key="panel-1" className="cg-panel-animate">
                                <div className="flex flex-col gap-5 rounded-2xl border border-border-cream bg-white p-5 shadow-sm sm:p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-cream pb-4">
                                        <div>
                                            <div className="text-sm font-semibold text-obsidian">
                                                Pemantauan Bedengan &amp; Revisi SOP
                                            </div>
                                            <div className="text-xs text-muted-dark">
                                                Lahan Cabai Merah · Usia Tanam 38 HST
                                            </div>
                                        </div>
                                        <span className="rounded-full border border-border-cream bg-cream px-3 py-1 text-xs font-semibold text-emerald-light">
                                            1 Usulan Revisi
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border border-border-cream bg-cream p-4">
                                            <span className="text-xs text-muted-dark">
                                                Bedengan Sehat
                                            </span>
                                            <div className="font-serif-cg mt-1 text-4xl text-obsidian">
                                                24 / 26
                                            </div>
                                            <span className="text-xs font-medium text-emerald-light">
                                                Jadwal kocor NPK tepat waktu
                                            </span>
                                        </div>
                                        <div className="rounded-xl border border-border-cream bg-cream p-4">
                                            <span className="text-xs text-muted-dark">
                                                Kepatuhan SOP
                                            </span>
                                            <div className="font-serif-cg mt-1 text-4xl text-obsidian">
                                                100%
                                            </div>
                                            <span className="text-xs text-muted-dark">
                                                Audit harian mandor lengkap
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-obsidian p-4 text-white">
                                        <div>
                                            <div className="text-sm font-semibold">
                                                Usulan Revisi SOP #14 · Penyesuaian Fungisida
                                            </div>
                                            <div className="mt-0.5 text-xs text-white/75">
                                                Curah hujan meningkat; interval semprot diubah dari
                                                7 hari ke 5 hari.
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-emerald-bright px-3.5 py-1.5 text-xs font-bold text-obsidian">
                                            Disetujui
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 2 && (
                            <div key="panel-2" className="cg-panel-animate">
                                <div className="flex flex-col gap-5 rounded-2xl border border-border-cream bg-white p-5 shadow-sm sm:p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-cream pb-4">
                                        <div>
                                            <div className="text-sm font-semibold text-obsidian">
                                                Neraca Musim Tanam Aktif
                                            </div>
                                            <div className="text-xs text-muted-dark">
                                                Kebun Utara &amp; Selatan · Akumulasi Real-Time
                                            </div>
                                        </div>
                                        <span className="rounded-full border border-border-cream bg-cream px-3 py-1 text-xs font-semibold text-obsidian">
                                            Margin +42,6%
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="rounded-xl border border-border-cream bg-cream p-4">
                                            <span className="text-xs text-muted-dark">
                                                Total Panen
                                            </span>
                                            <div className="font-serif-cg mt-1 text-3xl text-obsidian">
                                                14,8 Ton
                                            </div>
                                        </div>
                                        <div className="rounded-xl border border-border-cream bg-cream p-4">
                                            <span className="text-xs text-muted-dark">
                                                HPP Rata-rata
                                            </span>
                                            <div className="font-serif-cg mt-1 text-3xl text-obsidian">
                                                Rp8.450/kg
                                            </div>
                                        </div>
                                        <div className="rounded-xl bg-obsidian p-4 text-white">
                                            <span className="text-xs text-white/75">
                                                Proyeksi Laba
                                            </span>
                                            <div className="font-serif-cg mt-1 text-3xl text-emerald-bright">
                                                Rp184 Jt
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-cream p-4">
                                        <span className="text-xs font-medium text-obsidian">
                                            Rekomendasi Agen: Alokasikan 15% kas untuk stok mulsa
                                            musim depan.
                                        </span>
                                        <span className="text-xs font-semibold text-emerald-light">
                                            Siap Eksekusi
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
