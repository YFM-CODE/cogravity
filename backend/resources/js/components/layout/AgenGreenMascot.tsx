interface AgenGreenMascotProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export default function AgenGreenMascot({
    size = 'md',
    className = '',
}: AgenGreenMascotProps) {
    const dimensions = {
        sm: { box: 'w-8 h-8', svgW: 18, svgH: 13 },
        md: { box: 'w-10 h-10', svgW: 24, svgH: 17 },
        lg: { box: 'w-14 h-12', svgW: 34, svgH: 24 },
    }[size];

    return (
        <span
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
                <circle cx="10.8" cy="10.2" r="1.7" fill="#0B0F0E" />
                <circle cx="19" cy="10.2" r="1.7" fill="#0B0F0E" />
            </svg>
        </span>
    );
}
