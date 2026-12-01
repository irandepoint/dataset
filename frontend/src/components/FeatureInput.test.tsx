import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import FeatureInput from "./FeatureInput";
import PredictionForm from "./PredictionForm";
import { FEATURE_COPY } from "../data/features";
import {
  BINARY_FEATURES,
  CONTINUOUS_FEATURES,
  FEATURE_ORDER,
} from "../types";
import type {
  FeatureName,
  FieldEntry,
  PredictionSchema,
} from "../types";

const schema: PredictionSchema = {
  feature_order: [...FEATURE_ORDER],
  binary_features: [...BINARY_FEATURES],
  continuous_features: [...CONTINUOUS_FEATURES],
  education_categories: [1, 2, 3, 4],
  required_fields: true,
  nullable_fields: true,
  missing_value_behavior: "null is imputed",
};

afterEach(cleanup);

function renderFeature(
  feature: FeatureName,
  onChange = vi.fn(),
  entry: FieldEntry = { mode: "unset" },
) {
  render(
    <FeatureInput
      feature={feature}
      index={FEATURE_ORDER.indexOf(feature)}
      entry={entry}
      schema={schema}
      onChange={onChange}
    />,
  );
  return onChange;
}

describe("feature controls", () => {
  it("renders documented binary labels and maps each selection to its API code", () => {
    const expected: Record<
      (typeof BINARY_FEATURES)[number],
      { label: string; options: readonly [string, string] }
    > = {
      male: { label: "جنسیت", options: ["زن", "مرد"] },
      currentSmoker: {
        label: "مصرف سیگار در حال حاضر",
        options: ["خیر", "بله"],
      },
      BPMeds: { label: "مصرف داروی فشار خون", options: ["خیر", "بله"] },
      prevalentStroke: {
        label: "سابقه سکته مغزی",
        options: ["خیر", "بله"],
      },
      prevalentHyp: {
        label: "سابقه فشار خون بالا",
        options: ["خیر", "بله"],
      },
      diabetes: { label: "ابتلا به دیابت", options: ["خیر", "بله"] },
    };

    for (const feature of BINARY_FEATURES) {
      const onChange = renderFeature(feature);
      const select = screen.getByRole("combobox", {
        name: expected[feature].label,
      }) as HTMLSelectElement;

      expect(
        Array.from(select.options, (option) => ({
          value: option.value,
          label: option.textContent,
        })),
      ).toEqual([
        { value: "unknown", label: "نامشخص" },
        { value: "0", label: expected[feature].options[0] },
        { value: "1", label: expected[feature].options[1] },
      ]);
      fireEvent.change(select, { target: { value: "0" } });
      expect(onChange).toHaveBeenLastCalledWith(feature, {
        mode: "provided",
        value: 0,
      });
      fireEvent.change(select, { target: { value: "1" } });
      expect(onChange).toHaveBeenLastCalledWith(feature, {
        mode: "provided",
        value: 1,
      });
      fireEvent.change(select, { target: { value: "unknown" } });
      expect(onChange).toHaveBeenLastCalledWith(feature, { mode: "unknown" });
      cleanup();
    }
  });

  it("uses only API education categories plus the null option", () => {
    const onChange = renderFeature("education");
    const select = screen.getByRole("combobox", {
      name: "مقطع تحصیلی",
    }) as HTMLSelectElement;
    expect(FEATURE_COPY.education.label).toBe("مقطع تحصیلی");

    expect(Array.from(select.options, (option) => option.value)).toEqual([
      "unknown",
      "1",
      "2",
      "3",
      "4",
    ]);
    expect(Array.from(select.options, (option) => option.textContent)).toEqual([
      "نامشخص",
      "کد ۱ — بخشی از دوره دبیرستان",
      "کد ۲ — دیپلم دبیرستان یا معادل آن",
      "کد ۳ — تحصیلات دانشگاهی یا آموزش فنی‌وحرفه‌ای (بدون تکمیل دوره)",
      "کد ۴ — تحصیلات دانشگاهی",
    ]);
    fireEvent.change(select, { target: { value: "3" } });
    expect(onChange).toHaveBeenLastCalledWith("education", {
      mode: "provided",
      value: 3,
    });
    fireEvent.change(select, { target: { value: "unknown" } });
    expect(onChange).toHaveBeenLastCalledWith("education", { mode: "unknown" });
  });

  it("explains education labels as dataset coding without claiming unknown meanings", () => {
    render(
      <PredictionForm
        schema={schema}
        onPrediction={vi.fn()}
        onFormChange={vi.fn()}
        formId="test-prediction-form"
      />,
    );

    expect(
      screen.getByText(
        /فیلد عددی خالی و گزینه «نامشخص» به‌صورت null ارسال می‌شوند، اما صفر یک مقدار معتبر است/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /برچسب‌ها توضیح کدگذاری تحصیلات در داده‌های پژوهشی هستند/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "کد تحصیلات را از دسته‌های ارائه‌شده انتخاب کنید.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText(/معنا یا عنوان هر کد در API مشخص نشده است/),
    ).toBeNull();
  });

  it("keeps dynamic education categories and shows numeric fallback for undocumented codes", () => {
    const extendedSchema = {
      ...schema,
      education_categories: [1, 5],
    };
    render(
      <FeatureInput
        feature="education"
        index={2}
        entry={{ mode: "unset" }}
        schema={extendedSchema}
        onChange={vi.fn()}
      />,
    );

    const select = screen.getByRole("combobox", {
      name: "مقطع تحصیلی",
    }) as HTMLSelectElement;
    expect(Array.from(select.options, (option) => option.value)).toEqual([
      "unknown",
      "1",
      "5",
    ]);
    expect(Array.from(select.options, (option) => option.textContent)).toEqual([
      "نامشخص",
      "کد ۱ — بخشی از دوره دبیرستان",
      "کد ۵",
    ]);
  });

  it("shows the requested smoking amount label and helper without defaulting to zero", () => {
    renderFeature("cigsPerDay");
    const input = screen.getByRole("spinbutton", {
      name: "تعداد نخ سیگار مصرفی در روز",
    }) as HTMLInputElement;

    expect(input.value).toBe("");
    expect(
      screen.getByText(
        "تعداد سیگار مصرف‌شده در روز را وارد کنید. اگر مصرف فعلی ندارید، صفر وارد کنید.",
      ),
    ).toBeTruthy();
    expect(document.querySelectorAll(".field-description")).toHaveLength(1);
    expect(document.querySelector(".null-hint")).toBeNull();
    expect(input.placeholder).toBe("");
  });

  it("renders all continuous features as editable decimal number inputs", () => {
    for (const feature of CONTINUOUS_FEATURES) {
      const onChange = renderFeature(feature, vi.fn(), {
        mode: "provided",
        value: 1,
      });
      const input = screen.getByRole("spinbutton", {
        name: FEATURE_COPY[feature].label,
      }) as HTMLInputElement;

      expect(input.type).toBe("number");
      expect(input.step).toBe("any");
      expect(
        screen.getByText(FEATURE_COPY[feature].description),
      ).toBeTruthy();
      expect(document.querySelectorAll(".field-description")).toHaveLength(1);
      expect(document.querySelector(".null-hint")).toBeNull();
      fireEvent.change(input, { target: { value: "12.75" } });
      expect(onChange).toHaveBeenCalledWith(feature, {
        mode: "provided",
        value: 12.75,
      });
      fireEvent.change(input, { target: { value: "" } });
      expect(onChange).toHaveBeenLastCalledWith(feature, { mode: "unknown" });
      cleanup();
    }
  });

  it("retains decimal and zero values in form state after an API error", async () => {
    const onPrediction = vi.fn().mockRejectedValue(new Error("network failure"));
    render(
      <PredictionForm
        schema={schema}
        onPrediction={onPrediction}
        onFormChange={vi.fn()}
        formId="test-prediction-form"
      />,
    );

    const age = screen.getByLabelText(FEATURE_COPY.age.label) as HTMLInputElement;
    const glucose = screen.getByLabelText(
      FEATURE_COPY.glucose.label,
    ) as HTMLInputElement;
    fireEvent.change(age, { target: { value: "51.5" } });
    fireEvent.change(glucose, { target: { value: "0" } });
    expect(age.value).toBe("51.5");
    expect(glucose.value).toBe("0");

    fireEvent.click(
      screen.getByRole("button", { name: /مشاهده خروجی مدل/ }),
    );
    await screen.findByRole("alert");

    expect(age.value).toBe("51.5");
    expect(glucose.value).toBe("0");
    expect(onPrediction).toHaveBeenCalledWith({
      male: null,
      age: 51.5,
      education: null,
      currentSmoker: null,
      cigsPerDay: null,
      BPMeds: null,
      prevalentStroke: null,
      prevalentHyp: null,
      diabetes: null,
      totChol: null,
      sysBP: null,
      diaBP: null,
      BMI: null,
      heartRate: null,
      glucose: 0,
    });
  });
});
