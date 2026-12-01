import { FEATURE_ORDER } from "../types";
import type {
  FeatureName,
  FieldEntry,
  FormValues,
  PredictionInput,
  PredictionSchema,
} from "../types";

export type FieldErrors = Partial<Record<FeatureName, string>>;

export interface FormValidation {
  errors: FieldErrors;
  payload?: PredictionInput;
}

export function createEmptyForm(): FormValues {
  return Object.fromEntries(
    FEATURE_ORDER.map((feature) => [
      feature,
      { mode: "unset" } satisfies FieldEntry,
    ]),
  ) as FormValues;
}

export function validateForm(
  values: FormValues,
  schema: PredictionSchema,
): FormValidation {
  const errors: FieldErrors = {};
  const payload: Partial<Record<FeatureName, number | null>> = {};

  for (const feature of schema.feature_order) {
    const entry = values[feature];
    if (!entry || entry.mode === "unset" || entry.mode === "unknown") {
      if (!schema.nullable_fields) {
        errors[feature] = "ارسال مقدار نامشخص برای این فیلد مجاز نیست.";
      } else {
        payload[feature] = null;
      }
      continue;
    }

    if (typeof entry.value !== "number" || !Number.isFinite(entry.value)) {
      errors[feature] = "یک مقدار عددی معتبر وارد کنید.";
      continue;
    }

    if (
      schema.binary_features.includes(feature) &&
      entry.value !== 0 &&
      entry.value !== 1
    ) {
      errors[feature] = "برای این فیلد فقط کد ۰ یا کد ۱ مجاز است.";
      continue;
    }

    if (
      feature === "education" &&
      !schema.education_categories.includes(entry.value)
    ) {
      errors[feature] = "یکی از کدهای تحصیلات ارائه‌شده در فهرست را انتخاب کنید.";
      continue;
    }

    payload[feature] = entry.value;
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return { errors, payload: payload as PredictionInput };
}
