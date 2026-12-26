import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import AgenBrandMark from '@/components/welcome/AgenBrandMark';
import AgentShowcaseSection from '@/components/welcome/AgentShowcaseSection';
import EcosystemSection from '@/components/welcome/EcosystemSection';
import HeroParticlesCanvas from '@/components/welcome/HeroParticlesCanvas';
import RoadmapSection from '@/components/welcome/RoadmapSection';
import { HERO_SLIDES, METRIC_CARDS, NAV_LINKS, STORY_WORDS } from '@/data/welcomeData';

interface WelcomeProps {
    namaAplikasi?: string;
    tautanMasuk?: string;
    tautanDaftar?: string;
    tautanLupaSandi?: string;
}

export default function Welcome({
    namaAplikasi = 'Agen',
    tautanMasuk = '#mulai',
    tautanDaftar = '#mulai',
    tautanLupaSandi = '#mulai',
}: WelcomeProps) {
    const heroRef = useRef<HTMLElement | null>(null);
    const storyRef = useRef<HTMLParagraphElement | null>(null);

    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [litWordCount, setLitWordCount] = useState(STORY_WORDS.length);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
        }, 6500);

        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            setIsScrolled(y > 40);

            const storyEl = storyRef.current;
            if (storyEl) {
                if (y > 80) {
                    const rect = storyEl.getBoundingClientRect();
                    const progress = Math.min(
                        1,
                        Math.max(0, (window.innerHeight * 0.85 - rect.top) / (window.innerHeight * 0.55)),
                    );
                    setLitWordCount(Math.floor(progress * STORY_WORDS.length));
                } else {
                    setLitWordCount(STORY_WORDS.length);
                }
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="welcome-page min-h-screen">
            <Head title={`${namaAplikasi} — Operasi Kebun Modern, Digerakkan Agen AI`} />

            {/* Fixed Top Header */}
            <header
                id="cg-header"
                className={`fixed top-0 right-0 left-0 z-[100] flex h-16 items-center border-b transition-all duration-350 lg:h-[76px] ${
                    isScrolled
                        ? 'border-white/14 bg-obsidian/82 backdrop-blur-[14px]'
                        : 'border-white/8 bg-obsidian/22'
                }`}
            >
                <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-7 lg:px-[72px]">
                    <a href="#hero" className="inline-flex items-center text-white no-underline">
                        <AgenBrandMark label={namaAplikasi} />
                    </a>

                    <nav
                        aria-label="Navigasi Utama"
                        className="hidden items-center gap-9 lg:flex"
                    >
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="text-sm font-medium text-white/84 no-underline transition-colors duration-200 hover:text-white"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <a
                            href={tautanMasuk}
                            className="rounded-full border border-white/25 px-3 py-1.5 text-xs font-medium text-white no-underline transition-colors duration-200 hover:text-white lg:border-0 lg:px-3 lg:py-2 lg:text-sm lg:text-white/84"
                        >
                            Masuk
                        </a>
                        <a
                            href={tautanDaftar}
                            className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-obsidian no-underline transition-colors duration-200 hover:bg-cream sm:inline-flex"
                        >
                            Mulai Gratis
                        </a>
                        <button
                            id="cg-w-menu-btn"
                            type="button"
                            aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
                            aria-expanded={mobileMenuOpen}
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white lg:hidden"
                        >
                            <svg
                                width="16"
                                height="12"
                                viewBox="0 0 16 12"
                                fill="none"
                                aria-hidden="true"
                            >
                                <line
                                    x1="0"
                                    y1="1.5"
                                    x2="16"
                                    y2="1.5"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                                <line
                                    x1="0"
                                    y1="6"
                                    x2="16"
                                    y2="6"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                                <line
                                    x1="0"
                                    y1="10.5"
                                    x2="16"
                                    y2="10.5"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
                <div
                    id="cg-mobile-drawer"
                    className="fixed inset-x-0 top-16 bottom-0 z-[95] flex flex-col justify-between border-t border-white/10 bg-obsidian/96 px-6 py-7 backdrop-blur-lg lg:hidden"
                >
                    <div className="flex flex-col gap-5">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="font-serif-cg border-b border-white/10 pb-3 text-3xl text-white no-underline"
                            >
                                {link.drawerLabel}
                            </a>
                        ))}
                    </div>
                    <div className="flex flex-col gap-3">
                        <a
                            href={tautanDaftar}
                            onClick={() => setMobileMenuOpen(false)}
                            className="inline-flex items-center justify-center gap-3 rounded-full border border-white/24 bg-obsidian-soft px-6 py-3.5 text-[15px] font-semibold text-white no-underline transition-colors hover:border-emerald-bright"
                        >
                            Mulai Gratis Sekarang →
                        </a>
                        <a
                            href={tautanMasuk}
                            onClick={() => setMobileMenuOpen(false)}
                            className="inline-flex items-center justify-center rounded-full border border-white/28 bg-white/6 px-6 py-3.5 text-[15px] font-medium text-white no-underline transition-colors hover:bg-white/14"
                        >
                            Masuk ke Akun
                        </a>
                    </div>
                </div>
            )}

            <main>
                {/* Section 1: Cinematic Hero */}
                <section
                    ref={heroRef}
                    id="hero"
                    className="relative flex h-svh min-h-[680px] max-h-[980px] items-center overflow-hidden bg-obsidian"
                >
                    {HERO_SLIDES.map((slide, index) => (
                        <img
                            key={slide.code}
                            src={slide.src}
                            alt={slide.alt}
                            className={`cg-hero-slide ${currentSlide === index ? 'is-active' : ''}`}
                        />
                    ))}
                    <div className="cg-hero-scrim" />
                    <HeroParticlesCanvas containerRef={heroRef} />

                    <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-5 pt-20 pb-8 sm:px-7 lg:px-[72px] lg:pt-16 lg:pb-12">
                        <div className="my-auto flex max-w-[820px] flex-col items-start gap-5 text-left lg:mx-auto lg:items-center lg:gap-6 lg:text-center">
                            <div className="inline-flex items-center rounded-full border border-white/16 bg-obsidian-soft/82 px-3.5 py-1.5 backdrop-blur-sm lg:hidden">
                                <span className="text-xs font-semibold tracking-wider text-white uppercase">
                                    Agentic Agri-ERP Indonesia
                                </span>
                            </div>

                            <h1 className="m-0 text-[40px] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-[48px] lg:text-[64px] lg:leading-[1.04]">
                                Operasi Kebun Modern, Digerakkan{' '}
                                <span className="font-serif-cg text-[46px] text-cream-accent sm:text-[56px] lg:text-[74px]">
                                    Agen AI.
                                </span>
                            </h1>

                            <p className="m-0 max-w-[620px] text-sm leading-relaxed text-white/84 sm:text-base lg:mx-auto lg:text-lg">
                                Satukan pemetaan bedengan, laporan WhatsApp mandor, kepatuhan SOP
                                kebun, hingga neraca laba per musim dalam satu kendali cerdas yang
                                bekerja 24/7.
                            </p>

                            <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row lg:hidden">
                                <a
                                    href={tautanDaftar}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/22 bg-obsidian-soft px-6 py-3.5 text-[15px] font-semibold text-white no-underline"
                                >
                                    <span>Aktifkan Agen Kebun</span>
                                    <span aria-hidden="true">→</span>
                                </a>
                                <a
                                    href="#peta-jalan"
                                    className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-white no-underline"
                                >
                                    Lihat Peta Jalan 2025–2030
                                </a>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 lg:justify-end lg:pt-5">
                            <span className="text-xs text-white/75 lg:hidden">
                                Geser foto otomatis
                            </span>
                            <div className="flex items-center gap-2">
                                {HERO_SLIDES.map((slide, index) => {
                                    const isActive = currentSlide === index;

                                    return (
                                        <button
                                            key={slide.code}
                                            type="button"
                                            onClick={() => setCurrentSlide(index)}
                                            aria-label={`Tampilkan slide ${slide.code}`}
                                            className={`cursor-pointer border-0 px-2 py-1 text-[13px] transition-colors duration-200 ${
                                                isActive
                                                    ? 'rounded-full bg-white font-semibold text-obsidian lg:rounded-none lg:bg-transparent lg:font-bold lg:text-white'
                                                    : 'bg-transparent font-medium text-white/55 hover:text-white/85'
                                            }`}
                                        >
                                            {slide.code}
                                        </button>
                                    );
                                })}
                                <span className="hidden pl-1 text-sm text-white/50 lg:inline">
                                    / 03
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 2: Cerita + Scroll Illumination + 4 Metric Cards */}
                <section
                    id="cerita"
                    className="border-b border-border-cream bg-cream py-16 text-obsidian lg:py-28"
                >
                    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 sm:px-7 lg:gap-14 lg:px-[72px]">
                        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
                            <div className="lg:col-span-3 lg:pt-2">
                                <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-dark uppercase lg:text-xs">
                                    Tentang Agen
                                </span>
                            </div>
                            <div className="lg:col-span-9">
                                <p
                                    ref={storyRef}
                                    id="scroll-illumination"
                                    className="m-0 text-2xl leading-[1.28] font-medium tracking-[-0.025em] sm:text-3xl lg:text-[38px] lg:leading-[1.24]"
                                >
                                    {STORY_WORDS.map((word, index) => (
                                        <span key={`${word}-${index}`}>
                                            <span
                                                className={`cg-word ${
                                                    index <= litWordCount ? 'is-lit' : 'is-dim'
                                                }`}
                                            >
                                                {word}
                                            </span>
                                            {index < STORY_WORDS.length - 1 ? ' ' : ''}
                                        </span>
                                    ))}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                            {METRIC_CARDS.map((metric) => (
                                <div
                                    key={metric.title}
                                    className="flex flex-col gap-2 rounded-2xl border border-border-cream bg-white p-5 lg:gap-2.5 lg:p-7"
                                >
                                    <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-light uppercase lg:text-xs">
                                        {metric.eyebrow}
                                    </span>
                                    <span className="font-serif-cg text-[48px] leading-none text-obsidian lg:text-[56px]">
                                        {metric.value}
                                    </span>
                                    <span className="text-[15px] font-semibold text-obsidian">
                                        {metric.title}
                                    </span>
                                    <p className="m-0 text-xs leading-relaxed text-muted-dark lg:text-sm">
                                        {metric.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 3: Tiga Peran Agen AI */}
                <AgentShowcaseSection />

                {/* Section 4: Peta Jalan 2025–2030 */}
                <RoadmapSection />

                {/* Section 5: Ekosistem Modular */}
                <EcosystemSection tautanDaftar={tautanDaftar} />

                {/* Section 6: CTA Box & Footer */}
                <section
                    id="mulai"
                    className="relative overflow-hidden bg-obsidian pt-16 pb-16 text-white lg:pt-28"
                >
                    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-7 lg:px-[72px]">
                        <div className="relative flex flex-col items-center gap-5 rounded-3xl border border-white/12 bg-obsidian-soft px-6 py-10 text-center sm:px-10 sm:py-14 lg:gap-6 lg:p-16">
                            <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-bright uppercase lg:text-xs">
                                Mulai Transformasi Kebun
                            </span>
                            <h2 className="m-0 max-w-3xl text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] text-white lg:text-[44px]">
                                Siap Menggerakkan Kebun Bersama{' '}
                                <span className="font-serif-cg text-[36px] text-cream-accent lg:text-[52px]">
                                    Agen AI?
                                </span>
                            </h2>
                            <p className="m-0 max-w-xl text-sm leading-relaxed text-white/80 lg:text-base">
                                Buat ruang kerja kebun pertama Anda dalam hitungan menit, hubungkan
                                WhatsApp mandor, dan rasakan kendali penuh dari bedengan hingga
                                neraca.
                            </p>
                            <div className="flex w-full flex-col items-center justify-center gap-3 pt-2 sm:w-auto sm:flex-row sm:gap-4">
                                <a
                                    href={tautanDaftar}
                                    className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-white/24 bg-obsidian px-6 py-3.5 text-[15px] font-semibold text-white no-underline transition-all duration-250 hover:-translate-y-0.5 hover:border-emerald-bright sm:w-auto"
                                >
                                    <span>Daftar Gratis Sekarang</span>
                                    <span aria-hidden="true">→</span>
                                </a>
                                <a
                                    href={tautanMasuk}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/28 bg-white/6 px-6 py-3.5 text-[15px] font-medium text-white no-underline transition-colors duration-200 hover:bg-white/14 sm:w-auto"
                                >
                                    Masuk ke Dasbor
                                </a>
                            </div>
                        </div>

                        <footer className="grid grid-cols-1 gap-8 border-b border-white/10 pt-14 pb-8 sm:grid-cols-2 lg:grid-cols-12 lg:pt-20">
                            <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-4">
                                <AgenBrandMark size="sm" label={namaAplikasi} />
                                <p className="m-0 max-w-xs text-sm leading-relaxed text-white/70">
                                    Platform Agentic Agri-ERP untuk pengelolaan kebun &amp;
                                    agribisnis modern Indonesia.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 lg:col-span-2">
                                <span className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                                    Platform
                                </span>
                                <a
                                    href="#cerita"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Cerita
                                </a>
                                <a
                                    href="#agen-ai"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Tim Agen AI
                                </a>
                                <a
                                    href="#peta-jalan"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Peta Jalan
                                </a>
                            </div>

                            <div className="flex flex-col gap-3 lg:col-span-3">
                                <span className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                                    Ekosistem
                                </span>
                                <a
                                    href="#ekosistem"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Lahan &amp; Bedengan
                                </a>
                                <a
                                    href="#ekosistem"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    SOP &amp; Revisi Kebun
                                </a>
                                <a
                                    href="#ekosistem"
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Panen &amp; Neraca Kas
                                </a>
                            </div>

                            <div className="flex flex-col gap-3 lg:col-span-3">
                                <span className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                                    Akses Akun
                                </span>
                                <a
                                    href={tautanMasuk}
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Masuk ke Dasbor
                                </a>
                                <a
                                    href={tautanDaftar}
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Daftar Ruang Kerja
                                </a>
                                <a
                                    href={tautanLupaSandi}
                                    className="text-sm text-white/80 no-underline hover:text-white"
                                >
                                    Pemulihan Sandi
                                </a>
                            </div>
                        </footer>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-8 text-xs text-white/60">
                            <span>© 2026 {namaAplikasi}. Seluruh hak cipta dilindungi.</span>
                            <span>Dibangun untuk Agribisnis Modern Indonesia</span>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
