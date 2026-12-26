import { Link } from '@inertiajs/react';

interface ProfilPopoverProps {
    isOpen: boolean;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onUnreleasedClick: (nama: string) => void;
}

export default function ProfilPopover({
    isOpen,
    onMouseEnter,
    onMouseLeave,
    onUnreleasedClick,
}: ProfilPopoverProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <section
            role="dialog"
            aria-label="Profil Kebun Nusantara"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="fixed top-[60px] right-4 z-50 w-[264px] overflow-hidden rounded-2xl border border-cream-border bg-white shadow-composer lg:right-7"
        >
            <div className="flex items-center gap-3 border-b border-cream-border bg-cream/70 px-4 py-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-emerald-agen">
                    <span className="material-symbols-outlined text-[20px]">agriculture</span>
                </span>
                <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-semibold text-ink">
                        Kebun Nusantara
                    </span>
                    <span className="truncate text-[12px] text-ink-muted">Pemilik Lahan</span>
                </div>
            </div>

            <div className="flex flex-col gap-0.5 p-2">
                <button
                    type="button"
                    onClick={() => onUnreleasedClick('Profil & Kebun')}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-cream"
                >
                    <span className="material-symbols-outlined text-[18px] text-ink-muted">
                        person
                    </span>
                    <span>Profil &amp; Kebun</span>
                </button>
                <button
                    type="button"
                    onClick={() => onUnreleasedClick('Koneksi WA')}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-cream"
                >
                    <span className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[18px] text-ink-muted">
                            perm_phone_msg
                        </span>
                        <span>Koneksi WA</span>
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-agen">Aktif</span>
                </button>
                <button
                    type="button"
                    onClick={() => onUnreleasedClick('Pengaturan')}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13px] font-medium text-ink transition-colors hover:bg-cream"
                >
                    <span className="material-symbols-outlined text-[18px] text-ink-muted">
                        settings
                    </span>
                    <span>Pengaturan</span>
                </button>
            </div>

            <div className="border-t border-cream-border p-2">
                <Link
                    href="/"
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-ink-muted no-underline transition-colors hover:bg-cream hover:text-ink"
                >
                    <span className="material-symbols-outlined text-[18px]">home</span>
                    <span>Halaman Welcome</span>
                </Link>
            </div>
        </section>
    );
}
