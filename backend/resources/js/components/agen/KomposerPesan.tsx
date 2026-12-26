import { useForm } from '@inertiajs/react';
import { type FormEvent, type KeyboardEvent, useRef } from 'react';

import type { ModePersetujuan, PeranAgen } from '@/types/agen';

export interface KomposerData {
    id_sesi_obrolan_agen: string;
    peran_agen: PeranAgen;
    mode_persetujuan: ModePersetujuan;
    isi_pesan: string;
    lampiran: File | null;
}

interface KomposerPesanProps {
    form: ReturnType<typeof useForm<KomposerData>>;
    placeholder: string;
    rows?: number;
    onToggleMode: () => void;
}

export default function KomposerPesan({
    form,
    placeholder,
    rows = 2,
    onToggleMode,
}: KomposerPesanProps) {
    const fileRef = useRef<HTMLInputElement | null>(null);
    const { data, setData, processing, errors } = form;

    const submit = (event?: FormEvent) => {
        event?.preventDefault();
        if (!data.isi_pesan.trim() || processing) {
            return;
        }

        form.post('/agen/pesan', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('isi_pesan', 'lampiran');
                if (fileRef.current) {
                    fileRef.current.value = '';
                }
            },
        });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            submit();
        }
    };

    return (
        <form
            onSubmit={submit}
            className="flex flex-col gap-3 rounded-2xl border border-cream-border bg-white p-4 shadow-composer transition-colors focus-within:border-obsidian/40"
        >
            {data.lampiran && (
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream-border bg-cream px-3 py-1 text-[12px] font-medium text-ink">
                        <span className="material-symbols-outlined text-[15px] text-emerald-agen">
                            image
                        </span>
                        <span className="max-w-[220px] truncate">{data.lampiran.name}</span>
                        <button
                            type="button"
                            aria-label="Hapus lampiran"
                            onClick={() => {
                                setData('lampiran', null);
                                if (fileRef.current) {
                                    fileRef.current.value = '';
                                }
                            }}
                            className="ml-0.5 cursor-pointer rounded-full text-ink-muted hover:text-ink"
                        >
                            ×
                        </button>
                    </span>
                </div>
            )}

            <textarea
                rows={rows}
                value={data.isi_pesan}
                onChange={(e) => setData('isi_pesan', e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full resize-none border-0 bg-transparent p-0 text-[14px] leading-relaxed text-ink placeholder:text-ink-muted/70 focus:ring-0 focus:outline-none"
            />

            {(errors.isi_pesan || errors.lampiran) && (
                <p className="m-0 text-[12px] text-red-600">
                    {errors.isi_pesan ?? errors.lampiran}
                </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-border/70 pt-2">
                <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-border bg-cream/60 px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-cream-dim">
                        <span className="material-symbols-outlined text-[16px] text-ink-muted">
                            attach_file
                        </span>
                        <span>Tambah file</span>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*,application/pdf"
                            className="sr-only"
                            onChange={(e) => setData('lampiran', e.target.files?.[0] ?? null)}
                        />
                    </label>
                    <button
                        type="button"
                        aria-pressed={data.mode_persetujuan === 'manual'}
                        onClick={onToggleMode}
                        title="Manual: draf masuk Approval Gate. Otomatis: langsung diterapkan."
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-border bg-cream/60 px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-cream-dim"
                    >
                        <span className="material-symbols-outlined text-[16px] text-emerald-agen">
                            {data.mode_persetujuan === 'manual' ? 'shield' : 'bolt'}
                        </span>
                        <span>{data.mode_persetujuan === 'manual' ? 'Manual' : 'Otomatis'}</span>
                    </button>
                </div>

                <button
                    type="submit"
                    aria-label="Kirim pesan"
                    disabled={processing || !data.isi_pesan.trim()}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-obsidian text-white transition-colors hover:bg-obsidian-card disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <span
                        className={`material-symbols-outlined text-[19px] ${processing ? 'animate-spin' : ''}`}
                    >
                        {processing ? 'progress_activity' : 'arrow_upward'}
                    </span>
                </button>
            </div>
        </form>
    );
}
