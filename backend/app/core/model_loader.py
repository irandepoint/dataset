import json
import logging
import math
from dataclasses import dataclass
from numbers import Real
from pathlib import Path
from typing import Any, Mapping

import joblib

from backend.app.core.config import (
    EDUCATION_CATEGORIES,
    FEATURE_NAMES,
    METADATA_PATH,
    MODEL_PATH,
)

logger = logging.getLogger(__name__)


class ModelArtifactError(Exception):
    """Raised when the required saved model cannot be used safely."""


@dataclass(frozen=True)
class ModelBundle:
    estimator: Any
    model_type: str
    calibration_method: str
    threshold: float
    feature_names: tuple[str, ...]
    education_categories: tuple[int, ...]
    research_metrics: Mapping[str, float]
    model_id: str = "final_calibrated_model"


def _read_metadata(metadata_path: Path) -> dict[str, Any]:
    if not metadata_path.is_file():
        raise ModelArtifactError("Required model metadata is missing.")
    try:
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ModelArtifactError("Model metadata could not be read.") from exc
    if not isinstance(metadata, dict):
        raise ModelArtifactError("Model metadata has an invalid format.")
    return metadata


def _education_categories(estimator: Any) -> tuple[int, ...]:
    try:
        members = estimator.calibrated_classifiers_
        if not members:
            raise ValueError("No fitted calibration members.")
        observed: list[tuple[int, ...]] = []
        for member in members:
            fitted_pipeline = member.estimator
            preprocessor = fitted_pipeline.named_steps["preprocessor"]
            education_transformer = next(
                transformer
                for name, transformer, _columns in preprocessor.transformers_
                if name == "education"
            )
            encoder = education_transformer.named_steps["onehot"]
            raw_categories = encoder.categories_[0]
            if any(
                not isinstance(value, Real)
                or isinstance(value, bool)
                or not math.isfinite(value)
                or int(value) != value
                for value in raw_categories
            ):
                raise ValueError("Education categories are not finite numeric codes.")
            categories = tuple(int(value) for value in raw_categories)
            observed.append(categories)
    except (
        AttributeError,
        KeyError,
        IndexError,
        OverflowError,
        StopIteration,
        TypeError,
        ValueError,
    ) as exc:
        raise ModelArtifactError(
            "The saved model's fitted education preprocessing is incompatible."
        ) from exc

    if any(categories != EDUCATION_CATEGORIES for categories in observed):
        raise ModelArtifactError(
            "The saved model's education categories do not match the API schema."
        )
    if any(categories != observed[0] for categories in observed[1:]):
        raise ModelArtifactError(
            "The saved model's calibration members have inconsistent education categories."
        )
    return observed[0]


def load_model(
    model_path: Path = MODEL_PATH,
    metadata_path: Path = METADATA_PATH,
) -> ModelBundle:
    """Load and validate the existing model without fitting or modifying it."""
    metadata = _read_metadata(metadata_path)
    if not model_path.is_file():
        raise ModelArtifactError("Required prediction model artifact is missing.")

    try:
        estimator = joblib.load(model_path)
    except Exception as exc:
        logger.exception("Saved model artifact could not be deserialized")
        raise ModelArtifactError("Saved prediction model could not be loaded.") from exc

    metadata_features = metadata.get("feature_columns")
    model_features = getattr(estimator, "feature_names_in_", None)
    if (
        not isinstance(metadata_features, list)
        or not all(isinstance(feature, str) for feature in metadata_features)
        or metadata_features != list(FEATURE_NAMES)
        or model_features is None
        or list(model_features) != metadata_features
    ):
        raise ModelArtifactError(
            "Saved model feature names do not match the reproducibility metadata."
        )

    if not callable(getattr(estimator, "predict_proba", None)):
        raise ModelArtifactError("Saved model does not provide probability predictions.")

    model_type = type(estimator).__name__
    expected_type = metadata.get("model_type")
    if model_type != expected_type:
        raise ModelArtifactError("Saved model type does not match the metadata.")

    calibration_method = getattr(estimator, "method", None)
    if calibration_method != metadata.get("calibration_method"):
        raise ModelArtifactError("Saved model calibration does not match the metadata.")

    try:
        classes = tuple(estimator.classes_)
    except (AttributeError, TypeError) as exc:
        raise ModelArtifactError(
            "Saved model does not expose the expected binary classes."
        ) from exc
    if len(classes) != 2 or set(classes) != {0, 1}:
        raise ModelArtifactError("Saved model does not expose the expected binary classes.")

    threshold = metadata.get("decision_threshold")
    if (
        isinstance(threshold, bool)
        or not isinstance(threshold, (int, float))
        or not math.isfinite(threshold)
        or not 0 <= threshold <= 1
    ):
        raise ModelArtifactError("Model metadata contains an invalid decision threshold.")

    raw_metrics = metadata.get("test_metrics")
    if not isinstance(raw_metrics, dict) or not all(
        isinstance(value, (int, float)) and math.isfinite(value)
        for value in raw_metrics.values()
    ):
        raise ModelArtifactError("Model metadata contains invalid research metrics.")

    categories = _education_categories(estimator)
    return ModelBundle(
        estimator=estimator,
        model_type=model_type,
        calibration_method=calibration_method,
        threshold=float(threshold),
        feature_names=tuple(metadata_features),
        education_categories=categories,
        research_metrics=dict(raw_metrics),
    )
