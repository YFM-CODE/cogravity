# Cogravity AI Agent (FastAPI + Pydantic v2 + `google-genai`)

Layanan internal agen AI yang hanya diakses oleh backend Laravel melalui header `X-Internal-Token`.

## Menjalankan Secara Lokal

```powershell
. ..\scripts\dev-env.ps1
uv run uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

## Pengujian & Linting

```powershell
. ..\scripts\dev-env.ps1
uv run pytest -v
uv run ruff check .
```
