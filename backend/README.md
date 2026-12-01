# Framingham CHD Prediction API

This FastAPI service wraps the repository's existing calibrated research model. It does not retrain or modify that model. The API is an educational research demonstration, not a diagnosis or a clinically validated personal risk estimate.

## Requirements and installation

The repository root `requirements.txt` pins the audited ML packages and the API/test dependencies. Python 3.13.18 is selected by `.python-version`.

From the repository root:

```sh
uv venv --python 3.13.18 .venv
uv pip install --python .venv/bin/python -r requirements.txt
source .venv/bin/activate
```

The model and metadata paths are resolved relative to the repository, so the server can be launched from any working directory when the repository's Python package is importable.

## Run the API

From the repository root:

```sh
source .venv/bin/activate
uvicorn backend.app.main:app --reload
```

- Health: `http://127.0.0.1:8000/health`
- Interactive Swagger UI: `http://127.0.0.1:8000/docs`
- Model information: `http://127.0.0.1:8000/api/v1/model/info`
- Input schema: `http://127.0.0.1:8000/api/v1/predict/schema`

The model loads once during application startup. If its artifact or metadata is unavailable or incompatible, health reports `degraded` and prediction/model-information endpoints return HTTP 503 without disclosing local paths.

By default, the API does not enable cross-origin browser requests. For a frontend hosted on a separate origin, set `CORS_ALLOWED_ORIGINS` to a comma-separated list of exact HTTP(S) origins, for example:

```sh
CORS_ALLOWED_ORIGINS=http://127.0.0.1:5173 uvicorn backend.app.main:app --reload
```

Wildcard origins and credentialed CORS are not supported. Prefer serving the frontend and API from one origin; if origins differ, configure only the exact trusted frontend origin.

## Prediction input and response

Send a JSON object with all 15 features in the order documented by `/api/v1/predict/schema`. Binary fields accept integer `0` or `1`; `education` accepts integer categories `1`, `2`, `3`, or `4`, matching the fitted encoder. Continuous features accept finite JSON numbers and are not restricted to invented clinical ranges. Every field is required, but any field may be `null`; the saved pipeline imputes nulls using its fitted imputers.

`POST /api/v1/predict` returns separate class-0 and class-1 probabilities and a classification using the metadata threshold of `0.15`. The classification is not a diagnosis, and the probabilities must not be presented as a clinically validated personal risk estimate.

## Tests

Run the synthetic-data-only tests from the repository root:

```sh
source .venv/bin/activate
pytest -q backend/tests
```
