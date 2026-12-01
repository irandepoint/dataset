import {
  BINARY_FEATURES,
  CONTINUOUS_FEATURES,
  FEATURE_ORDER,
} from "../types";
import type {
  ModelInfo,
  PredictionInput,
  PredictionResult,
  PredictionSchema,
} from "../types";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const apiOrigin = configuredBaseUrl ? configuredBaseUrl.replace(/\/+$/, "") : "";

export class ApiError extends Error {
  constructor(
    readonly kind: "network" | "server" | "invalid-response",
    readonly status?: number,
  ) {
    super(kind);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${apiOrigin}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("network");
  }

  if (!response.ok) {
    throw new ApiError("server", response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError("invalid-response");
  }
}

function validatePredictionSchema(value: unknown): PredictionSchema {
  if (!isRecord(value)) {
    throw new ApiError("invalid-response");
  }
  const { feature_order, binary_features, continuous_features, education_categories } = value;
  if (
    !Array.isArray(feature_order) ||
    feature_order.length !== FEATURE_ORDER.length ||
    feature_order.some((feature, index) => feature !== FEATURE_ORDER[index]) ||
    !Array.isArray(binary_features) ||
    binary_features.length !== BINARY_FEATURES.length ||
    binary_features.some((feature, index) => feature !== BINARY_FEATURES[index]) ||
    !Array.isArray(continuous_features) ||
    continuous_features.length !== CONTINUOUS_FEATURES.length ||
    continuous_features.some(
      (feature, index) => feature !== CONTINUOUS_FEATURES[index],
    ) ||
    !Array.isArray(education_categories) ||
    education_categories.length === 0 ||
    !education_categories.every(Number.isInteger) ||
    typeof value.required_fields !== "boolean" ||
    typeof value.nullable_fields !== "boolean" ||
    typeof value.missing_value_behavior !== "string"
  ) {
    throw new ApiError("invalid-response");
  }

  return value as unknown as PredictionSchema;
}

function validateModelInfo(value: unknown): ModelInfo {
  if (
    !isRecord(value) ||
    typeof value.model_id !== "string" ||
    typeof value.model_type !== "string" ||
    typeof value.calibration_method !== "string" ||
    !isFiniteNumber(value.threshold) ||
    value.threshold < 0 ||
    value.threshold > 1 ||
    !Number.isInteger(value.feature_count) ||
    value.feature_count !== FEATURE_ORDER.length ||
    !Array.isArray(value.feature_names) ||
    value.feature_names.length !== FEATURE_ORDER.length ||
    value.feature_names.some(
      (feature, index) => feature !== FEATURE_ORDER[index],
    ) ||
    !isRecord(value.research_metrics) ||
    !Object.values(value.research_metrics).every(isFiniteNumber)
  ) {
    throw new ApiError("invalid-response");
  }

  return value as unknown as ModelInfo;
}

function validatePredictionResult(value: unknown): PredictionResult {
  if (
    !isRecord(value) ||
    !isFiniteNumber(value.probability_class_1) ||
    value.probability_class_1 < 0 ||
    value.probability_class_1 > 1 ||
    !isFiniteNumber(value.probability_class_0) ||
    value.probability_class_0 < 0 ||
    value.probability_class_0 > 1 ||
    Math.abs(value.probability_class_0 + value.probability_class_1 - 1) > 1e-9 ||
    (value.classification !== 0 && value.classification !== 1) ||
    !isFiniteNumber(value.threshold_used) ||
    value.threshold_used < 0 ||
    value.threshold_used > 1 ||
    typeof value.model_id !== "string" ||
    value.model_id.length === 0 ||
    typeof value.disclaimer !== "string" ||
    value.disclaimer.length === 0 ||
    value.classification !== Number(value.probability_class_1 >= value.threshold_used)
  ) {
    throw new ApiError("invalid-response");
  }

  return value as unknown as PredictionResult;
}

export async function getPredictionSchema(): Promise<PredictionSchema> {
  return validatePredictionSchema(
    await requestJson("/api/v1/predict/schema"),
  );
}

export async function getModelInfo(): Promise<ModelInfo> {
  return validateModelInfo(await requestJson("/api/v1/model/info"));
}

export async function predict(input: PredictionInput): Promise<PredictionResult> {
  return validatePredictionResult(
    await requestJson("/api/v1/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
}

export function getApiErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "ارتباط با سرویس پیش‌بینی با مشکل روبه‌رو شد. دوباره تلاش کنید.";
  }
  if (error.kind === "network") {
    return "ارتباط با سرویس برقرار نشد. از در دسترس بودن API مطمئن شوید.";
  }
  if (error.kind === "invalid-response") {
    return "پاسخ سرویس با قرارداد مورد انتظار سازگار نیست.";
  }
  if (error.status === 503) {
    return "مدل پیش‌بینی در حال حاضر در دسترس نیست.";
  }
  return "درخواست در سرویس انجام نشد. لطفاً بعداً دوباره تلاش کنید.";
}
