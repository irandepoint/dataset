import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ModelInfoCard from "./ModelInfoCard";
import type { ModelInfo } from "../types";

const modelInfo: ModelInfo = {
  model_id: "final_calibrated_model",
  model_type: "CalibratedClassifierCV",
  calibration_method: "sigmoid",
  threshold: 0.15,
  feature_count: 15,
  feature_names: [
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
  research_metrics: {
    "ROC-AUC": 0.6969089282056258,
    "PR-AUC": 0.2915268963941748,
    "Brier Score": 0.12134890770309552,
    Recall: 0.6356589147286822,
    Specificity: 0.6675938803894298,
  },
};

describe("research transparency disclosure", () => {
  it("shows dataset, model, threshold, test metrics, and validation limitation when expanded", () => {
    render(
      <ModelInfoCard
        state={{ status: "ready", data: modelInfo }}
        onRetry={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByText("درباره مدل و اعتبار پژوهش"),
    );

    expect(screen.getByText("Framingham")).toBeTruthy();
    expect(screen.getByText("4,240")).toBeTruthy();
    expect(screen.getByText("TenYearCHD")).toBeTruthy();
    expect(screen.getByText("CalibratedClassifierCV (sigmoid)")).toBeTruthy();
    expect(screen.getByText("۰٫۶۹۶۹")).toBeTruthy();
    expect(screen.getByText("۰٫۲۹۱۵")).toBeTruthy();
    expect(screen.getByText("۰٫۱۲۱۳۵")).toBeTruthy();
    expect(screen.getByText("۰٫۶۳۵۷")).toBeTruthy();
    expect(screen.getByText("۰٫۶۶۷۶")).toBeTruthy();
    expect(
      screen.getByText("اعتبارسنجی بالینی بیرونی برای این مدل اثبات نشده است."),
    ).toBeTruthy();
  });
});
