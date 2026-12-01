import {
  EDUCATION_CATEGORY_LABELS,
  FEATURE_COPY,
} from "../data/features";
import type {
  FeatureName,
  FieldEntry,
  PredictionSchema,
} from "../types";

interface FeatureInputProps {
  feature: FeatureName;
  index: number;
  entry: FieldEntry;
  schema: PredictionSchema;
  error?: string;
  onChange: (feature: FeatureName, entry: FieldEntry) => void;
}

const persianNumber = new Intl.NumberFormat("fa-IR");

export default function FeatureInput({
  feature,
  index,
  entry,
  schema,
  error,
  onChange,
}: FeatureInputProps) {
  const copy = FEATURE_COPY[feature];
  const id = `feature-${feature}`;
  const errorId = `${id}-error`;
  const isBinary = schema.binary_features.includes(feature);
  const isEducation = feature === "education";
  const isContinuous = schema.continuous_features.includes(feature);

  function updateSelection(selection: string) {
    if (selection === "unknown") {
      onChange(feature, { mode: "unknown" });
    } else {
      onChange(feature, { mode: "provided", value: Number(selection) });
    }
  }

  const selectedValue =
    entry.mode === "provided" ? String(entry.value ?? "") : "unknown";

  return (
    <div className={`field-card${error ? " has-error" : ""}`}>
      <div className="field-heading">
        <span className="field-index" aria-hidden="true">
          {persianNumber.format(index + 1)}
        </span>
        <div>
          <label className="field-label" htmlFor={id}>
            {copy.label}
          </label>
          <p className="field-description" id={`${id}-help`}>
            {copy.description}
          </p>
        </div>
      </div>

      {isBinary || isEducation ? (
        <select
          id={id}
          className="form-control"
          value={selectedValue}
          onChange={(event) => updateSelection(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-help ${errorId}` : `${id}-help`}
        >
          {schema.nullable_fields && <option value="unknown">نامشخص</option>}
          {isEducation
            ? schema.education_categories.map((category) => (
                <option key={category} value={category}>
                  کد {persianNumber.format(category)}
                  {EDUCATION_CATEGORY_LABELS[category]
                    ? ` — ${EDUCATION_CATEGORY_LABELS[category]}`
                    : ""}
                </option>
              ))
            : [0, 1].map((code) => (
                <option key={code} value={code}>
                  {copy.binaryLabels?.[code] ?? `کد ${persianNumber.format(code)}`}
                </option>
              ))}
        </select>
      ) : isContinuous ? (
        <input
          id={id}
          name={feature}
          className="form-control numeric-control"
          type="number"
          inputMode="decimal"
          step="any"
          value={entry.mode === "provided" ? (entry.value ?? "") : ""}
          onChange={(event) => {
            const value = event.target.value;
            onChange(
              feature,
              value === ""
                ? { mode: "unknown" }
                : { mode: "provided", value: Number(value) },
            );
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-help ${errorId}` : `${id}-help`}
        />
      ) : null}

      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
