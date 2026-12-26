import { type ReactNode, useEffect, useRef, useState } from 'react';

import AgenSidebar from '@/components/layout/AgenSidebar';
import NotifikasiPopover from '@/components/layout/NotifikasiPopover';
import type { DrafPersetujuanItem } from '@/types/agen';

interface AgenAppLayoutProps {
    activeMenu: string;
    breadcrumbCurrent: string;
    breadcrumbSub?: string | null;
    statusPill?: string | null;
    searchQuery: string;
    onSearchChange: (value: string) => void;
    notifikasiMenunggu: DrafPersetujuanItem[];
    notifikasiArsip: DrafPersetujuanItem[];
    notifOpen: boolean;
    onToggleNotif: (next?: boolean) => void;
    children: ReactNode;
}

export default function AgenAppLayout({
    activeMenu,
    breadcrumbCurrent,
    breadcrumbSub,
    statusPill,
    searchQuery,
    onSearchChange,
    notifikasiMenunggu,
    notifikasiArsip,
    notifOpen,
    onToggleNotif,
    children,
}: AgenAppLayoutProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [toastMsg, setToastMsg] = useState<string | null>(null);
    const searchInputRef = useRef<HTMLInputElement | null>(null);

    const showToast = (pesan: string) => {
        setToastMsg(pesan);
    };

    useEffect(() => {
        if (!toastMsg) {
            return;
        }
        const timer = window.setTimeout(() => setToastMsg(null), 2600);
        return () => window.clearTimeout(timer);
    }, [toastMsg]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="agen-app-shell flex h-screen overflow-hidden bg-cream text-ink">
            <AgenSidebar
                activeKey={activeMenu}
                collapsed={collapsed}
                drawerOpen={drawerOpen}
                onToggleCollapse={() => setCollapsed((prev) => !prev)}
                onCloseDrawer={() => setDrawerOpen(false)}
                onUnreleasedClick={(nama) =>
                    showToast(`Halaman ${nama} akan dibuka pada modul berikutnya.`)
                }
            />

            <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-cream">
                <header className="z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-cream-border bg-cream/90 px-4 backdrop-blur-md lg:px-7">
                    <div className="flex min-w-0 items-center gap-2 text-[13.5px]">
                        <button
                            id="cg-mobile-menu-btn"
                            type="button"
                            aria-label="Buka menu"
                            onClick={() => setDrawerOpen(true)}
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cream-border bg-white text-ink lg:hidden"
                        >
                            <span className="material-symbols-outlined text-[20px]">menu</span>
                        </button>

                        <span className="hidden text-ink-muted sm:inline">Kebun Nusantara</span>
                        <span className="material-symbols-outlined hidden text-[16px] text-ink-muted/60 sm:inline">
                            chevron_right
                        </span>
                        <span
                            className={`truncate ${
                                breadcrumbSub ? 'text-ink-muted' : 'font-semibold text-ink'
                            }`}
                        >
                            {breadcrumbCurrent}
                        </span>

                        {breadcrumbSub && (
                            <>
                                <span className="material-symbols-outlined text-[16px] text-ink-muted/60">
                                    chevron_right
                                </span>
                                <span className="truncate font-semibold text-ink">
                                    {breadcrumbSub}
                                </span>
                            </>
                        )}

                        {statusPill && (
                            <span className="ml-1 hidden items-center rounded-full border border-cream-border bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-ink-muted md:inline-flex">
                                {statusPill}
                            </span>
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                        <label className="relative hidden items-center sm:flex">
                            <span className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[17px] text-ink-muted">
                                search
                            </span>
                            <input
                                ref={searchInputRef}
                                type="search"
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder="Cari obrolan atau draf..."
                                className="w-48 rounded-full border border-cream-border bg-white py-1.5 pr-12 pl-9 text-[13px] text-ink transition-all placeholder:text-ink-muted/70 focus:border-obsidian focus:ring-2 focus:ring-obsidian/15 focus:outline-none lg:w-64"
                            />
                            <kbd className="pointer-events-none absolute right-3 rounded-md border border-cream-border bg-cream px-1.5 py-0.5 font-sans text-[11px] text-ink-muted">
                                ⌘K
                            </kbd>
                        </label>

                        <button
                            type="button"
                            aria-label="Notifikasi"
                            aria-expanded={notifOpen}
                            onClick={() => onToggleNotif(!notifOpen)}
                            className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-cream-border bg-white text-ink-muted transition-all hover:border-ink/30 hover:text-ink"
                        >
                            <span className="material-symbols-outlined text-[19px]">
                                notifications
                            </span>
                            {notifikasiMenunggu.length > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-obsidian px-1 text-[10.5px] font-semibold text-white tabular-nums">
                                    {notifikasiMenunggu.length}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            aria-label="Profil pengguna"
                            onClick={() =>
                                showToast('Halaman Profil akan dibuka pada modul autentikasi.')
                            }
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-cream-border bg-white text-ink-muted transition-all hover:border-ink/30 hover:text-ink"
                        >
                            <span className="material-symbols-outlined text-[19px]">person</span>
                        </button>
                    </div>
                </header>

                <NotifikasiPopover
                    isOpen={notifOpen}
                    onClose={() => onToggleNotif(false)}
                    menunggu={notifikasiMenunggu}
                    arsip={notifikasiArsip}
                    onShowToast={showToast}
                />

                {children}
            </div>

            {toastMsg && (
                <div
                    role="status"
                    className="fixed right-5 bottom-5 z-50 rounded-xl bg-obsidian px-4 py-2.5 text-[12.5px] font-medium text-white shadow-composer"
                >
                    {toastMsg}
                </div>
            )}
        </div>
    );
}
