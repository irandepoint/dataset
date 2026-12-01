import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ApiError,
  getApiErrorMessage,
  getPredictionSchema,
  predict,
} from "./client";
import type { PredictionInput } from "../types";

afterEach(() => {
  vi.unstubAllGlobals();
});

const schemaResponse = {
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

const input: PredictionInput = {
  male: null,
  age: 50,
  education: 2,
  currentSmoker: 0,
  cigsPerDay: null,
  BPMeds: 0,
  prevalentStroke: 0,
  prevalentHyp: 0,
  diabetes: 0,
  totChol: 200,
  sysBP: 120,
  diaBP: 80,
  BMI: 25,
  heartRate: 70,
  glucose: 90,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("API client", () => {
  it("uses the backend schema order and returned education codes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(schemaResponse)));

    const schema = await getPredictionSchema();

    expect(schema.feature_order).toEqual(schemaResponse.feature_order);
    expect(schema.education_categories).toEqual([1, 2, 3, 4]);
  });

  it("posts the complete payload including explicit null values", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        probability_class_1: 0.149,
        probability_class_0: 0.851,
        classification: 0,
        threshold_used: 0.15,
        model_id: "final_calibrated_model",
        disclaimer: "Research use only.",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await predict(input);

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(options.body))).toEqual(input);
    expect(result.classification).toBe(0);
  });

  it("preserves the exact 0.2%/99.8% API probabilities below the 15% threshold", async () => {
    const response = {
      probability_class_1: 0.002,
      probability_class_0: 0.998,
      classification: 0,
      threshold_used: 0.15,
      model_id: "final_calibrated_model",
      disclaimer: "Research use only.",
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(response)));

    const result = await predict(input);

    expect(result.probability_class_1).toBe(0.002);
    expect(result.probability_class_0).toBe(0.998);
    expect(result.threshold_used).toBe(0.15);
    expect(result.classification).toBe(0);
  });

  it("rejects malformed or internally inconsistent API responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          probability_class_1: 0.8,
          probability_class_0: 0.2,
          classification: 0,
          threshold_used: 0.15,
          model_id: "model",
          disclaimer: "Research use only.",
        }),
      ),
    );

    await expect(predict(input)).rejects.toMatchObject({
      name: "ApiError",
      kind: "invalid-response",
    } satisfies Partial<ApiError>);
  });

  it("rejects the reported 110% binary-probability inconsistency", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          probability_class_1: 0.102,
          probability_class_0: 0.998,
          classification: 0,
          threshold_used: 0.15,
          model_id: "final_calibrated_model",
          disclaimer: "Research use only.",
        }),
      ),
    );

    await expect(predict(input)).rejects.toMatchObject({
      name: "ApiError",
      kind: "invalid-response",
    } satisfies Partial<ApiError>);
  });

  it("maps network and server failures to safe user-facing messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockRejectedValueOnce(new Error("private internal detail"))
        .mockResolvedValueOnce(jsonResponse({ detail: "private internal detail" }, 503)),
    );

    let networkError: unknown;
    try {
      await getPredictionSchema();
    } catch (error) {
      networkError = error;
    }
    expect(getApiErrorMessage(networkError)).toContain("ارتباط با سرویس برقرار نشد");

    let serverError: unknown;
    try {
      await getPredictionSchema();
    } catch (error) {
      serverError = error;
    }
    expect(getApiErrorMessage(serverError)).toBe(
      "مدل پیش‌بینی در حال حاضر در دسترس نیست.",
    );
    expect(getApiErrorMessage(serverError)).not.toContain("private");
  });

  it("rejects an API schema that changes a feature's input type", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          ...schemaResponse,
          binary_features: schemaResponse.binary_features.filter(
            (feature) => feature !== "male",
          ),
          continuous_features: ["male", ...schemaResponse.continuous_features],
        }),
      ),
    );

    await expect(getPredictionSchema()).rejects.toMatchObject({
      name: "ApiError",
      kind: "invalid-response",
    });
  });
});
