import pytest
from fastapi.testclient import TestClient

from backend.app.core.model_loader import ModelArtifactError, ModelBundle
from backend.app.main import create_app


def test_health_reports_application_and_model_state(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "model_loaded": True}


def test_model_is_loaded_once_for_application_lifetime(
    model_bundle: ModelBundle,
) -> None:
    calls = 0

    def counted_loader() -> ModelBundle:
        nonlocal calls
        calls += 1
        return model_bundle

    application = create_app(model_loader=counted_loader)
    with TestClient(application) as client:
        assert client.get("/health").status_code == 200
        assert client.get("/api/v1/model/info").status_code == 200
        assert client.get("/api/v1/predict/schema").status_code == 200
    assert calls == 1


def test_missing_model_leaves_app_degraded_without_exposing_details() -> None:
    def missing_model() -> ModelBundle:
        raise ModelArtifactError("Required prediction model artifact is missing.")

    with TestClient(create_app(model_loader=missing_model)) as client:
        health = client.get("/health")
        prediction = client.post("/api/v1/predict", json={})

    assert health.json() == {"status": "degraded", "model_loaded": False}
    assert prediction.status_code == 503
    assert "path" not in prediction.text.lower()
    assert "artifact" not in prediction.text.lower()


def test_cors_is_opt_in_and_limited_to_configured_origin(
    model_bundle: ModelBundle,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "https://research.example")
    application = create_app(model_loader=lambda: model_bundle)

    with TestClient(application) as client:
        allowed = client.options(
            "/api/v1/predict",
            headers={
                "Origin": "https://research.example",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        denied = client.options(
            "/api/v1/predict",
            headers={
                "Origin": "https://untrusted.example",
                "Access-Control-Request-Method": "POST",
            },
        )

    assert allowed.status_code == 200
    assert allowed.headers["access-control-allow-origin"] == "https://research.example"
    assert "access-control-allow-credentials" not in allowed.headers
    assert "access-control-allow-origin" not in denied.headers


def test_cors_is_disabled_when_no_origins_are_configured(
    model_bundle: ModelBundle,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("CORS_ALLOWED_ORIGINS", raising=False)

    with TestClient(create_app(model_loader=lambda: model_bundle)) as client:
        response = client.get(
            "/health",
            headers={"Origin": "https://untrusted.example"},
        )

    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers


def test_cors_wildcard_is_rejected(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from backend.app.core.config import get_cors_allowed_origins

    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "*")

    with pytest.raises(ValueError, match="HTTP\\(S\\) origins"):
        get_cors_allowed_origins()
