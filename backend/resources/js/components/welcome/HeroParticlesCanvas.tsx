import { useEffect, useRef } from 'react';

interface HeroParticlesCanvasProps {
    containerRef: React.RefObject<HTMLElement | null>;
}

interface ParticleDot {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    c: string;
}

const PARTICLE_COLORS = ['#4285F4', '#34A853', '#FBBC05', '#10B981', '#5B3DF5'] as const;

export default function HeroParticlesCanvas({ containerRef }: HeroParticlesCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        let width = 0;
        let height = 0;
        let rafId = 0;
        const mouse = { x: -9999, y: -9999 };

        const resizeCanvas = () => {
            width = canvas.width = canvas.offsetWidth || window.innerWidth;
            height = canvas.height = canvas.offsetHeight || window.innerHeight;
        };

        resizeCanvas();

        const dotCount = width < 768 ? 24 : 46;
        const dots: ParticleDot[] = Array.from({ length: dotCount }, (_, index) => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: 1.5 + Math.random() * 2,
            c: PARTICLE_COLORS[index % PARTICLE_COLORS.length],
        }));

        const handleMouseMove = (event: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = event.clientX - rect.left;
            mouse.y = event.clientY - rect.top;
        };

        const handleMouseLeave = () => {
            mouse.x = -9999;
            mouse.y = -9999;
        };

        const hostElement = containerRef.current;
        window.addEventListener('resize', resizeCanvas);
        hostElement?.addEventListener('mousemove', handleMouseMove);
        hostElement?.addEventListener('mouseleave', handleMouseLeave);

        const tick = () => {
            ctx.clearRect(0, 0, width, height);

            for (const dot of dots) {
                const dx = dot.x - mouse.x;
                const dy = dot.y - mouse.y;
                const dist = Math.hypot(dx, dy);

                if (dist < 140 && dist > 0) {
                    const force = (140 - dist) / 140;
                    dot.x += (dx / dist) * force * 2.2;
                    dot.y += (dy / dist) * force * 2.2;
                }

                dot.x = (dot.x + dot.vx + width) % width;
                dot.y = (dot.y + dot.vy + height) % height;

                ctx.beginPath();
                ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
                ctx.fillStyle = dot.c;
                ctx.globalAlpha = 0.55;
                ctx.fill();
            }

            rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resizeCanvas);
            hostElement?.removeEventListener('mousemove', handleMouseMove);
            hostElement?.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [containerRef]);

    return (
        <canvas
            ref={canvasRef}
            id="hero-particles"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
        />
    );
}
