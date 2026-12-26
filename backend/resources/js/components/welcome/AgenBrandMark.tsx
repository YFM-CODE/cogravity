interface AgenBrandMarkProps {
    size?: 'sm' | 'md';
    label?: string;
}

export default function AgenBrandMark({
    size = 'md',
    label = 'Agen',
}: AgenBrandMarkProps) {
    const isSmall = size === 'sm';

    return (
        <span className="inline-flex items-center gap-2.5 sm:gap-3">
            <span
                className={`ai-rainbow-ring ai-rainbow-glow inline-flex items-center justify-center rounded-full bg-obsidian ${
                    isSmall ? 'px-[3px] py-[2px]' : 'px-1 py-[3px]'
                }`}
            >
                <svg
                    width={isSmall ? 24 : 28}
                    height={isSmall ? 16 : 18}
                    viewBox="0 0 28 18"
                    fill="none"
                    aria-hidden="true"
                >
                    <rect x="0.5" y="0.5" width="27" height="17" rx="8.5" fill="#0B0F0E" />
                    <ellipse cx="9.8" cy="9" rx="3.1" ry="3.9" fill="#FFFFFF" />
                    <ellipse cx="18.2" cy="9" rx="3.1" ry="3.9" fill="#FFFFFF" />
                    <circle cx="10.6" cy="9.2" r="1.4" fill="#0B0F0E" />
                    <circle cx="19" cy="9.2" r="1.4" fill="#0B0F0E" />
                </svg>
            </span>
            <span
                className={`font-bold tracking-[-0.02em] text-white ${
                    isSmall ? 'text-[17px]' : 'text-lg'
                }`}
            >
                {label}
            </span>
        </span>
    );
}
