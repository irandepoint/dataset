# Framingham CHD Prediction frontend

Persian, right-to-left React frontend for the repository's FastAPI research API. The frontend displays only model/schema data returned by the API and does not provide a clinical diagnosis or medical risk category.

The interface has two views, with **Project explanation** as the default:

- The project explanation page presents the documented dataset, workflow, saved evaluation outputs, limitations, and glossary. Model metadata and feature names are read from the live API; unavailable API data is not replaced with sample predictions or metrics.
- The model execution page contains the existing prediction form. It continues to use the API schema, submit all 15 features to the existing prediction endpoint, and display the API result and research disclaimer.

The educational page distinguishes information verified from the repository or live API from deployment details that are not present in the repository. The training scripts, dataset file/license, and deployment configuration are not included here.

## Requirements

- Node.js 22.12+ or 24+
- npm
- The FastAPI backend running at `http://127.0.0.1:8000` for local development

## Install and run

Start the API from the repository root in one terminal:

```sh
source .venv/bin/activate
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

In a second terminal, start the frontend from `frontend/`:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

By default, Vite proxies `/api/*` to the API on port `8000`; the API must be running for schema loading and predictions to work. To use another API origin, set `VITE_API_BASE_URL` in `.env.local`, for example:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

The configured value is the API origin; endpoint paths remain `/api/v1/...`. `VITE_API_BASE_URL` is embedded into the client bundle at build time and must never contain a secret. If this origin differs from the frontend origin, configure the backend's `CORS_ALLOWED_ORIGINS` with the exact frontend origin.

## Build and tests

```sh
npm test
npm run build
npm run preview
```

The production bundle is written to `dist/`. Set `VITE_API_BASE_URL` before `npm run build` when using a separate API origin. For production, serve the SPA with an appropriate history fallback and route the API origin through a same-origin reverse proxy where possible; no hosting or deployment setup is provided by this project.

The page fetches `GET /api/v1/predict/schema` and `GET /api/v1/model/info`; predictions are sent to `POST /api/v1/predict`. If those requests fail or return an incompatible response, the UI reports the issue and does not substitute sample values or predictions.
