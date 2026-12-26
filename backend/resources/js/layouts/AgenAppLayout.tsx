import { type ReactNode, useEffect, useRef, useState } from 'react';

import AgenSidebar from '@/components/layout/AgenSidebar';
import NotifikasiPopover from '@/components/layout/NotifikasiPopover';
import ProfilPopover from '@/components/layout/ProfilPopover';
import type { DrafPersetujuanItem } from '@/types/agen';

interface AgenAppLayoutProps {
    activeMenu: string;
    breadcrumbCurrent: string;
    subtitleText?: string | null;
    searchQuery: string;
    onSearchChange: (value: string) => void;
    notifikasiMenunggu: DrafPersetujuanItem[];
    notifikasiArsip: DrafPersetujuanItem[];
    notifOpen: boolean;
    onToggleNotif: (next?: boolean) => void;
    onSelectDraf?: (draf: DrafPersetujuanItem) => void;
    toastMessage?: string | null;
    onClearToast?: () => void;
    children: ReactNode;
}

export default function AgenAppLayout({
    activeMenu,
    breadcrumbCurrent,
    subtitleText,
    searchQuery,
    onSearchChange,
    notifikasiMenunggu,
    notifikasiArsip,
    notifOpen,
    onToggleNotif,
    onSelectDraf,
    toastMessage,
    onClearToast,
    children,
}: AgenAppLayoutProps) {
    const [pinned, setPinned] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [profilOpen, setProfilOpen] = useState(false);
    const [localToast, setLocalToast] = useState<string | null>(null);

    const searchInputRef = useRef<HTMLInputElement | null>(null);
    const notifTimerRef = useRef<number | null>(null);
    const profilTimerRef = useRef<number | null>(null);

    const activeToast = toastMessage ?? localToast;

    const clearTimer = (ref: React.MutableRefObject<number | null>) => {
        if (ref.current !== null) {
            window.clearTimeout(ref.current);
            ref.current = null;
        }
    };

    const openNotifHover = () => {
        clearTimer(notifTimerRef);
        clearTimer(profilTimerRef);
        setProfilOpen(false);
        onToggleNotif(true);
    };

    const scheduleCloseNotif = () => {
        clearTimer(notifTimerRef);
        notifTimerRef.current = window.setTimeout(() => {
            onToggleNotif(false);
        }, 160);
    };

    const openProfilHover = () => {
        clearTimer(profilTimerRef);
        clearTimer(notifTimerRef);
        onToggleNotif(false);
        setProfilOpen(true);
    };

    const scheduleCloseProfil = () => {
        clearTimer(profilTimerRef);
        profilTimerRef.current = window.setTimeout(() => {
            setProfilOpen(false);
        }, 160);
    };

    useEffect(() => {
        return () => {
            clearTimer(notifTimerRef);
            clearTimer(profilTimerRef);
        };
    }, []);

    useEffect(() => {
        if (!activeToast) {
            return;
        }
        const timer = window.setTimeout(() => {
            setLocalToast(null);
            onClearToast?.();
        }, 2600);
        return () => window.clearTimeout(timer);
    }, [activeToast, onClearToast]);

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
                pinned={pinned}
                drawerOpen={drawerOpen}
                onTogglePin={() => setPinned((prev) => !prev)}
                onCloseDrawer={() => setDrawerOpen(false)}
                onUnreleasedClick={(nama) =>
                    setLocalToast(`Halaman ${nama} akan dibuka pada modul berikutnya.`)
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
                        <span className="truncate font-semibold text-ink">{breadcrumbCurrent}</span>

                        {subtitleText && (
                            <span className="hidden truncate text-[13px] font-normal text-ink-muted md:inline">
                                · {subtitleText}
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

                        <div
                            className="relative"
                            onMouseEnter={openNotifHover}
                            onMouseLeave={scheduleCloseNotif}
                        >
                            <button
                                type="button"
                                aria-label="Notifikasi"
                                aria-expanded={notifOpen}
                                onClick={() => onToggleNotif(!notifOpen)}
                                className={`relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-white transition-all ${
                                    notifOpen
                                        ? 'border-ink/35 text-ink'
                                        : 'border-cream-border text-ink-muted hover:border-ink/30 hover:text-ink'
                                }`}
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
                        </div>

                        <div
                            className="relative"
                            onMouseEnter={openProfilHover}
                            onMouseLeave={scheduleCloseProfil}
                        >
                            <button
                                type="button"
                                aria-label="Profil pengguna"
                                aria-expanded={profilOpen}
                                onClick={() => setProfilOpen((prev) => !prev)}
                                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-white transition-all ${
                                    profilOpen
                                        ? 'border-ink/35 text-ink'
                                        : 'border-cream-border text-ink-muted hover:border-ink/30 hover:text-ink'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[19px]">
                                    person
                                </span>
                            </button>
                        </div>
                    </div>
                </header>

                <NotifikasiPopover
                    isOpen={notifOpen}
                    onClose={() => onToggleNotif(false)}
                    onMouseEnter={openNotifHover}
                    onMouseLeave={scheduleCloseNotif}
                    menunggu={notifikasiMenunggu}
                    arsip={notifikasiArsip}
                    onShowToast={setLocalToast}
                    onSelectDraf={onSelectDraf}
                />

                <ProfilPopover
                    isOpen={profilOpen}
                    onMouseEnter={openProfilHover}
                    onMouseLeave={scheduleCloseProfil}
                    onUnreleasedClick={(nama) => {
                        setProfilOpen(false);
                        setLocalToast(`Halaman ${nama} akan dibuka pada modul berikutnya.`);
                    }}
                />

                {children}
            </div>

            {activeToast && (
                <div
                    role="status"
                    className="fixed right-5 bottom-5 z-50 rounded-xl bg-obsidian px-4 py-2.5 text-[12.5px] font-medium text-white shadow-composer"
                >
                    {activeToast}
                </div>
            )}
        </div>
    );
}
