import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.app.core.model_loader import ModelArtifactError, ModelBundle, load_model


def test_model_info_exposes_safe_metadata(client: TestClient) -> None:
    response = client.get("/api/v1/model/info")

    assert response.status_code == 200
    info = response.json()
    assert info["model_type"] == "CalibratedClassifierCV"
    assert info["calibration_method"] == "sigmoid"
    assert info["threshold"] == 0.15
    assert info["feature_count"] == 15
    assert len(info["feature_names"]) == 15
    assert "research_metrics" in info
    assert "path" not in response.text.lower()
    assert "07_reproducibility" not in response.text


def test_schema_endpoint_documents_features_and_missing_values(
    client: TestClient,
) -> None:
    response = client.get("/api/v1/predict/schema")

    assert response.status_code == 200
    schema = response.json()
    assert schema["feature_order"] == [
        "male",
        "age",
        "education",
        "currentSmoker",
        "cigsPerDay",
        "BPMeds",
        "prevalentStroke",
        "prevalentHyp",
        "diabetes",
        "totChol",
        "sysBP",
        "diaBP",
        "BMI",
        "heartRate",
        "glucose",
    ]
    assert schema["education_categories"] == [1, 2, 3, 4]
    assert schema["binary_features"] == [
        "male",
        "currentSmoker",
        "BPMeds",
        "prevalentStroke",
        "prevalentHyp",
        "diabetes",
    ]
    assert schema["required_fields"] is True
    assert schema["nullable_fields"] is True
    assert "null" in schema["missing_value_behavior"]


def test_missing_required_feature_is_rejected(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
) -> None:
    synthetic_payload.pop("age")

    response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("feature", "value"),
    [
        ("male", 2),
        ("currentSmoker", -1),
        ("BPMeds", 0.0),
        ("diabetes", True),
    ],
)
def test_invalid_binary_values_are_rejected(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
    feature: str,
    value: object,
) -> None:
    synthetic_payload[feature] = value  # type: ignore[assignment]

    if isinstance(value, float) and not (-float("inf") < value < float("inf")):
        response = client.post(
            "/api/v1/predict",
            content=json.dumps(synthetic_payload, allow_nan=True),
            headers={"content-type": "application/json"},
        )
    else:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 422


@pytest.mark.parametrize("education", [0, 5, 2.0, "2"])
def test_invalid_education_categories_are_rejected(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
    education: object,
) -> None:
    synthetic_payload["education"] = education  # type: ignore[assignment]

    response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("feature", "value"),
    [
        ("age", "50"),
        ("age", 10**400),
        ("totChol", True),
        ("glucose", float("inf")),
        ("BMI", float("nan")),
    ],
)
def test_invalid_continuous_types_and_non_finite_values_are_rejected(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
    feature: str,
    value: object,
) -> None:
    synthetic_payload[feature] = value  # type: ignore[assignment]

    if isinstance(value, float) and not (-float("inf") < value < float("inf")):
        response = client.post(
            "/api/v1/predict",
            content=json.dumps(synthetic_payload, allow_nan=True),
            headers={"content-type": "application/json"},
        )
    else:
        response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 422
    assert "internal" not in response.text


def test_unexpected_fields_are_rejected(
    client: TestClient,
    synthetic_payload: dict[str, int | float],
) -> None:
    synthetic_payload["extra"] = 1  # type: ignore[typeddict-unknown-key]

    response = client.post("/api/v1/predict", json=synthetic_payload)

    assert response.status_code == 422


def test_missing_model_artifact_has_clear_safe_error(
    model_bundle: ModelBundle,
    tmp_path: Path,
) -> None:
    with pytest.raises(ModelArtifactError, match="artifact is missing"):
        load_model(
            model_path=tmp_path / "missing.joblib",
        )
