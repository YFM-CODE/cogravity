from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_sehat_and_genai_sdk_status() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "sehat"
    assert body["layanan"] == "cogravity-ai-agent"
    assert body["sdk_genai_tersedia"] is True
    assert isinstance(body["model_default"], str) and len(body["model_default"]) > 0


def test_agent_run_rejects_missing_or_wrong_internal_token() -> None:
    payload = {"instruksi": "Cek stok pupuk", "sumber": "web"}

    missing = client.post("/agent/run", json=payload)
    assert missing.status_code == 401

    wrong = client.post(
        "/agent/run",
        json=payload,
        headers={"X-Internal-Token": "token-salah"},
    )
    assert wrong.status_code == 401


def test_agent_run_validates_payload_schema() -> None:
    token = get_settings().internal_api_token
    response = client.post(
        "/agent/run",
        json={},
        headers={"X-Internal-Token": token},
    )

    assert response.status_code == 422


def test_agent_run_returns_structured_stub_plan() -> None:
    token = get_settings().internal_api_token
    payload = {
        "instruksi": "Catat pembelian pupuk NPK 50kg",
        "sumber": "whatsapp",
        "media": [{"tipe": "teks", "konten_teks": "Beli NPK 50kg"}],
    }

    response = client.post(
        "/agent/run",
        json=payload,
        headers={"X-Internal-Token": token},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "stub_siap"
    assert body["model"] == get_settings().gemini_model
    assert isinstance(body["ringkasan_rencana"], str) and len(body["ringkasan_rencana"]) > 0
    assert len(body["sub_tugas"]) >= 1
    assert body["sub_tugas"][0]["butuh_persetujuan"] is True
    assert body["data_terekstrak"]["sumber"] == "whatsapp"
    assert body["data_terekstrak"]["jumlah_media"] == 1
