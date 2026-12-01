from typing import Literal

from fastapi import APIRouter, Request
from pydantic import BaseModel

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    model_loaded: bool


@router.get("/health", response_model=HealthResponse)
def health(request: Request) -> HealthResponse:
    model_loaded = getattr(request.app.state, "model_bundle", None) is not None
    return HealthResponse(
        status="ok" if model_loaded else "degraded",
        model_loaded=model_loaded,
    )
