import type { FeatureName } from "../types";

export interface FeatureCopy {
  label: string;
  description: string;
  binaryLabels?: readonly [string, string];
}

export const FEATURE_COPY: Record<FeatureName, FeatureCopy> = {
  male: {
    label: "جنسیت",
    description: "کد ۰: زن؛ کد ۱: مرد.",
    binaryLabels: ["زن", "مرد"],
  },
  age: {
    label: "سن",
    description: "مقدار سن را به‌صورت عددی وارد کنید.",
  },
  education: {
    label: "مقطع تحصیلی",
    description: "کد تحصیلات را از دسته‌های ارائه‌شده انتخاب کنید.",
  },
  currentSmoker: {
    label: "مصرف سیگار در حال حاضر",
    description: "کد ۰: خیر؛ کد ۱: بله.",
    binaryLabels: ["خیر", "بله"],
  },
  cigsPerDay: {
    label: "تعداد نخ سیگار مصرفی در روز",
    description:
      "تعداد سیگار مصرف‌شده در روز را وارد کنید. اگر مصرف فعلی ندارید، صفر وارد کنید.",
  },
  BPMeds: {
    label: "مصرف داروی فشار خون",
    description: "کد ۰: خیر؛ کد ۱: بله.",
    binaryLabels: ["خیر", "بله"],
  },
  prevalentStroke: {
    label: "سابقه سکته مغزی",
    description: "کد ۰: خیر؛ کد ۱: بله.",
    binaryLabels: ["خیر", "بله"],
  },
  prevalentHyp: {
    label: "سابقه فشار خون بالا",
    description: "کد ۰: خیر؛ کد ۱: بله.",
    binaryLabels: ["خیر", "بله"],
  },
  diabetes: {
    label: "ابتلا به دیابت",
    description: "کد ۰: خیر؛ کد ۱: بله.",
    binaryLabels: ["خیر", "بله"],
  },
  totChol: {
    label: "کلسترول تام",
    description: "مقدار کلسترول تام را به‌صورت عددی وارد کنید.",
  },
  sysBP: {
    label: "فشار خون سیستولیک",
    description: "مقدار فشار خون سیستولیک را به‌صورت عددی وارد کنید.",
  },
  diaBP: {
    label: "فشار خون دیاستولیک",
    description: "مقدار فشار خون دیاستولیک را به‌صورت عددی وارد کنید.",
  },
  BMI: {
    label: "شاخص توده بدنی (BMI)",
    description: "مقدار شاخص توده بدنی را به‌صورت عددی وارد کنید.",
  },
  heartRate: {
    label: "ضربان قلب",
    description: "مقدار ضربان قلب را به‌صورت عددی وارد کنید.",
  },
  glucose: {
    label: "گلوکز",
    description: "مقدار گلوکز را به‌صورت عددی وارد کنید.",
  },
};

export const EDUCATION_CATEGORY_LABELS: Record<number, string> = {
  1: "بخشی از دوره دبیرستان",
  2: "دیپلم دبیرستان یا معادل آن",
  3: "تحصیلات دانشگاهی یا آموزش فنی‌وحرفه‌ای (بدون تکمیل دوره)",
  4: "تحصیلات دانشگاهی",
};

export const METRIC_LABELS: Record<string, string> = {
  "PR-AUC": "مساحت زیر منحنی دقت ـ یادآوری",
  "ROC-AUC": "مساحت زیر منحنی ROC",
  "Brier Score": "امتیاز بریر",
  "Log Loss": "زیان لگاریتمی",
  Accuracy: "دقت طبقه‌بندی",
  Precision: "Precision",
  Recall: "Recall",
  Specificity: "ویژگی",
  F1: "امتیاز F1",
  "Balanced Accuracy": "دقت متوازن",
};
