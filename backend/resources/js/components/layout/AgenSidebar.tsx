import { Link } from '@inertiajs/react';

interface AgenSidebarProps {
    activeKey: string;
    collapsed: boolean;
    drawerOpen: boolean;
    onToggleCollapse: () => void;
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
    collapsed,
    drawerOpen,
    onToggleCollapse,
    onCloseDrawer,
    onUnreleasedClick,
}: AgenSidebarProps) {
    const renderNavItem = (item: MenuItem) => {
        const isActive = item.key === activeKey;
        const baseClass = `flex w-full items-center ${
            collapsed ? 'justify-center px-0' : 'justify-between px-3'
        } gap-2 rounded-xl py-2.5 text-[13.5px] transition-all duration-200 ${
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
                    {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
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
                    title={item.label}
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
                title={item.label}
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

            <aside
                id="cg-sidebar"
                className={`thin-scroll-dark fixed inset-y-0 left-0 z-45 flex h-full shrink-0 flex-col justify-between overflow-x-hidden overflow-y-auto border-r border-white/10 bg-obsidian py-5 text-white transition-all duration-280 lg:static ${
                    collapsed ? 'lg:w-[76px] lg:px-2.5' : 'w-[264px] px-4 lg:w-[256px]'
                } ${drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div className="flex flex-col gap-7">
                    <div
                        className={`flex px-1 ${
                            collapsed
                                ? 'flex-col items-center gap-2.5'
                                : 'items-center justify-between gap-2'
                        }`}
                    >
                        <Link
                            href="/"
                            title="Agen — Beranda"
                            className="inline-flex items-center gap-2.5 text-white no-underline focus:outline-none"
                        >
                            <span className="rainbow-ring inline-flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-obsidian p-1">
                                <svg
                                    width="26"
                                    height="18"
                                    viewBox="0 0 28 20"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <rect
                                        x="0.5"
                                        y="1"
                                        width="27"
                                        height="18"
                                        rx="9"
                                        fill="#16A34A"
                                    />
                                    <ellipse cx="10" cy="10" rx="3.4" ry="4.2" fill="#ffffff" />
                                    <ellipse cx="18.2" cy="10" rx="3.4" ry="4.2" fill="#ffffff" />
                                    <circle cx="10.8" cy="10.2" r="1.7" fill="#0B0F0E" />
                                    <circle cx="19" cy="10.2" r="1.7" fill="#0B0F0E" />
                                </svg>
                            </span>
                            {!collapsed && (
                                <span className="text-[15px] font-semibold tracking-tight">
                                    Agen
                                </span>
                            )}
                        </Link>

                        <button
                            id="cg-sidebar-toggle"
                            type="button"
                            onClick={() => {
                                if (window.innerWidth < 1024) {
                                    onCloseDrawer();
                                } else {
                                    onToggleCollapse();
                                }
                            }}
                            aria-label="Tutup atau buka sidebar"
                            title="Tutup / Buka Sidebar"
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition-colors hover:bg-white/12 hover:text-white"
                        >
                            <span
                                className={`material-symbols-outlined text-[18px] transition-transform duration-280 ${
                                    collapsed ? 'rotate-180' : ''
                                }`}
                            >
                                chevron_left
                            </span>
                        </button>
                    </div>

                    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
                        {!collapsed && (
                            <p className="m-0 px-3 pb-1.5 text-[11px] font-medium tracking-[0.14em] text-white/40 uppercase">
                                Menu Utama
                            </p>
                        )}
                        {MENU_UTAMA.map(renderNavItem)}
                    </nav>

                    <div className="flex flex-col gap-1">
                        {!collapsed && (
                            <p className="m-0 px-3 pb-1.5 text-[11px] font-medium tracking-[0.14em] text-white/40 uppercase">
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
                            collapsed ? 'justify-center px-0' : 'justify-between gap-2.5'
                        }`}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-bright/15 text-emerald-bright">
                                <span className="material-symbols-outlined text-[18px]">
                                    agriculture
                                </span>
                            </span>
                            {!collapsed && (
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
                        {!collapsed && (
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
