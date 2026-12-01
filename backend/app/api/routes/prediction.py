import logging

from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.api.dependencies import get_model_bundle
from backend.app.core.model_loader import ModelBundle
from backend.app.schemas.prediction import PredictionRequest
from backend.app.schemas.response import PredictionResponse
from backend.app.services.prediction_service import PredictionError, PredictionService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["prediction"])
prediction_service = PredictionService()


@router.post("/predict", response_model=PredictionResponse)
def predict(
    request: PredictionRequest,
    bundle: ModelBundle = Depends(get_model_bundle),
) -> PredictionResponse:
    try:
        return prediction_service.predict(bundle, request)
    except PredictionError as exc:
        logger.exception("Model inference failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Prediction could not be completed.",
        ) from exc
