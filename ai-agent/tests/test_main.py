import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def _mock_offline_settings() -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(
        _env_file=None,
        app_env="testing",
        internal_api_token="cogravity-dev-internal-token",
        gemini_api_key="",
        gemini_model="gemini-3.5-flash-lite",
    )
    yield
    app.dependency_overrides.clear()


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
    assert body["status"] in ("stub_siap", "berhasil")
    assert body["model"] == get_settings().gemini_model
    assert isinstance(body["ringkasan_rencana"], str) and len(body["ringkasan_rencana"]) > 0
    assert len(body["sub_tugas"]) >= 1
    assert body["sub_tugas"][0]["butuh_persetujuan"] is True
    assert body["data_terekstrak"]["sumber"] == "whatsapp"
    assert body["data_terekstrak"]["jumlah_media"] == 1


def test_agent_run_supports_peran_agen_and_generates_hitl_draft_for_actionable_instruction() -> None:
    token = get_settings().internal_api_token
    payload = {
        "instruksi": (
            "Ganti cairan vaksinasi Bab 3 jadi Bakterisida Hayati B dosis 1,25 ml/L "
            "kocor untuk Lahan 1"
        ),
        "sumber": "web",
        "peran_agen": "master",
        "mode_persetujuan": "manual",
    }

    response = client.post(
        "/agent/run",
        json=payload,
        headers={"X-Internal-Token": token},
    )

    assert response.status_code == 200
    body = response.json()
    assert isinstance(body["balasan_teks"], str) and len(body["balasan_teks"]) > 15
    assert len(body["ringkasan_kolom"]) >= 2
    assert body["usulan_draf"] is not None
    assert body["usulan_draf"]["kategori"] == "Revisi SOP Kebun"
    assert len(body["usulan_draf"]["judul"]) > 0
    assert len(body["saran_balasan"]) >= 1


def test_agent_run_cfo_role_returns_financial_context_and_ignores_unsafe_media_path() -> None:
    token = get_settings().internal_api_token
    payload = {
        "instruksi": "Tambahkan bonus lembur Pak A Rp 50.000 dari upah pokok Rp 100.000",
        "sumber": "web",
        "peran_agen": "cfo",
        "mode_persetujuan": "manual",
        "media": [{"tipe": "gambar", "path_berkas": "../../.env", "mime_type": "image/jpeg"}],
    }

    response = client.post(
        "/agent/run",
        json=payload,
        headers={"X-Internal-Token": token},
    )

    assert response.status_code == 200
    body = response.json()
    assert isinstance(body["balasan_teks"], str) and len(body["balasan_teks"]) > 15
    assert body["label_sumber"] is not None
    assert body["usulan_draf"] is not None
    assert body["data_terekstrak"]["media_aman_terbaca"] == 0


def test_agent_run_greeting_replies_naturally_without_static_field_data() -> None:
    token = get_settings().internal_api_token
    response = client.post(
        "/agent/run",
        json={"instruksi": "hai", "sumber": "web", "peran_agen": "master"},
        headers={"X-Internal-Token": token},
    )

    assert response.status_code == 200
    body = response.json()
    assert "4 bedengan" not in body["balasan_teks"].lower()
    assert "agen master" not in body["balasan_teks"].lower()
    assert body["ringkasan_kolom"] == []
    assert body["usulan_draf"] is None
