import { useEffect, useRef, useState } from 'react';

import { ROADMAP_PHASES } from '@/data/welcomeData';

export default function RoadmapSection() {
    const trackRef = useRef<HTMLDivElement | null>(null);
    const [activePhase, setActivePhase] = useState<number>(0);

    useEffect(() => {
        const handleScroll = () => {
            const track = trackRef.current;
            if (!track) {
                return;
            }

            const rect = track.getBoundingClientRect();
            const scrollable = track.offsetHeight - window.innerHeight;
            if (scrollable > 0 && rect.top <= 0 && rect.bottom >= window.innerHeight) {
                const progress = Math.min(0.999, Math.max(0, -rect.top / scrollable));
                const nextPhase = Math.min(
                    ROADMAP_PHASES.length - 1,
                    Math.floor(progress * ROADMAP_PHASES.length),
                );
                setActivePhase(nextPhase);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const current = ROADMAP_PHASES[activePhase];

    return (
        <section id="peta-jalan" className="bg-obsidian text-white">
            {/* Desktop sticky cinematic scroll timeline */}
            <div ref={trackRef} className="relative hidden min-h-[290vh] bg-obsidian lg:block">
                <div className="sticky top-0 flex h-svh min-h-[680px] flex-col justify-between overflow-hidden bg-obsidian pt-[108px] pb-14">
                    {ROADMAP_PHASES.map((phase, index) => (
                        <img
                            key={phase.year}
                            src={phase.imageSrc}
                            alt={phase.imageAlt}
                            className={`cg-roadmap-bg ${activePhase === index ? 'is-active' : ''}`}
                        />
                    ))}
                    <div className="cg-roadmap-scrim" />

                    <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-[72px]">
                        <div className="flex flex-col gap-2">
                            <h2 className="font-serif-cg m-0 text-5xl text-white">
                                Lima Fase Transformasi Kebun
                            </h2>
                        </div>
                        <p className="m-0 max-w-sm text-sm leading-relaxed text-white/80">
                            Evolusi bertahap dari digitalisasi bedengan hingga ekosistem agribisnis
                            cerdas berskala nasional.
                        </p>
                    </div>

                    <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[72px]">
                        <div className="mb-6 grid grid-cols-12 items-end gap-8">
                            <div className="col-span-5">
                                <div className="font-serif-cg text-7xl leading-none text-white">
                                    {current.year}
                                </div>
                            </div>
                            <div className="col-span-7 flex flex-col gap-2">
                                <h3 className="m-0 text-3xl font-semibold text-white">
                                    {current.title}
                                </h3>
                                <p className="m-0 max-w-xl text-base leading-relaxed text-white/85">
                                    {current.description}
                                </p>
                            </div>
                        </div>

                        <div className="relative my-6 h-[2px] rounded-full bg-white/22">
                            <div
                                className="absolute inset-0 origin-left rounded-full transition-transform duration-700"
                                style={{
                                    background:
                                        'linear-gradient(90deg, #10B981, #4285F4, #FBBC05, #EA4335)',
                                    transform: `scaleX(${(activePhase + 1) / ROADMAP_PHASES.length})`,
                                }}
                            />
                        </div>

                        <div className="grid grid-cols-5 gap-4">
                            {ROADMAP_PHASES.map((phase, index) => {
                                const isActive = activePhase === index;

                                return (
                                    <button
                                        key={phase.year}
                                        type="button"
                                        onClick={() => setActivePhase(index)}
                                        className={`flex cursor-pointer flex-col gap-2 border-0 bg-transparent py-2 text-left transition-colors duration-250 ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-white/65 hover:text-white'
                                        }`}
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full border-2 transition-all duration-250 ${
                                                isActive
                                                    ? 'scale-125 border-white bg-emerald-bright shadow-[0_0_0_4px_rgba(16,185,129,0.25)]'
                                                    : 'border-white/65 bg-obsidian'
                                            }`}
                                        />
                                        <span className="text-sm font-semibold">{phase.year}</span>
                                        <span className="text-xs text-white/75">
                                            {phase.shortLabel}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile stacked cards matching MobileWelcomeCogravity.html */}
            <div className="py-16 lg:hidden">
                <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 sm:px-7">
                    <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-bright uppercase">
                            Peta Jalan 2025–2030
                        </span>
                        <h2 className="font-serif-cg m-0 text-4xl leading-tight text-white">
                            Lima Fase Transformasi Kebun
                        </h2>
                    </div>

                    <div className="flex flex-col gap-6">
                        {ROADMAP_PHASES.map((phase) => (
                            <article
                                key={phase.year}
                                className="overflow-hidden rounded-2xl border border-white/15 bg-obsidian-soft"
                            >
                                <img
                                    src={phase.imageSrc}
                                    alt={phase.imageAlt}
                                    className="h-48 w-full object-cover"
                                />
                                <div className="flex flex-col gap-1.5 p-5">
                                    <span className="font-serif-cg text-3xl leading-none text-white">
                                        {phase.year}
                                    </span>
                                    <h3 className="m-0 text-lg font-semibold text-white">
                                        {phase.title}
                                    </h3>
                                    <p className="m-0 text-xs leading-relaxed text-white/80">
                                        {phase.description}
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
