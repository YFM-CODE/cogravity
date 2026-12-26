import { useEffect, useRef } from 'react';

import { ECOSYSTEM_CARDS } from '@/data/welcomeData';

interface EcosystemSectionProps {
    tautanDaftar: string;
}

export default function EcosystemSection({ tautanDaftar }: EcosystemSectionProps) {
    const clipTrackRef = useRef<HTMLDivElement | null>(null);
    const clipMediaRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleScroll = () => {
            const track = clipTrackRef.current;
            const media = clipMediaRef.current;
            if (!track || !media) {
                return;
            }

            const rect = track.getBoundingClientRect();
            const scrollable = track.offsetHeight - window.innerHeight;
            if (scrollable > 0) {
                const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
                const insetV = (20 * (1 - progress)).toFixed(2);
                const insetH = (26 * (1 - progress)).toFixed(2);
                const radius = (24 * (1 - progress)).toFixed(1);
                media.style.clipPath = `inset(${insetV}% ${insetH}% round ${radius}px)`;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <section id="ekosistem">
            {/* Desktop sticky clip-path reveal */}
            <div ref={clipTrackRef} className="relative hidden min-h-[190vh] bg-obsidian lg:block">
                <div className="sticky top-0 grid h-svh min-h-[620px] place-items-center overflow-hidden bg-obsidian">
                    <div
                        ref={clipMediaRef}
                        className="absolute inset-0 will-change-[clip-path]"
                        style={{ clipPath: 'inset(20% 26% round 24px)' }}
                    >
                        <img
                            src="/images/welcome/lahan_kebun_selatan.jpg"
                            alt="Transparansi di Setiap Bedengan Agen"
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-obsidian/46" />
                    </div>
                    <h2 className="font-serif-cg relative z-10 m-0 max-w-4xl px-8 text-center text-7xl leading-none text-white">
                        Transparansi di Setiap Bedengan
                    </h2>
                </div>
            </div>

            {/* Mobile banner matching MobileWelcomeCogravity.html */}
            <div className="relative flex h-64 items-center justify-center overflow-hidden bg-obsidian lg:hidden">
                <img
                    src="/images/welcome/lahan_kebun_selatan.jpg"
                    alt="Transparansi di Setiap Bedengan"
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-obsidian/58" />
                <h2 className="font-serif-cg relative z-10 m-0 px-6 text-center text-4xl leading-tight text-white">
                    Transparansi di Setiap Bedengan
                </h2>
            </div>

            {/* Modular 5-card Bento Grid */}
            <div className="bg-cream py-16 text-obsidian lg:py-28">
                <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 sm:px-7 lg:gap-12 lg:px-[72px]">
                    <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end lg:gap-6">
                        <div className="flex max-w-xl flex-col gap-2.5 lg:gap-3">
                            <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-light uppercase lg:text-xs">
                                Ekosistem Modular
                            </span>
                            <h2 className="m-0 text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] lg:text-[44px]">
                                Lima Lini Terpadu untuk{' '}
                                <span className="font-serif-cg text-[36px] lg:text-[52px]">
                                    Pertumbuhan Kebun.
                                </span>
                            </h2>
                        </div>
                        <a
                            href={tautanDaftar}
                            className="text-sm font-semibold text-obsidian no-underline hover:underline"
                        >
                            Coba Semua Modul →
                        </a>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
                        {ECOSYSTEM_CARDS.map((card) => (
                            <article
                                key={card.eyebrow}
                                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-350 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(11,15,14,0.08)] ${
                                    card.desktopSpan
                                } ${
                                    card.dark
                                        ? 'border-white/14 bg-obsidian text-white'
                                        : 'border-border-cream bg-white text-obsidian'
                                } ${card.desktopSpan !== 'lg:col-span-4' ? 'lg:min-h-96' : ''}`}
                            >
                                <div className={`relative overflow-hidden ${card.imageHeightClass}`}>
                                    <img
                                        src={card.imageSrc}
                                        alt={card.imageAlt}
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                </div>
                                <div
                                    className={`flex flex-col gap-2 p-5 lg:p-6 ${
                                        card.desktopSpan !== 'lg:col-span-4' ? 'lg:p-7' : ''
                                    } ${card.dark ? 'bg-obsidian' : ''}`}
                                >
                                    <span
                                        className={`text-[11px] font-semibold tracking-[0.08em] uppercase lg:text-xs ${
                                            card.dark ? 'text-emerald-bright' : 'text-emerald-light'
                                        }`}
                                    >
                                        {card.eyebrow}
                                    </span>
                                    <h3
                                        className={`m-0 font-semibold ${
                                            card.desktopSpan !== 'lg:col-span-4'
                                                ? 'text-lg lg:text-2xl'
                                                : 'text-lg lg:text-xl'
                                        } ${card.dark ? 'text-white' : 'text-obsidian'}`}
                                    >
                                        {card.title}
                                    </h3>
                                    <p
                                        className={`m-0 text-xs leading-relaxed lg:text-sm ${
                                            card.dark ? 'text-white/80' : 'text-muted-dark'
                                        }`}
                                    >
                                        {card.description}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
