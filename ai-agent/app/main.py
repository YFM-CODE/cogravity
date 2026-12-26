from typing import Annotated

from fastapi import Depends, FastAPI

from app.config import Settings, get_settings
from app.genai_client import cek_sdk_tersedia
from app.schemas import AgentRunRequest, AgentRunResponse, SubTugasItem
from app.security import verifikasi_token_internal

app = FastAPI(
    title="Cogravity AI Agent",
    version="0.1.0",
    description="Layanan internal FastAPI untuk task decomposition, tool calling, dan ekstraksi multimodal.",
)


@app.get("/health")
def health(settings: Annotated[Settings, Depends(get_settings)]) -> dict[str, object]:
    return {
        "status": "sehat",
        "layanan": "cogravity-ai-agent",
        "lingkungan": settings.app_env,
        "sdk_genai_tersedia": cek_sdk_tersedia(),
        "model_default": settings.gemini_model,
    }


@app.post(
    "/agent/run",
    response_model=AgentRunResponse,
    dependencies=[Depends(verifikasi_token_internal)],
)
def run_agent(
    payload: AgentRunRequest,
    settings: Annotated[Settings, Depends(get_settings)],
) -> AgentRunResponse:
    return AgentRunResponse(
        status="stub_siap",
        model=settings.gemini_model,
        ringkasan_rencana=f"Draf rencana awal untuk instruksi dari {payload.sumber}.",
        sub_tugas=[
            SubTugasItem(
                urutan=1,
                nama_alat="siapkan_draf_aksi_pending",
                argumen={
                    "instruksi": payload.instruksi,
                    "sumber": payload.sumber,
                    "jumlah_media": len(payload.media),
                },
                butuh_persetujuan=True,
            )
        ],
        data_terekstrak={
            "sumber": payload.sumber,
            "instruksi": payload.instruksi,
            "jumlah_media": len(payload.media),
            "konteks": payload.konteks,
        },
    )
