# Technical Audit

## Repository and artifacts

- The repository was inspected on `main`; the initial Git working tree was clean.
- Existing research reports, result tables, figures, model, predictions, and metadata were left unchanged.
- The final model was loaded from `07_reproducibility/final_calibrated_model.joblib`; no fitting or retraining was performed.

## Environment

- System Python was 3.14.2; Python 3.13 was not initially available, and `uv` was not installed.
- Installed `uv` 0.13.10 in the user-local bin directory, without changing system Python or shell profiles.
- Installed Python 3.13.18 with `uv` and created the isolated project environment at `.venv/`.
- Added `.python-version` and `requirements.txt`. The direct dependencies are pinned to the versions in the reproducibility metadata:
  - Python 3.13.18
  - NumPy 2.4.6
  - pandas 2.2.3
  - scikit-learn 1.6.1
  - joblib 1.6.0
- Runtime transitive dependencies resolved in this environment: cloudpickle 3.1.3, SciPy 1.18.1, threadpoolctl 3.8.0, python-dateutil 4.0.0, pytz 2026.6, and tzdata 2026.6.

An initial installation using `uv pip sync` installed only the listed direct requirements; model loading then reported missing `cloudpickle`. Installing the requirements with dependency resolution (`uv pip install -r requirements.txt`) installed the required transitive packages. No version conflict or model compatibility issue remained.

## Model inspection and smoke test

- Loaded type: `sklearn.calibration.CalibratedClassifierCV`.
- Classes: `[0, 1]`; calibration method: sigmoid; ensemble size: 5; metadata decision threshold: 0.15.
- The model expects a pandas `DataFrame` with exactly these 15 named numeric columns, in this order:

  `male`, `age`, `education`, `currentSmoker`, `cigsPerDay`, `BPMeds`, `prevalentStroke`, `prevalentHyp`, `diabetes`, `totChol`, `sysBP`, `diaBP`, `BMI`, `heartRate`, `glucose`

- Fitted preprocessing: continuous fields (`age`, `cigsPerDay`, `totChol`, `sysBP`, `diaBP`, `BMI`, `heartRate`, `glucose`) use median imputation and standard scaling; binary fields (`male`, `currentSmoker`, `BPMeds`, `prevalentStroke`, `prevalentHyp`, `diabetes`) use most-frequent imputation; `education` uses most-frequent imputation and one-hot encoding with unknown categories ignored. A logistic-regression classifier follows these transformations.
- A one-row, all-zero synthetic `DataFrame` with the exact model feature names/order produced a finite `(1, 2)` probability result for classes `[0, 1]`; the row probabilities summed to one. The numeric result was not retained or interpreted as a patient prediction. This was a load-and-inference check only, not a clinical validation.

## Verification commands

```sh
uv python install 3.13.18
uv venv --python 3.13.18 .venv
uv pip install --python .venv/bin/python -r requirements.txt
.venv/bin/python -c 'import joblib; model = joblib.load("07_reproducibility/final_calibrated_model.joblib"); print(type(model).__name__)'
```

The final smoke test additionally checked feature-name equality against the metadata, model classes, probability output shape, finiteness, and row-sum normalization.
