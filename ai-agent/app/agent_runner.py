import logging
import re
from pathlib import Path
from typing import Any

from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, Field

from app.config import Settings
from app.genai_client import buat_klien_genai
from app.schemas import (
    AgentRunRequest,
    AgentRunResponse,
    KolomRingkasanItem,
    SubTugasItem,
    UsulanDrafItem,
)


class _GeminiUsulanDraf(BaseModel):
    kategori: str
    sumber_label: str
    judul: str
    ringkasan: str
    nama_alat: str


class _GeminiOutputSchema(BaseModel):
    ringkasan_rencana: str
    balasan_teks: str
    label_sumber: str | None = None
    ringkasan_kolom: list[KolomRingkasanItem] = Field(default_factory=list)
    saran_balasan: list[str] = Field(default_factory=list)
    usulan_draf: _GeminiUsulanDraf | None = None

PERAN_LABELS: dict[str, tuple[str, str]] = {
    "master": ("Agen Master", "Terhubung ke SOP & Lahan 1"),
    "cfo": ("Agen CFO", "Terhubung ke Panen & Kas"),
    "agronomi": ("Agen Agronomi", "Kalkulasi Dosis & SOP Kebun"),
    "gudang": ("Agen Gudang", "Pemantauan Stok Alat & Bahan"),
    "wa": ("Agen WhatsApp", "Ekstraktor Pesan & Nota Lapangan"),
}


def baca_berkas_media_aman(base_dir: str, relative_path: str) -> bytes | None:
    if not relative_path or not relative_path.strip():
        return None

    try:
        real_base = Path(base_dir).resolve()
        normalized = relative_path.strip().lstrip("/\\")
        candidate = (real_base / normalized).resolve()
        if not candidate.is_relative_to(real_base) or not candidate.is_file():
            return None
        return candidate.read_bytes()
    except OSError:
        return None


def _ekstrak_nominal_rupiah(teks: str) -> str | None:
    match = re.search(r"Rp\s?[\d.,]+(?:\s*(?:rb|ribu|jt|juta))?", teks, flags=re.IGNORECASE)
    return match.group(0).strip() if match else None


def _ekstrak_dosis(teks: str) -> str | None:
    pattern = r"\d+(?:[.,]\d+)?\s*(?:ml/L|g/L|gr/L|kg|liter|L|ml|gram|g)\b"
    match = re.search(pattern, teks, flags=re.IGNORECASE)
    return match.group(0).strip() if match else None


def _ekstrak_lokasi(teks: str) -> str:
    match = re.search(r"Lahan\s+\d+|Kebun\s+\w+|Bab\s+\d+", teks, flags=re.IGNORECASE)
    return match.group(0) if match else "Lahan 1 · Kebun Nusantara"


