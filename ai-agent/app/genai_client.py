from google import genai


def cek_sdk_tersedia() -> bool:
    return hasattr(genai, "Client")


def buat_klien_genai(api_key: str | None) -> genai.Client | None:
    if not api_key or not api_key.strip():
        return None

    return genai.Client(api_key=api_key.strip())
