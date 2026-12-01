from dataclasses import replace
from typing import Any

import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from backend.app.core.model_loader import ModelBundle
from backend.app.main import create_app


def test_valid_synthetic_prediction_has_valid_probabilities(
    client: TestClient,
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 200
    result = response.json()
    assert 0 <= result["probability_class_0"] <= 1
    assert 0 <= result["probability_class_1"] <= 1
    assert result["probability_class_0"] + result["probability_class_1"] == pytest.approx(1)
    class_probabilities = model_bundle.estimator.predict_proba(
        pd.DataFrame([synthetic_payload], columns=model_bundle.feature_names)
    )[0]
    classes = list(model_bundle.estimator.classes_)
    assert result["probability_class_0"] == pytest.approx(
        class_probabilities[classes.index(0)]
    )
    assert result["probability_class_1"] == pytest.approx(
        class_probabilities[classes.index(1)]
    )
    assert result["threshold_used"] == 0.15
    assert result["model_id"] == "final_calibrated_model"
    assert "not a diagnosis" in result["disclaimer"]
    assert "clinically validated personal risk estimate" in result["disclaimer"]


def test_null_values_are_imputed_by_fitted_pipeline(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
) -> None:
    synthetic_payload["age"] = None  # type: ignore[assignment]
    synthetic_payload["education"] = None  # type: ignore[assignment]

    response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 200


def test_all_null_values_are_imputed_by_fitted_pipeline(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
) -> None:
    payload: dict[str, int | float | None] = {
        feature: None for feature in synthetic_payload
    }

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 200


def test_sparse_null_values_are_imputed_by_fitted_pipeline(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
) -> None:
    payload: dict[str, int | float | None] = {
        feature: None for feature in synthetic_payload
    }
    payload["age"] = 50

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 200


class FixedProbabilityEstimator:
    def __init__(
        self,
        probabilities: tuple[float, float],
        classes: tuple[int, int] = (0, 1),
    ) -> None:
        self.probabilities = probabilities
        self.classes_ = np.array(classes)

    def predict_proba(self, _frame: Any) -> np.ndarray:
        return np.array([self.probabilities])


@pytest.mark.parametrize(
    ("probability_class_1", "expected_classification"),
    [(0.149, 0), (0.15, 1), (0.151, 1)],
)
def test_classification_uses_inclusive_metadata_threshold(
    probability_class_1: float,
    expected_classification: int,
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    test_bundle = replace(
        model_bundle,
        estimator=FixedProbabilityEstimator(
            (1 - probability_class_1, probability_class_1)
        ),
    )
    application = create_app(model_loader=lambda: test_bundle)
    with TestClient(application) as client:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 200
    assert response.json()["classification"] == expected_classification


def test_probability_mapping_uses_estimator_classes_order(
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    test_bundle = replace(
        model_bundle,
        estimator=FixedProbabilityEstimator((0.16, 0.84), classes=(1, 0)),
    )
    application = create_app(model_loader=lambda: test_bundle)
    with TestClient(application) as client:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 200
    result = response.json()
    assert result["probability_class_1"] == pytest.approx(0.16)
    assert result["probability_class_0"] == pytest.approx(0.84)
    assert result["probability_class_0"] + result["probability_class_1"] == pytest.approx(1)
    assert result["classification"] == 1


def test_mocked_estimator_exact_point_two_percent_pair_maps_below_threshold(
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    test_bundle = replace(
        model_bundle,
        estimator=FixedProbabilityEstimator((0.998, 0.002)),
    )
    application = create_app(model_loader=lambda: test_bundle)
    with TestClient(application) as client:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 200
    result = response.json()
    assert result["probability_class_1"] == pytest.approx(0.002)
    assert result["probability_class_0"] == pytest.approx(0.998)
    assert result["probability_class_0"] + result["probability_class_1"] == pytest.approx(1)
    assert result["threshold_used"] == 0.15
    assert result["classification"] == 0


def test_rejects_the_reported_110_percent_probability_pair(
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    test_bundle = replace(
        model_bundle,
        estimator=FixedProbabilityEstimator((0.102, 0.998)),
    )
    application = create_app(model_loader=lambda: test_bundle)
    with TestClient(application) as client:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 500
    assert response.json() == {"detail": "Prediction could not be completed."}


def test_prediction_failure_returns_safe_server_error(
    model_bundle: ModelBundle,
    synthetic_payload: dict[str, int | float],
) -> None:
    class BrokenEstimator:
        classes_ = np.array([0, 1])

        def predict_proba(self, _frame: Any) -> np.ndarray:
            raise RuntimeError("internal implementation detail")

    test_bundle = replace(model_bundle, estimator=BrokenEstimator())
    application = create_app(model_loader=lambda: test_bundle)
    with TestClient(application) as client:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 500
    assert response.json() == {"detail": "Prediction could not be completed."}
    assert "internal implementation detail" not in response.text
