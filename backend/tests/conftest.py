from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from backend.app.core.model_loader import ModelBundle, load_model
from backend.app.main import create_app


@pytest.fixture(scope="session")
def model_bundle() -> ModelBundle:
    return load_model()


@pytest.fixture
def client(model_bundle: ModelBundle) -> Iterator[TestClient]:
    application = create_app(model_loader=lambda: model_bundle)
    with TestClient(application) as test_client:
        yield test_client


@pytest.fixture
def synthetic_payload() -> dict[str, int | float]:
    return {
        "male": 0,
        "age": 50,
        "education": 1,
        "currentSmoker": 0,
        "cigsPerDay": 0,
        "BPMeds": 0,
        "prevalentStroke": 0,
        "prevalentHyp": 0,
        "diabetes": 0,
        "totChol": 0,
        "sysBP": 0,
        "diaBP": 0,
        "BMI": 0,
        "heartRate": 0,
        "glucose": 0,
    }
