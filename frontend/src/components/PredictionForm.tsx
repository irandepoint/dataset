import { useState } from "react";
import type { FormEvent } from "react";

import FeatureInput from "./FeatureInput";
import { getApiErrorMessage } from "../api/client";
import { createEmptyForm, validateForm } from "../utils/form";
import type {
  FieldEntry,
  FeatureName,
  FormValues,
  PredictionInput,
  PredictionResult,
  PredictionSchema,
} from "../types";
import type { FieldErrors } from "../utils/form";

interface PredictionFormProps {
  schema: PredictionSchema;
  onPrediction: (values: PredictionInput) => Promise<PredictionResult>;
  onFormChange: () => void;
  formId: string;
}

const persianNumber = new Intl.NumberFormat("fa-IR");

export default function PredictionForm({
  schema,
  onPrediction,
  onFormChange,
  formId,
}: PredictionFormProps) {
  const [values, setValues] = useState<FormValues>(createEmptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateValue(feature: FeatureName, entry: FieldEntry) {
    setValues((current) => ({ ...current, [feature]: entry }));
    setErrors((current) => {
      if (!current[feature]) return current;
      const next = { ...current };
      delete next[feature];
      return next;
    });
    setRequestError(null);
    onFormChange();
  }

  function resetForm() {
    setValues(createEmptyForm());
    setErrors({});
    setRequestError(null);
    onFormChange();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const validation = validateForm(values, schema);
    setErrors(validation.errors);
    setRequestError(null);
    if (!validation.payload) {
      document
        .querySelector<HTMLElement>(".field-card.has-error select, .field-card.has-error input")
        ?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onPrediction(validation.payload);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <section className="section-block" id="prediction" aria-labelledby="prediction-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">فرم ورودی مدل</span>
          <h2 id="prediction-title">اطلاعات ورودی پژوهش</h2>
          <p>
            مقادیر در دسترس را وارد کنید؛ فیلد عددی خالی و گزینه «نامشخص» به‌صورت
            null ارسال می‌شوند، اما صفر یک مقدار معتبر است.
          </p>
        </div>
        <span className="field-count">
          {persianNumber.format(schema.feature_order.length)} ویژگی
        </span>
      </div>

      <div className="coding-note" role="note">
        <span className="note-icon" aria-hidden="true">i</span>
        <p>
          برچسب‌های فیلدهای دودویی مطابق کدگذاری داده پژوهش هستند. دسته‌های
          تحصیلات با کدهای دریافتی از API نمایش داده می‌شوند و برچسب‌ها توضیح
          کدگذاری تحصیلات در داده‌های پژوهشی هستند.
        </p>
      </div>

      <form id={formId} onSubmit={handleSubmit} noValidate>
        {errorCount > 0 && (
          <div className="validation-summary" role="alert">
            {persianNumber.format(errorCount)} فیلد نیاز به بررسی دارد. هر فیلد را
            با مقدار معتبر یا یکی از گزینه‌های مجاز اصلاح کنید.
          </div>
        )}

        {requestError && (
          <div className="request-error" role="alert">
            <span aria-hidden="true">!</span>
            <p>{requestError}</p>
          </div>
        )}

        <fieldset className="feature-grid" disabled={submitting}>
          <legend className="sr-only">ویژگی‌های مدل به ترتیب API</legend>
          {schema.feature_order.map((feature, index) => (
            <FeatureInput
              key={feature}
              feature={feature}
              index={index}
              entry={values[feature]}
              schema={schema}
              error={errors[feature]}
              onChange={updateValue}
            />
          ))}
        </fieldset>

        <div className="form-footer">
          <p className="form-caption">
            همه ویژگی‌ها با ترتیب تعیین‌شده در API ارسال می‌شوند.
          </p>
          <div className="form-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={resetForm}
              disabled={submitting}
            >
              پاک کردن فرم
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  در حال دریافت خروجی…
                </>
              ) : (
                <>
                  مشاهده خروجی مدل
                  <span aria-hidden="true">←</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
