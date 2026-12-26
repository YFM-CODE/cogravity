import { Head } from '@inertiajs/react';

interface WelcomeProps {
    namaAplikasi: string;
    versiLaravel: string;
    versiPhp: string;
}

const lapisanSistem = [
    {
        nama: 'Frontend',
        teknologi: 'Inertia.js v3, React 19 (TypeScript), Tailwind CSS v4',
        peran: 'Antarmuka dasbor pemilik lahan (approval gate) dan halaman input ringan ponsel untuk pekerja lapangan.',
    },
    {
        nama: 'Backend Inti & ERP',
        teknologi: 'Laravel 13 + Queue Worker (standardisasi-laravel)',
        peran: 'Endpoint webhook WhatsApp, antrean latar belakang, validasi bisnis, dan transaksi permanen DB::transaction().',
    },
    {
        nama: 'Layanan Agen AI',
        teknologi: 'FastAPI (Python 3.15), Pydantic v2, SDK google-genai',
        peran: 'Layanan internal POST /agent/run untuk task decomposition, tool calling, dan ekstraksi multimodal.',
    },
    {
        nama: 'Basis Data & Penyimpanan',
        teknologi: 'PostgreSQL 18 + volume penyimpanan media',
        peran: 'Basis data relasional multilahan/ERP dan arsip media bersama antara backend serta agen AI.',
    },
    {
        nama: 'Infrastruktur & Deployment',
        teknologi: 'GCE VPS, Docker Compose, Caddy, Cloudflare SSL Full (strict)',
        peran: 'Kontainer jaringan privat di belakang reverse proxy HTTPS Cloudflare.',
    },
] as const;

export default function Welcome({
    namaAplikasi,
    versiLaravel,
    versiPhp,
}: WelcomeProps) {
    return (
        <>
            <Head title="Pondasi Sistem" />
            <main className="mx-auto max-w-4xl px-6 py-12">
                <header className="mb-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                    <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                        Pondasi Monorepo — Opsi C
                    </p>
                    <h1 className="mt-2 text-2xl font-bold text-slate-900">
                        {namaAplikasi} Siap Dikembangkan
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Laravel {versiLaravel} · PHP {versiPhp} · Inertia React TypeScript ·
                        Tailwind CSS v4
                    </p>
                </header>

                <section className="grid gap-4">
                    {lapisanSistem.map((lapisan) => (
                        <article
                            key={lapisan.nama}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                        >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h2 className="text-base font-semibold text-slate-900">
                                    {lapisan.nama}
                                </h2>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                    {lapisan.teknologi}
                                </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-600">{lapisan.peran}</p>
                        </article>
                    ))}
                </section>
            </main>
        </>
    );
}
