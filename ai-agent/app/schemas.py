from typing import Any, Literal

from pydantic import BaseModel, Field


class InputMediaItem(BaseModel):
    tipe: Literal["teks", "audio", "gambar"]
    konten_teks: str | None = None
    path_berkas: str | None = None
    mime_type: str | None = None


class AgentRunRequest(BaseModel):
    instruksi: str = Field(min_length=1, max_length=4000)
    sumber: Literal["web", "whatsapp"] = "web"
    media: list[InputMediaItem] = Field(default_factory=list)
    konteks: dict[str, Any] = Field(default_factory=dict)


class SubTugasItem(BaseModel):
    urutan: int = Field(ge=1)
    nama_alat: str
    argumen: dict[str, Any] = Field(default_factory=dict)
    butuh_persetujuan: bool = True


class AgentRunResponse(BaseModel):
    status: Literal["stub_siap", "berhasil"]
    model: str
    ringkasan_rencana: str
    sub_tugas: list[SubTugasItem]
    data_terekstrak: dict[str, Any]
