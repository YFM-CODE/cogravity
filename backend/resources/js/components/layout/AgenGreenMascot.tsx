import { useEffect, useRef, useState } from 'react';

interface AgenGreenMascotProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    trackCursor?: boolean;
}

export default function AgenGreenMascot({
    size = 'md',
    className = '',
    trackCursor = true,
}: AgenGreenMascotProps) {
    const containerRef = useRef<HTMLSpanElement | null>(null);
    const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    useEffect(() => {
        if (!trackCursor) {
            return;
        }

        let rafId = 0;

        const handleMouseMove = (event: MouseEvent) => {
            if (rafId) {
                window.cancelAnimationFrame(rafId);
            }

            rafId = window.requestAnimationFrame(() => {
                const el = containerRef.current;
                if (!el) {
                    return;
                }

                const rect = el.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const dx = event.clientX - centerX;
                const dy = event.clientY - centerY;
                const angle = Math.atan2(dy, dx);
                const distance = Math.min(1, Math.hypot(dx, dy) / 180);

                // Batasi pergerakan pupil di dalam sclera putih (rx=3.4, ry=4.2, r=1.7)
                setOffset({
                    x: Math.cos(angle) * distance * 1.45,
                    y: Math.sin(angle) * distance * 1.9,
                });
            });
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (rafId) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [trackCursor]);

    const dimensions = {
        sm: { box: 'w-8 h-8', svgW: 18, svgH: 13 },
        md: { box: 'w-10 h-10', svgW: 24, svgH: 17 },
        lg: { box: 'w-14 h-12', svgW: 34, svgH: 24 },
    }[size];

    return (
        <span
            ref={containerRef}
            className={`rainbow-ring inline-flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-obsidian ${dimensions.box} ${className}`}
        >
            <svg
                width={dimensions.svgW}
                height={dimensions.svgH}
                viewBox="0 0 28 20"
                fill="none"
                aria-hidden="true"
            >
                <rect x="0.5" y="1" width="27" height="18" rx="9" fill="#16A34A" />
                <ellipse cx="10" cy="10" rx="3.4" ry="4.2" fill="#ffffff" />
                <ellipse cx="18.2" cy="10" rx="3.4" ry="4.2" fill="#ffffff" />
                <circle
                    cx={10 + offset.x}
                    cy={10 + offset.y}
                    r="1.7"
                    fill="#0B0F0E"
                />
                <circle
                    cx={18.2 + offset.x}
                    cy={10 + offset.y}
                    r="1.7"
                    fill="#0B0F0E"
                />
            </svg>
        </span>
    );
}
