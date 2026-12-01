import { describe, expect, it } from "vitest";

import { createEmptyForm, validateForm } from "./form";
import type { PredictionSchema } from "../types";

const schema: PredictionSchema = {
  feature_order: [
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
  ],
  binary_features: [
    "male",
    "currentSmoker",
    "BPMeds",
    "prevalentStroke",
    "prevalentHyp",
    "diabetes",
  ],
  continuous_features: [
    "age",
    "cigsPerDay",
    "totChol",
    "sysBP",
    "diaBP",
    "BMI",
    "heartRate",
    "glucose",
  ],
  education_categories: [1, 2, 3, 4],
  required_fields: true,
  nullable_fields: true,
  missing_value_behavior: "null is imputed",
};

describe("prediction form validation", () => {
  it("maps blank nullable fields to null while preserving all request keys", () => {
    const result = validateForm(createEmptyForm(), schema);

    expect(result.errors).toEqual({});
    expect(Object.keys(result.payload ?? {})).toEqual(schema.feature_order);
    expect(Object.values(result.payload ?? {}).every((value) => value === null)).toBe(
      true,
    );
  });

  it("preserves API order, decimals, zero, null choices, and education codes", () => {
    const values = createEmptyForm();
    for (const feature of schema.feature_order) {
      values[feature] = { mode: "unknown" };
    }
    values.education = { mode: "provided", value: 4 };
    values.age = { mode: "provided", value: 51.5 };
    values.cigsPerDay = { mode: "provided", value: 0 };
    values.glucose = { mode: "provided", value: 0 };

    const result = validateForm(values, schema);

    expect(result.errors).toEqual({});
    expect(Object.keys(result.payload ?? {})).toEqual(schema.feature_order);
    expect(result.payload?.education).toBe(4);
    expect(result.payload?.age).toBe(51.5);
    expect(result.payload?.cigsPerDay).toBe(0);
    expect(result.payload?.glucose).toBe(0);
    expect(result.payload?.male).toBeNull();
  });

  it("rejects binary values outside 0/1 without imposing numeric ranges", () => {
    const values = createEmptyForm();
    for (const feature of schema.feature_order) {
      values[feature] = { mode: "provided", value: 0 };
    }
    values.male = { mode: "provided", value: 2 };
    values.age = { mode: "provided", value: -12 };

    const result = validateForm(values, schema);

    expect(result.errors.male).toBeTruthy();
    expect(result.errors.age).toBeUndefined();
    expect(result.payload).toBeUndefined();
  });

  it("rejects an education code not offered by the API schema", () => {
    const values = createEmptyForm();
    for (const feature of schema.feature_order) {
      values[feature] = { mode: "unknown" };
    }
    values.education = { mode: "provided", value: 5 };

    const result = validateForm(values, schema);

    expect(result.errors.education).toBeTruthy();
    expect(result.payload).toBeUndefined();
  });
});
