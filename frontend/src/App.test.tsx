import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import { FEATURE_ORDER } from "./types";
import type { ModelInfo, PredictionSchema } from "./types";

const modelInfo: ModelInfo = {
  model_id: "final_calibrated_model",
  model_type: "CalibratedClassifierCV",
  calibration_method: "sigmoid",
  threshold: 0.15,
  feature_count: 15,
  feature_names: [...FEATURE_ORDER],
  research_metrics: {
    "PR-AUC": 0.2915268963941748,
    "ROC-AUC": 0.6969089282056258,
    "Brier Score": 0.12134890770309552,
    "Log Loss": 0.39692108018873995,
    Accuracy: 0.6627358490566038,
    Precision: 0.2554517133956386,
    Recall: 0.6356589147286822,
    Specificity: 0.6675938803894298,
    F1: 0.36444444444444446,
    "Balanced Accuracy": 0.6516263975590559,
  },
};

const predictionSchema: PredictionSchema = {
  feature_order: [...FEATURE_ORDER],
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

vi.mock("./api/client", () => ({
  getApiErrorMessage: () => "API unavailable",
  getModelInfo: vi.fn(),
  getPredictionSchema: vi.fn(),
  predict: vi.fn(),
}));

import { getModelInfo, getPredictionSchema, predict } from "./api/client";

describe("two-page application navigation", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.mocked(getModelInfo).mockResolvedValue(modelInfo);
    vi.mocked(getPredictionSchema).mockResolvedValue(predictionSchema);
    vi.mocked(predict).mockReset();
  });

  it("opens on the project explanation and shows the verified project content", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "پیش‌بینی احتمال ابتلا به بیماری عروق کرونر قلب در ۱۰ سال آینده",
      }),
    ).toBeTruthy();
    expect(screen.getByText("توضیحات پروژه")).toBeTruthy();
    expect(screen.queryByText("پرسش‌های احتمالی استاد")).toBeNull();
    expect(screen.queryByText("Framingham · محیط پژوهشی")).toBeNull();
    expect(
      screen.queryByText("این ابزار برای استفاده پزشکی طراحی نشده است."),
    ).toBeNull();

    await screen.findByText("Accuracy");
    expect(screen.getAllByText("CalibratedClassifierCV").length).toBeGreaterThanOrEqual(2);
  });

  it("switches to the existing model form and back to the explanation page", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "اجرای مدل" }));
    expect(
      await screen.findByRole("heading", { name: "اطلاعات ورودی پژوهش" }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "توضیحات پروژه" }));
    expect(
      screen.getByRole("heading", {
        name: "پیش‌بینی احتمال ابتلا به بیماری عروق کرونر قلب در ۱۰ سال آینده",
      }),
    ).toBeTruthy();
  });

  it("submits all 15 entered values and displays the API prediction", async () => {
    const input = {
      male: 0,
      age: 50,
      education: 1,
      currentSmoker: 0,
      cigsPerDay: 0,
      BPMeds: 0,
      prevalentStroke: 0,
      prevalentHyp: 0,
      diabetes: 0,
      totChol: 180,
      sysBP: 120,
      diaBP: 80,
      BMI: 24.5,
      heartRate: 70,
      glucose: 90,
    };
    vi.mocked(predict).mockResolvedValue({
      probability_class_1: 0.07729296340325517,
      probability_class_0: 0.9227070365967449,
      classification: 0,
      threshold_used: 0.15,
      model_id: "final_calibrated_model",
      disclaimer: "Research use only.",
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "اجرای مدل" }));
    await screen.findByRole("heading", { name: "اطلاعات ورودی پژوهش" });

    for (const feature of FEATURE_ORDER) {
      fireEvent.change(document.getElementById(`feature-${feature}`)!, {
        target: { value: String(input[feature]) },
      });
    }

    fireEvent.click(screen.getByRole("button", { name: /مشاهده خروجی مدل/ }));

    expect(await screen.findByRole("heading", { name: "برآورد مدل" })).toBeTruthy();
    expect(predict).toHaveBeenCalledWith(input);
    expect(screen.getByText("گروه بدون رویداد CHD طی ۱۰ سال (کد ۰)")).toBeTruthy();
    expect(screen.getByText("شناسه مدل:")).toBeTruthy();
    expect(screen.getByText("final_calibrated_model")).toBeTruthy();
  });
});
