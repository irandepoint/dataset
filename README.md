# Framingham 10-Year CHD Prediction Research Application

This repository contains research outputs, an unchanged calibrated scikit-learn model, a FastAPI inference API, and a Persian right-to-left React frontend. It is an educational/research software project, not a medical diagnostic tool or a clinically validated personal risk estimator.

## Architecture

- `07_reproducibility/`: saved model, test predictions, and reproducibility metadata. These are source artifacts; the API loads the model and never trains or modifies it.
- `backend/app/core/`: repository-relative model loading, artifact checks, feature schema, and CORS configuration.
- `backend/app/api/routes/`: health, model information, input schema, and prediction endpoints.
- `backend/app/schemas/` and `backend/app/services/`: strict request/response validation and prediction formatting.
- `frontend/src/api/`: centralized, runtime-validated API client.
- `frontend/src/components/`: responsive RTL application UI, prediction form/result, model information, and limitations.
- `frontend/src/utils/`: input form state and validation.

The backend loads the required model at application startup. The frontend fetches the schema and model information from the API and submits every feature in the API's declared order. API failure never falls back to sample predictions.

## Local development

### Backend

Python 3.13.18 is selected in `.python-version`. From the repository root:

```sh
uv venv --python 3.13.18 .venv
uv pip install --python .venv/bin/python -r requirements.txt
source .venv/bin/activate
uvicorn backend.app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; Swagger UI is at `/docs`.

### Frontend

Use Node.js 22.12+ or 24+. In a separate terminal:

```sh
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

Vite serves the frontend at `http://127.0.0.1:5173` and proxies `/api/*` to the local backend by default.

## Environment variables

- `VITE_API_BASE_URL`: optional public API origin used by the browser bundle at build time. Leave empty to use Vite's development proxy. This variable is not secret; never put credentials or private keys in `VITE_*` variables.
- `CORS_ALLOWED_ORIGINS`: optional comma-separated, exact HTTP(S) origins for a frontend served from a different origin. CORS is disabled by default; no wildcard or credentials are allowed. For production, prefer serving the static frontend and API under one origin via an appropriately configured reverse proxy, or set only the exact frontend origin.

For example, a separate local frontend origin can use:

```sh
CORS_ALLOWED_ORIGINS=http://127.0.0.1:5173 uvicorn backend.app.main:app --reload
```

Set `VITE_API_BASE_URL` before `npm run build` if the production frontend must call a separate API origin. The API's CORS allowlist must also contain the exact browser origin.

## Tests and production build

Run backend tests and compile checks from the repository root:

```sh
source .venv/bin/activate
pytest -q backend/tests
python -m compileall -q backend
```

Run frontend tests, build, and dependency audit:

```sh
cd frontend
npm ci
npm test
npm run build
npm audit
```

The frontend production bundle is generated in `frontend/dist/`. `npm run preview` serves that bundle locally for a pre-release check. No deployment configuration is included.

## Known limitations

- The saved model's probability output and threshold classification are research results, not diagnoses or confirmed individual medical risks.
- The repository reports modest discrimination; external clinical validation and generalization to other populations or settings have not been established.
- Education codes are available from the fitted encoder but have no documented human-readable category mapping here. Binary model inputs are displayed as neutral 0/1 codes because an authoritative yes/no mapping was not found in repository documentation.
- Continuous inputs are not restricted using unsupported clinical ranges. Missing values are sent as `null` only when explicitly selected and are handled by the model's fitted imputers.
- The frontend has automated unit/API-client tests and has been manually verified against the local Vite proxy. Browser-based automated visual/accessibility testing is not configured.
