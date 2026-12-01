import logging
from collections.abc import AsyncIterator, Callable
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes.health import router as health_router
from backend.app.api.routes.metadata import router as metadata_router
from backend.app.api.routes.prediction import router as prediction_router
from backend.app.core.config import get_cors_allowed_origins
from backend.app.core.model_loader import ModelArtifactError, ModelBundle, load_model

logger = logging.getLogger(__name__)


def create_app(model_loader: Callable[[], ModelBundle] = load_model) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.model_bundle = None
        try:
            app.state.model_bundle = model_loader()
        except ModelArtifactError as exc:
            logger.error("Prediction model unavailable at startup: %s", exc)
        yield

    application = FastAPI(
        title="Framingham CHD Prediction Research API",
        description=(
            "Educational research software for demonstrating a saved, calibrated "
            "Framingham CHD prediction model. Not for clinical use."
        ),
        version="1.0.0",
        lifespan=lifespan,
    )

    allowed_origins = get_cors_allowed_origins()
    if allowed_origins:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=allowed_origins,
            allow_credentials=False,
            allow_methods=["GET", "POST"],
            allow_headers=["Content-Type"],
        )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        safe_errors = [
            {
                "loc": error["loc"],
                "msg": error["msg"],
                "type": error["type"],
            }
            for error in exc.errors()
        ]
        return JSONResponse(status_code=422, content={"detail": safe_errors})

    application.include_router(health_router)
    application.include_router(prediction_router)
    application.include_router(metadata_router)
    return application


app = create_app()
