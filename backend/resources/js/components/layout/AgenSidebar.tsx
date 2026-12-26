import { Link } from '@inertiajs/react';
import { useState } from 'react';

import AgenGreenMascot from '@/components/layout/AgenGreenMascot';

interface AgenSidebarProps {
    activeKey: string;
    pinned: boolean;
    drawerOpen: boolean;
    onTogglePin: () => void;
    onCloseDrawer: () => void;
    onUnreleasedClick: (namaMenu: string) => void;
}

interface MenuItem {
    key: string;
    label: string;
    icon: string;
    href?: string;
    badge?: string;
}

const MENU_UTAMA: readonly MenuItem[] = [
    { key: 'ikhtisar', label: 'Ikhtisar', icon: 'grid_view' },
    { key: 'agen', label: 'Chat Agen', icon: 'chat', href: '/agen' },
    { key: 'lahan', label: 'Lahan', icon: 'landscape' },
    { key: 'alat-bahan', label: 'Alat & Bahan', icon: 'inventory_2' },
    { key: 'jadwal', label: 'Jadwal', icon: 'calendar_today' },
    { key: 'panen-kas', label: 'Panen & Kas', icon: 'payments' },
    { key: 'pekerja', label: 'Pekerja', icon: 'group' },
];

const MENU_SISTEM: readonly MenuItem[] = [
    { key: 'tim-agen', label: 'Tim Agen', icon: 'account_tree' },
    { key: 'sop-kebun', label: 'SOP Kebun', icon: 'menu_book' },
    { key: 'koneksi-wa', label: 'Koneksi WA', icon: 'perm_phone_msg', badge: 'Aktif' },
    { key: 'pengaturan', label: 'Pengaturan', icon: 'settings' },
];

