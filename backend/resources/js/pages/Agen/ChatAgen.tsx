import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import ObrolanBaruStage from '@/components/agen/ObrolanBaruStage';
import RiwayatObrolanPanel from '@/components/agen/RiwayatObrolanPanel';
import RuangObrolanAktif from '@/components/agen/RuangObrolanAktif';
import AgenAppLayout from '@/layouts/AgenAppLayout';
import type { DrafPersetujuanItem, FilterPeranAgen, SesiObrolanItem } from '@/types/agen';

interface ChatAgenProps {
    mode: 'aktif' | 'baru';
    filterPeran: FilterPeranAgen;
    filterPencarian: string;
    daftarSesi: SesiObrolanItem[];
    sesiAktif: SesiObrolanItem | null;
    notifikasiMenunggu: DrafPersetujuanItem[];
    notifikasiArsip: DrafPersetujuanItem[];
}

export default function ChatAgen({
    mode,
    filterPeran,
    filterPencarian,
    daftarSesi,
    sesiAktif,
    notifikasiMenunggu,
    notifikasiArsip,
}: ChatAgenProps) {
    const [searchQuery, setSearchQuery] = useState(filterPencarian);
    const [peranAktif, setPeranAktif] = useState<FilterPeranAgen>(filterPeran);
    const [notifOpen, setNotifOpen] = useState(false);

    const isSubAgen = mode === 'aktif' && sesiAktif !== null && sesiAktif.peran_agen !== 'master';

    return (
        <AgenAppLayout
            activeMenu="agen"
            breadcrumbCurrent="Chat Agen"
            breadcrumbSub={isSubAgen ? sesiAktif?.label_agen : null}
            statusPill={mode === 'baru' ? 'Obrolan Baru' : sesiAktif?.konteks_draf ? 'Revisi Draf Aktif' : null}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            notifikasiMenunggu={notifikasiMenunggu}
            notifikasiArsip={notifikasiArsip}
            notifOpen={notifOpen}
            onToggleNotif={(next) => setNotifOpen(next ?? !notifOpen)}
        >
            <Head title="Chat Agen — Kebun Nusantara" />

            <main className="flex min-h-0 flex-1 overflow-hidden">
                <RiwayatObrolanPanel
                    daftarSesi={daftarSesi}
                    sesiAktifId={mode === 'aktif' ? (sesiAktif?.id ?? null) : null}
                    filterPeran={peranAktif}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onFilterPeran={setPeranAktif}
                    onNewChat={() => router.get('/agen', { mode: 'baru' })}
                    onSelectSesi={(id) => router.get('/agen', { sesi: id })}
                />

                {mode === 'aktif' && sesiAktif ? (
                    <RuangObrolanAktif key={sesiAktif.id} sesi={sesiAktif} onOpenNotif={() => setNotifOpen(true)} />
                ) : (
                    <ObrolanBaruStage />
                )}
            </main>
        </AgenAppLayout>
    );
}
