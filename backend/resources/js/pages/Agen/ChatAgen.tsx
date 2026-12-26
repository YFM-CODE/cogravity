import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import DrafApprovalDrawer from '@/components/agen/DrafApprovalDrawer';
import ObrolanBaruStage from '@/components/agen/ObrolanBaruStage';
import RiwayatObrolanPanel from '@/components/agen/RiwayatObrolanPanel';
import RuangObrolanAktif from '@/components/agen/RuangObrolanAktif';
import AgenAppLayout from '@/layouts/AgenAppLayout';
import type { DrafPersetujuanItem, SesiObrolanItem } from '@/types/agen';

interface ChatAgenProps {
    mode: 'aktif' | 'baru';
    filterPencarian: string;
    daftarSesi: SesiObrolanItem[];
    sesiAktif: SesiObrolanItem | null;
    notifikasiMenunggu: DrafPersetujuanItem[];
    notifikasiArsip: DrafPersetujuanItem[];
}

export default function ChatAgen({
    mode,
    filterPencarian,
    daftarSesi,
    sesiAktif,
    notifikasiMenunggu,
    notifikasiArsip,
}: ChatAgenProps) {
    const [searchQuery, setSearchQuery] = useState(filterPencarian);
    const [notifOpen, setNotifOpen] = useState(false);
    const [drafTerpilihId, setDrafTerpilihId] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const semuaDraf = [...notifikasiMenunggu, ...notifikasiArsip];
    const drafTerpilih = drafTerpilihId
        ? (semuaDraf.find((d) => d.id === drafTerpilihId) ?? null)
        : null;

    return (
        <AgenAppLayout
            activeMenu="agen"
            breadcrumbCurrent="Chat Agen"
            statusPill={
                mode === 'baru'
                    ? 'Obrolan Baru'
                    : sesiAktif?.konteks_draf
                      ? 'Revisi Draf Aktif'
                      : null
            }
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            notifikasiMenunggu={notifikasiMenunggu}
            notifikasiArsip={notifikasiArsip}
            notifOpen={notifOpen}
            onToggleNotif={(next) => setNotifOpen(next ?? !notifOpen)}
            onSelectDraf={(draf) => setDrafTerpilihId(draf.id)}
            toastMessage={toastMessage}
            onClearToast={() => setToastMessage(null)}
        >
            <Head title="Agen — Kebun Nusantara" />

            <main className="flex min-h-0 flex-1 overflow-hidden">
                <RiwayatObrolanPanel
                    daftarSesi={daftarSesi}
                    sesiAktifId={mode === 'aktif' ? (sesiAktif?.id ?? null) : null}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onNewChat={() => router.get('/agen', { mode: 'baru' })}
                    onSelectSesi={(id) => router.get('/agen', { sesi: id })}
                />

                {mode === 'aktif' && sesiAktif ? (
                    <RuangObrolanAktif
                        key={sesiAktif.id}
                        sesi={sesiAktif}
                        semuaDraf={semuaDraf}
                        onOpenDraf={(draf) => setDrafTerpilihId(draf.id)}
                        onOpenNotif={() => setNotifOpen(true)}
                    />
                ) : (
                    <ObrolanBaruStage />
                )}
            </main>

            <DrafApprovalDrawer
                draf={drafTerpilih}
                onClose={() => setDrafTerpilihId(null)}
                onShowToast={setToastMessage}
            />
        </AgenAppLayout>
    );
}