def _bangun_respons_deterministik(
    payload: AgentRunRequest,
    settings: Settings,
    jumlah_media_aman: int,
) -> AgentRunResponse:
    teks = payload.instruksi.strip()
    lower = teks.lower()
    butuh_persetujuan = payload.mode_persetujuan == "manual"
    nama_agen, label_sumber = PERAN_LABELS.get(
        payload.peran_agen,
        ("Agen Master", "Terhubung ke Kebun Nusantara"),
    )
    lokasi = _ekstrak_lokasi(teks)
    nominal = _ekstrak_nominal_rupiah(teks)
    dosis = _ekstrak_dosis(teks)

    # 1. Revisi SOP / Dosis / Semprot / Vaksinasi
    if any(k in lower for k in ("sop", "dosis", "takaran", "vaksin", "semprot", "kocor", "bab ")):
        dosis_label = dosis or "1,25 ml/L · Kocor"
        usulan = UsulanDrafItem(
            kategori="Revisi SOP Kebun",
            sumber_label=f"{nama_agen} · Draf SOP",
            judul=f"Pembaruan Takaran & Prosedur ({lokasi})",
            ringkasan=f"Usulan penyesuaian parameter lapangan: {teks[:160]}",
            nama_alat="ajukan_revisi_sop_kebun",
            argumen={"lokasi": lokasi, "dosis": dosis_label, "instruksi": teks},
        )
        return AgentRunResponse(
            status="stub_siap",
            model=settings.gemini_model,
            ringkasan_rencana=f"Menyusun draf revisi SOP & kalkulasi dosis dari {payload.sumber}.",
            balasan_teks=(
                f"Saya telah menyiapkan pembaruan spesifikasi untuk {lokasi} dengan acuan "
                f"takaran {dosis_label}. Silakan periksa ringkasan parameter di bawah sebelum "
                f"{'disetujui di Lonceng Notifikasi' if butuh_persetujuan else 'diterapkan'}."
            ),
            label_sumber=label_sumber,
            ringkasan_kolom=[
                KolomRingkasanItem(label="Fokus Tindakan", nilai="Penyesuaian SOP & Dosis"),
                KolomRingkasanItem(label="Dosis Acuan", nilai=dosis_label),
                KolomRingkasanItem(label="Target Lokasi", nilai=lokasi, aksen=True),
            ],
            saran_balasan=[
                "Hitung kebutuhan total liter",
                "Cek sisa stok bahan di gudang",
            ],
            usulan_draf=usulan,
            sub_tugas=[
                SubTugasItem(
                    urutan=1,
                    nama_alat="ajukan_revisi_sop_kebun",
                    argumen=usulan.argumen,
                    butuh_persetujuan=butuh_persetujuan,
                )
            ],
            data_terekstrak={
                "sumber": payload.sumber,
                "peran_agen": payload.peran_agen,
                "instruksi": teks,
                "jumlah_media": len(payload.media),
                "media_aman_terbaca": jumlah_media_aman,
                "lokasi": lokasi,
                "dosis": dosis_label,
                "konteks": payload.konteks,
            },
        )

    # 2. Keuangan / Upah / Lembur / Nota / Belanja / Harga Pasar
    if (
        payload.peran_agen == "cfo"
        or any(
            k in lower
            for k in ("upah", "lembur", "nota", "belanja", "beli", "pupuk", "harga", "laba", "kas")
        )
    ):
        is_query_harga = "harga" in lower and not any(
            k in lower for k in ("catat", "tambah", "beli", "upah", "lembur", "nota")
        )
        if is_query_harga:
            return AgentRunResponse(
                status="stub_siap",
                model=settings.gemini_model,
                ringkasan_rencana="Mengambil referensi harga komoditas & ringkasan margin kebun.",
                balasan_teks=(
                    "Referensi rata-rata harga cabai rawit merah tingkat pengepul regional hari "
                    "ini berada di kisaran Rp 37.500–Rp 40.000/kg, sedangkan cabai merah besar "
                    "Rp 28.500–Rp 31.000/kg. Dengan HPP Lahan 1 saat ini Rp 8.450/kg, estimasi "
                    "margin kotor berada di atas 72%."
                ),
                label_sumber="Info Pasar & Neraca Kas",
                ringkasan_kolom=[
                    KolomRingkasanItem(label="Cabai Rawit", nilai="Rp 37.500–40.000/kg"),
                    KolomRingkasanItem(label="HPP Lahan 1", nilai="Rp 8.450/kg"),
                    KolomRingkasanItem(label="Status Margin", nilai="Sehat (>70%)", aksen=True),
                ],
                saran_balasan=[
                    "Bandingkan laba Lahan 1 dan Lahan 2",
                    "Siapkan draf target jual panen besok",
                ],
                usulan_draf=None,
                sub_tugas=[
                    SubTugasItem(
                        urutan=1,
                        nama_alat="analisis_harga_dan_margin",
                        argumen={"instruksi": teks},
                        butuh_persetujuan=False,
                    )
                ],
                data_terekstrak={
                    "sumber": payload.sumber,
                    "peran_agen": payload.peran_agen,
                    "instruksi": teks,
                    "jumlah_media": len(payload.media),
                    "media_aman_terbaca": jumlah_media_aman,
                    "konteks": payload.konteks,
                },
            )

        kategori_draf = (
            "Usulan Draf Upah & Kas"
            if any(k in lower for k in ("upah", "lembur", "bonus"))
            else "Laporan Nota / Belanja"
        )
        nilai_nominal = nominal or "Menunggu verifikasi nominal"
        usulan = UsulanDrafItem(
            kategori=kategori_draf,
            sumber_label=f"{nama_agen} · Buku Kas",
            judul=f"{kategori_draf} ({nilai_nominal})",
            ringkasan=f"Pencatatan arus kas & stok kebun dari instruksi: {teks[:160]}",
            nama_alat="siapkan_draf_transaksi_kas",
            argumen={"nominal": nilai_nominal, "lokasi": lokasi, "instruksi": teks},
        )
        return AgentRunResponse(
            status="stub_siap",
            model=settings.gemini_model,
            ringkasan_rencana=f"Mengekstrak rincian transaksi kas dari {payload.sumber}.",
            balasan_teks=(
                f"Siap, draf transaksi kategori {kategori_draf} ({nilai_nominal}) untuk {lokasi} "
                f"sudah disusun dan dikirim ke Lonceng Notifikasi agar dapat Anda tinjau sebelum "
                f"masuk permanen ke Buku Kas."
            ),
            label_sumber=label_sumber,
            ringkasan_kolom=[
                KolomRingkasanItem(label="Kategori", nilai=kategori_draf),
                KolomRingkasanItem(label="Nominal Terekstrak", nilai=nilai_nominal),
                KolomRingkasanItem(
                    label="Status",
                    nilai="Menunggu Persetujuan" if butuh_persetujuan else "Siap Dicatat",
                    aksen=True,
                ),
            ],
            saran_balasan=[
                "Lihat ringkasan saldo Buku Kas",
                "Rincikan per komponen biaya",
            ],
            usulan_draf=usulan,
            sub_tugas=[
                SubTugasItem(
                    urutan=1,
                    nama_alat="siapkan_draf_transaksi_kas",
                    argumen=usulan.argumen,
                    butuh_persetujuan=butuh_persetujuan,
                )
            ],
            data_terekstrak={
                "sumber": payload.sumber,
                "peran_agen": payload.peran_agen,
                "instruksi": teks,
                "nominal": nilai_nominal,
                "jumlah_media": len(payload.media),
                "media_aman_terbaca": jumlah_media_aman,
                "konteks": payload.konteks,
            },
        )

    # 3. Jadwal / Bedengan / Umum
    buat_draf = any(k in lower for k in ("jadwal", "atur", "geser", "tunda", "catat", "buat"))
    usulan_umum = (
        UsulanDrafItem(
            kategori="Penyesuaian Jadwal & Lahan",
            sumber_label=f"{nama_agen} · Operasional",
            judul=f"Tindak Lanjut Operasional ({lokasi})",
            ringkasan=teks[:180],
            nama_alat="siapkan_draf_aksi_pending",
            argumen={"lokasi": lokasi, "instruksi": teks},
        )
        if buat_draf
        else None
    )

    return AgentRunResponse(
        status="stub_siap",
        model=settings.gemini_model,
        ringkasan_rencana=f"Draf rencana awal untuk instruksi dari {payload.sumber}.",
        balasan_teks=(
            f"{nama_agen} menerima laporan Anda terkait {lokasi}. "
            + (
                "Draf tindak lanjut telah disiapkan di Lonceng Notifikasi untuk ditinjau."
                if usulan_umum
                else "Berdasarkan pantauan operasional saat ini, sisa 4 bedengan barat Lahan 1 "
                "(±670 batang) siap dijadwalkan ulang pada pukul 05.15 WIB besok pagi dengan "
                "kebutuhan larutan ±12 L (0,75 tangki)."
            )
        ),
        label_sumber=label_sumber,
        ringkasan_kolom=[
            KolomRingkasanItem(label="Peran Agen", nilai=nama_agen),
            KolomRingkasanItem(label="Cakupan", nilai=lokasi),
            KolomRingkasanItem(
                label="Kendali",
                nilai="Approval Gate (Manual)" if butuh_persetujuan else "Otomatis",
                aksen=True,
            ),
        ],
        saran_balasan=[
            "Siapkan draf jadwal pukul 05.15 WIB",
            "Cek stok Dithane & perekat di gudang",
        ],
        usulan_draf=usulan_umum,
        sub_tugas=[
            SubTugasItem(
                urutan=1,
                nama_alat="siapkan_draf_aksi_pending",
                argumen={
                    "instruksi": teks,
                    "sumber": payload.sumber,
                    "jumlah_media": len(payload.media),
                },
                butuh_persetujuan=butuh_persetujuan,
            )
        ],
        data_terekstrak={
            "sumber": payload.sumber,
            "peran_agen": payload.peran_agen,
            "instruksi": teks,
            "jumlah_media": len(payload.media),
            "media_aman_terbaca": jumlah_media_aman,
            "konteks": payload.konteks,
        },
    )


