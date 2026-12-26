import hmac
from typing import Annotated

from fastapi import Header, HTTPException, status

from app.config import get_settings


def verifikasi_token_internal(
    x_internal_token: Annotated[str | None, Header()] = None,
) -> str:
    expected = get_settings().internal_api_token
    if not x_internal_token or not hmac.compare_digest(x_internal_token, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token internal tidak valid.",
        )

    return x_internal_token
