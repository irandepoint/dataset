from typing import Any

import numpy as np
import pandas as pd

from backend.app.core.model_loader import ModelBundle
from backend.app.schemas.prediction import PredictionRequest
from backend.app.schemas.response import PredictionResponse

DISCLAIMER = (
    "Educational research demonstration only. This output is not a diagnosis "
    "or a clinically validated personal risk estimate and must not be used "
    "for medical decisions."
)


class PredictionError(Exception):
    """Raised when the model cannot produce a valid probability response."""


class PredictionService:
    def predict(
        self,
        bundle: ModelBundle,
        request: PredictionRequest,
    ) -> PredictionResponse:
        values = request.model_dump()
        frame = pd.DataFrame(
            [
                {
                    name: values[name] if values[name] is not None else np.nan
                    for name in bundle.feature_names
                }
            ],
            columns=bundle.feature_names,
        )

        try:
            probabilities = np.asarray(bundle.estimator.predict_proba(frame), dtype=float)
        except Exception as exc:
            raise PredictionError("The saved model failed during probability prediction.") from exc

        if (
            probabilities.shape != (1, 2)
            or not np.isfinite(probabilities).all()
            or np.any(probabilities < 0)
            or np.any(probabilities > 1)
            or not np.isclose(
                probabilities.sum(axis=1)[0], 1.0, rtol=1e-9, atol=1e-12
            )
        ):
            raise PredictionError("The saved model returned invalid class probabilities.")

        try:
            classes = list(bundle.estimator.classes_)
            positive_index = classes.index(1)
            negative_index = classes.index(0)
            probability_class_1 = float(probabilities[0, positive_index])
            probability_class_0 = float(probabilities[0, negative_index])
        except (AttributeError, IndexError, ValueError) as exc:
            raise PredictionError("The saved model returned invalid class probabilities.") from exc

        return PredictionResponse(
            probability_class_1=probability_class_1,
            probability_class_0=probability_class_0,
            classification=int(probability_class_1 >= bundle.threshold),
            threshold_used=bundle.threshold,
            model_id=bundle.model_id,
            disclaimer=DISCLAIMER,
        )
