export const FEATURE_ORDER = [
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
] as const;

export const BINARY_FEATURES = [
  "male",
  "currentSmoker",
  "BPMeds",
  "prevalentStroke",
  "prevalentHyp",
  "diabetes",
] as const;

export const CONTINUOUS_FEATURES = [
  "age",
  "cigsPerDay",
  "totChol",
  "sysBP",
  "diaBP",
  "BMI",
  "heartRate",
  "glucose",
] as const;

export type FeatureName = (typeof FEATURE_ORDER)[number];

export interface PredictionSchema {
  feature_order: FeatureName[];
  binary_features: FeatureName[];
  continuous_features: FeatureName[];
  education_categories: number[];
  required_fields: boolean;
  nullable_fields: boolean;
  missing_value_behavior: string;
}

export interface ModelInfo {
  model_id: string;
  model_type: string;
  calibration_method: string;
  threshold: number;
  feature_count: number;
  feature_names: FeatureName[];
  research_metrics: Record<string, number>;
}

export interface PredictionInput {
  male: number | null;
  age: number | null;
  education: number | null;
  currentSmoker: number | null;
  cigsPerDay: number | null;
  BPMeds: number | null;
  prevalentStroke: number | null;
  prevalentHyp: number | null;
  diabetes: number | null;
  totChol: number | null;
  sysBP: number | null;
  diaBP: number | null;
  BMI: number | null;
  heartRate: number | null;
  glucose: number | null;
}

export interface PredictionResult {
  probability_class_1: number;
  probability_class_0: number;
  classification: 0 | 1;
  threshold_used: number;
  model_id: string;
  disclaimer: string;
}

export type FieldEntry =
  | { mode: "unset" }
  | { mode: "unknown" }
  | { mode: "provided"; value?: number };

export type FormValues = Record<FeatureName, FieldEntry>;

export type RemoteState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };
