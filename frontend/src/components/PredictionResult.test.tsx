import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import PredictionResult from "./PredictionResult";
import type { PredictionResult as PredictionResultData } from "../types";

afterEach(cleanup);

const percentageNumber = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});
const percentage = (value: number) =>
  `${percentageNumber.format(value * 100)}٪`;
const percentageWords = (value: number) =>
  `${percentageNumber.format(value * 100)} درصد`;

function result(
  overrides: Partial<PredictionResultData> = {},
): PredictionResultData {
  return {
    probability_class_1: 0.102,
    probability_class_0: 0.898,
    classification: 0,
    threshold_used: 0.15,
    model_id: "final_calibrated_model",
    disclaimer: "Research use only.",
    ...overrides,
  };
}

describe("prediction result display", () => {
  it("displays both API probabilities directly and labels threshold classification separately", () => {
    render(
      <PredictionResult result={result()} onNewPrediction={vi.fn()} />,
    );

    expect(screen.getByText("برآورد مدل")).toBeTruthy();
    expect(screen.getByText("احتمال دو گروه")).toBeTruthy();
    expect(screen.getByText("گروه بدون رویداد CHD طی ۱۰ سال (کد ۰)")).toBeTruthy();
    expect(screen.getByText("گروه دارای رویداد CHD طی ۱۰ سال (کد ۱)")).toBeTruthy();
    expect(screen.getAllByText(percentage(0.102))).toHaveLength(2);
    expect(screen.getByText(percentage(0.898))).toBeTruthy();
    expect(
      screen.getByText(
        "پایین‌تر از آستانه تصمیم مدل — طبقه‌بندی مدل: گروه ۰",
      ),
    ).toBeTruthy();
    expect(screen.getByText(percentage(0.15))).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "این نتیجه به چه معناست؟" }),
    ).toBeTruthy();
  });

  it.each([0.15, 0.151])(
    "explains a class-1 result at or above the threshold (%s)",
    (probabilityClass1) => {
      render(
        <PredictionResult
          result={result({
            probability_class_1: probabilityClass1,
            probability_class_0: 1 - probabilityClass1,
            classification: 1,
          })}
          onNewPrediction={vi.fn()}
        />,
      );

      expect(
        screen.getAllByText(percentage(probabilityClass1)).length,
      ).toBeGreaterThanOrEqual(2);
      expect(
        screen.getByText(
          "برابر یا بالاتر از آستانه تصمیم مدل — طبقه‌بندی مدل: گروه ۱",
        ),
      ).toBeTruthy();
      expect(
        screen.getByText(
          `بر اساس اطلاعات واردشده، مدل پژوهشی احتمال وقوع رویداد بیماری عروق کرونر قلب (CHD) طی ۱۰ سال آینده را حدود ${percentageWords(probabilityClass1)} برآورد کرده است. این مقدار به آستانه تصمیم‌گیری ۱۵ درصد رسیده یا از آن بیشتر است؛ بنابراین مدل این نمونه را در گروه یک (دارای رویداد در داده‌های پژوهش) طبقه‌بندی کرده است.`,
        ),
      ).toBeTruthy();
    },
  );

  it("renders the exact 0.2%/99.8% pair and dynamically explains class 0 below threshold", () => {
    render(
      <PredictionResult
        result={result({
          probability_class_1: 0.002,
          probability_class_0: 0.998,
          classification: 0,
        })}
        onNewPrediction={vi.fn()}
      />,
    );

    expect(screen.getAllByText(percentage(0.002))).toHaveLength(2);
    expect(screen.getByText(percentage(0.998))).toBeTruthy();
    expect(screen.getByText(percentage(0.15))).toBeTruthy();
    expect(
      screen.getByText(
        "پایین‌تر از آستانه تصمیم مدل — طبقه‌بندی مدل: گروه ۰",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        `بر اساس اطلاعات واردشده، مدل پژوهشی احتمال وقوع رویداد بیماری عروق کرونر قلب (CHD) طی ۱۰ سال آینده را حدود ${percentageWords(0.002)} برآورد کرده است. این مقدار از آستانه تصمیم‌گیری ۱۵ درصد پایین‌تر است؛ بنابراین مدل این نمونه را در گروه صفر (بدون وقوع رویداد در داده‌های پژوهش) طبقه‌بندی کرده است.`,
      ),
    ).toBeTruthy();
    const resultText = document.body.textContent ?? "";
    expect(resultText).not.toContain("سالم");
    expect(resultText).not.toContain("بدون خطر");
    expect(resultText).not.toContain("تشخیص قطعی");
    expect(resultText).not.toMatch(/(?:^|[\s،؛])بیمار(?:$|[\s،؛])/u);
  });
});