def proses_instruksi_agen(payload: AgentRunRequest, settings: Settings) -> AgentRunResponse:
    parts_media: list[Any] = []
    jumlah_media_aman = 0

    for item in payload.media:
        if item.tipe in ("gambar", "audio") and item.path_berkas:
            raw_bytes = baca_berkas_media_aman(settings.media_storage_path, item.path_berkas)
            if raw_bytes:
                jumlah_media_aman += 1
                mime = item.mime_type or (
                    "image/jpeg" if item.tipe == "gambar" else "audio/ogg"
                )
                parts_media.append(types.Part.from_bytes(data=raw_bytes, mime_type=mime))

    client = buat_klien_genai(settings.gemini_api_key)
    if client is not None:
        nama_agen, label_sumber = PERAN_LABELS.get(
            payload.peran_agen,
            ("Agen Master", "Terhubung ke Kebun Nusantara"),
        )
        riwayat_teks = "\n".join(
            f"- {r.pengirim}: {r.isi_pesan}" for r in payload.riwayat[-6:]
        )
        prompt_sistem = (
            f"Anda adalah {nama_agen} ({label_sumber}) pada platform Agentic Agri-ERP 'Agen' "
            f"untuk Kebun Nusantara. Jawab dalam Bahasa Indonesia yang ringkas, akurat, dan "
            f"praktis bagi pemilik lahan atau pekerja kebun. Jika pengguna meminta perubahan "
            f"SOP/dosis, pencatatan nota/kas/upah, atau perubahan jadwal, isi `usulan_draf` "
            f"agar masuk ke Approval Gate (Lonceng Notifikasi)."
        )
        konten_user = (
            f"Mode persetujuan: {payload.mode_persetujuan}\n"
            f"Riwayat terbaru:\n{riwayat_teks or '(awal percakapan)'}\n\n"
            f"Instruksi pengguna:\n{payload.instruksi}"
        )

        try:
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=[konten_user, *parts_media],
                config=types.GenerateContentConfig(
                    system_instruction=prompt_sistem,
                    response_mime_type="application/json",
                    response_schema=_GeminiOutputSchema,
                    temperature=0.2,
                ),
            )
            if response.text:
                gemini_out = _GeminiOutputSchema.model_validate_json(response.text)
                usulan_draf = (
                    UsulanDrafItem(
                        kategori=gemini_out.usulan_draf.kategori,
                        sumber_label=gemini_out.usulan_draf.sumber_label,
                        judul=gemini_out.usulan_draf.judul,
                        ringkasan=gemini_out.usulan_draf.ringkasan,
                        nama_alat=gemini_out.usulan_draf.nama_alat,
                        argumen={"instruksi": payload.instruksi},
                    )
                    if gemini_out.usulan_draf
                    else None
                )
                return AgentRunResponse(
                    status="berhasil",
                    model=settings.gemini_model,
                    ringkasan_rencana=gemini_out.ringkasan_rencana,
                    balasan_teks=gemini_out.balasan_teks,
                    label_sumber=gemini_out.label_sumber or label_sumber,
                    ringkasan_kolom=gemini_out.ringkasan_kolom,
                    saran_balasan=gemini_out.saran_balasan,
                    usulan_draf=usulan_draf,
                    sub_tugas=[
                        SubTugasItem(
                            urutan=1,
                            nama_alat=usulan_draf.nama_alat
                            if usulan_draf
                            else "jawab_pertanyaan_agen",
                            argumen={"instruksi": payload.instruksi, "sumber": payload.sumber},
                            butuh_persetujuan=payload.mode_persetujuan == "manual"
                            and usulan_draf is not None,
                        )
                    ],
                    data_terekstrak={
                        "sumber": payload.sumber,
                        "peran_agen": payload.peran_agen,
                        "instruksi": payload.instruksi,
                        "jumlah_media": len(payload.media),
                        "media_aman_terbaca": jumlah_media_aman,
                        "konteks": payload.konteks,
                    },
                )
        except (genai_errors.APIError, ValueError, OSError, RuntimeError) as exc:
            logging.getLogger(__name__).warning("Gemini fallback ke perencana lokal: %s", exc)

    return _bangun_respons_deterministik(payload, settings, jumlah_media_aman)
