from fastapi import APIRouter, Depends

from backend.app.api.dependencies import get_model_bundle
from backend.app.core.model_loader import ModelBundle
from backend.app.schemas.response import ModelInfoResponse, PredictionSchemaResponse
from backend.app.core.config import BINARY_FEATURES, CONTINUOUS_FEATURES

router = APIRouter(prefix="/api/v1", tags=["model"])


@router.get("/model/info", response_model=ModelInfoResponse)
def model_info(
    bundle: ModelBundle = Depends(get_model_bundle),
) -> ModelInfoResponse:
    return ModelInfoResponse(
        model_id=bundle.model_id,
        model_type=bundle.model_type,
        calibration_method=bundle.calibration_method,
        threshold=bundle.threshold,
        feature_count=len(bundle.feature_names),
        feature_names=list(bundle.feature_names),
        research_metrics=dict(bundle.research_metrics),
    )


@router.get("/predict/schema", response_model=PredictionSchemaResponse)
def prediction_schema(
    bundle: ModelBundle = Depends(get_model_bundle),
) -> PredictionSchemaResponse:
    return PredictionSchemaResponse(
        feature_order=list(bundle.feature_names),
        binary_features=list(BINARY_FEATURES),
        continuous_features=list(CONTINUOUS_FEATURES),
        education_categories=list(bundle.education_categories),
        required_fields=True,
        nullable_fields=True,
        missing_value_behavior=(
            "Send null for a missing value. The fitted model imputes missing "
            "continuous values with training medians and binary/education "
            "values with training most-frequent values. Every field must still "
            "be present in the request."
        ),
    )