export default function AgenSidebar({
    activeKey,
    pinned,
    drawerOpen,
    onTogglePin,
    onCloseDrawer,
    onUnreleasedClick,
}: AgenSidebarProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Default mengecil (76px); melebar mulus sebagai overlay saat kursor hover atau di-pin
    const isExpanded = pinned || isHovered || drawerOpen;

    const renderNavItem = (item: MenuItem) => {
        const isActive = item.key === activeKey;
        const baseClass = `flex w-full items-center overflow-hidden rounded-xl py-2.5 text-[13.5px] transition-all duration-200 ${
            isExpanded ? 'justify-between px-3' : 'justify-center px-0'
        } ${
            isActive
                ? 'border border-white/10 bg-obsidian-card font-semibold text-white'
                : 'border border-transparent text-white/65 hover:bg-white/[0.08] hover:text-white'
        }`;

        const inner = (
            <>
                <span className="flex min-w-0 items-center gap-3">
                    <span
                        className={`material-symbols-outlined shrink-0 text-[19px] ${
                            isActive ? 'text-emerald-bright' : 'text-white/50'
                        }`}
                    >
                        {item.icon}
                    </span>
                    <span
                        className={`truncate whitespace-nowrap transition-all duration-200 ${
                            isExpanded
                                ? 'w-auto translate-x-0 opacity-100'
                                : 'pointer-events-none hidden w-0 -translate-x-2 opacity-0'
                        }`}
                    >
                        {item.label}
                    </span>
                </span>
                {isExpanded && item.badge && (
                    <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-bright/15 px-2 py-0.5 text-[11px] font-medium text-emerald-bright">
                        {item.badge}
                    </span>
                )}
            </>
        );

        if (item.href) {
            return (
                <Link
                    key={item.key}
                    href={item.href}
                    title={!isExpanded ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={onCloseDrawer}
                    className={`${baseClass} no-underline`}
                >
                    {inner}
                </Link>
            );
        }

        return (
            <button
                key={item.key}
                type="button"
                title={!isExpanded ? item.label : undefined}
                onClick={() => onUnreleasedClick(item.label)}
                className={`${baseClass} cursor-pointer bg-transparent text-left`}
            >
                {inner}
            </button>
        );
    };

    return (
        <>
            {drawerOpen && (
                <div
                    aria-hidden="true"
                    onClick={onCloseDrawer}
                    className="fixed inset-0 z-40 bg-obsidian/55 backdrop-blur-xs lg:hidden"
                />
            )}

            {/* Spacer agar panggung chat tidak bergeser saat sidebar melebar via hover overlay */}
            <div
                aria-hidden="true"
                className={`hidden shrink-0 transition-[width] duration-280 lg:block ${
                    pinned ? 'w-[256px]' : 'w-[76px]'
                }`}
            />

            <aside
                id="cg-sidebar"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`thin-scroll-dark fixed inset-y-0 left-0 z-45 flex h-full shrink-0 flex-col justify-between overflow-x-hidden overflow-y-auto border-r border-white/10 bg-obsidian py-5 text-white transition-[width,padding,transform,box-shadow] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                        ? `w-[256px] px-4 ${!pinned ? 'shadow-[12px_0_40px_rgba(11,15,14,0.32)]' : ''}`
                        : 'w-[76px] px-2.5'
                } ${drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div className="flex flex-col gap-7">
                    <div
                        className={`flex px-1 ${
                            isExpanded
                                ? 'items-center justify-between gap-2'
                                : 'flex-col items-center gap-2.5'
                        }`}
                    >
                        <Link
                            href="/"
                            title="Agen — Beranda"
                            className="inline-flex min-w-0 items-center gap-2.5 text-white no-underline focus:outline-none"
                        >
                            <AgenGreenMascot size="sm" />
                            {isExpanded && (
                                <span className="truncate text-[15px] font-semibold tracking-tight whitespace-nowrap">
                                    Agen
                                </span>
                            )}
                        </Link>

                        {isExpanded && (
                            <button
                                id="cg-sidebar-toggle"
                                type="button"
                                onClick={() => {
                                    if (window.innerWidth < 1024) {
                                        onCloseDrawer();
                                    } else {
                                        onTogglePin();
                                    }
                                }}
                                aria-label={pinned ? 'Lepas kunci sidebar' : 'Kunci sidebar terbuka'}
                                title={pinned ? 'Kecilkan kembali (Hover mode)' : 'Kunci tetap terbuka'}
                                className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                                    pinned
                                        ? 'border-emerald-bright/40 bg-emerald-bright/15 text-emerald-bright'
                                        : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/12 hover:text-white'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[16px]">
                                    {pinned ? 'keep_off' : 'keep'}
                                </span>
                            </button>
                        )}
                    </div>

                    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
                        {isExpanded && (
                            <p className="m-0 px-3 pb-1.5 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap text-white/40 uppercase">
                                Menu Utama
                            </p>
                        )}
                        {MENU_UTAMA.map(renderNavItem)}
                    </nav>

                    <div className="flex flex-col gap-1">
                        {isExpanded && (
                            <p className="m-0 px-3 pb-1.5 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap text-white/40 uppercase">
                                Sistem &amp; Panduan
                            </p>
                        )}
                        {MENU_SISTEM.map(renderNavItem)}
                    </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                    <button
                        type="button"
                        onClick={() => onUnreleasedClick('Profil Kebun Nusantara')}
                        title="Profil Kebun Nusantara"
                        className={`flex w-full cursor-pointer items-center rounded-2xl border border-white/10 bg-obsidian-soft p-2.5 text-left transition-colors duration-200 hover:bg-obsidian-card ${
                            isExpanded ? 'justify-between gap-2.5' : 'justify-center px-0'
                        }`}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-bright/15 text-emerald-bright">
                                <span className="material-symbols-outlined text-[18px]">
                                    agriculture
                                </span>
                            </span>
                            {isExpanded && (
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate text-[13.5px] font-semibold text-white">
                                        Kebun Nusantara
                                    </span>
                                    <span className="truncate text-[11.5px] text-white/50">
                                        Pemilik Lahan
                                    </span>
                                </div>
                            )}
                        </div>
                        {isExpanded && (
                            <span className="material-symbols-outlined shrink-0 text-[18px] text-white/45">
                                expand_more
                            </span>
                        )}
                    </button>
                </div>
            </aside>
        </>
    );
}
