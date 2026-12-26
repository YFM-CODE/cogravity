from typing import Any, Literal

from pydantic import BaseModel, Field

PeranAgenType = Literal["master", "cfo", "agronomi", "gudang", "wa"]
ModePersetujuanType = Literal["manual", "otomatis"]


class InputMediaItem(BaseModel):
    tipe: Literal["teks", "audio", "gambar"]
    konten_teks: str | None = None
    path_berkas: str | None = None
    mime_type: str | None = None


class RiwayatPesanItem(BaseModel):
    pengirim: Literal["pengguna", "agen"]
    isi_pesan: str


class AgentRunRequest(BaseModel):
    instruksi: str = Field(min_length=1, max_length=4000)
    sumber: Literal["web", "whatsapp"] = "web"
    peran_agen: PeranAgenType = "master"
    mode_persetujuan: ModePersetujuanType = "manual"
    riwayat: list[RiwayatPesanItem] = Field(default_factory=list)
    media: list[InputMediaItem] = Field(default_factory=list)
    konteks: dict[str, Any] = Field(default_factory=dict)


class SubTugasItem(BaseModel):
    urutan: int = Field(ge=1)
    nama_alat: str
    argumen: dict[str, Any] = Field(default_factory=dict)
    butuh_persetujuan: bool = True


class KolomRingkasanItem(BaseModel):
    label: str
    nilai: str
    aksen: bool = False


class UsulanDrafItem(BaseModel):
    kategori: str
    sumber_label: str
    judul: str
    ringkasan: str
    nama_alat: str
    argumen: dict[str, Any] = Field(default_factory=dict)


class AgentRunResponse(BaseModel):
    status: Literal["stub_siap", "berhasil"]
    model: str
    ringkasan_rencana: str
    balasan_teks: str
    label_sumber: str | None = None
    ringkasan_kolom: list[KolomRingkasanItem] = Field(default_factory=list)
    saran_balasan: list[str] = Field(default_factory=list)
    usulan_draf: UsulanDrafItem | None = None
    sub_tugas: list[SubTugasItem]
    data_terekstrak: dict[str, Any]
