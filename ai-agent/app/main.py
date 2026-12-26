from typing import Annotated

from fastapi import Depends, FastAPI

from app.agent_runner import proses_instruksi_agen
from app.config import Settings, get_settings
from app.genai_client import cek_sdk_tersedia
from app.schemas import AgentRunRequest, AgentRunResponse
from app.security import verifikasi_token_internal

app = FastAPI(
    title="Cogravity AI Agent",
    version="0.2.0",
    description=(
        "Layanan internal FastAPI untuk task decomposition, tool calling, "
        "percakapan multi-peran agen, dan ekstraksi multimodal."
    ),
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
    return proses_instruksi_agen(payload, settings)
