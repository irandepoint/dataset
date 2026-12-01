import { METRIC_LABELS } from "../data/features";
import type { RemoteState, ModelInfo } from "../types";

interface ModelInfoCardProps {
  state: RemoteState<ModelInfo>;
  onRetry: () => void;
}

const percentage = new Intl.NumberFormat("fa-IR", {
  style: "percent",
  maximumFractionDigits: 1,
});
const decimal = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});

const metricPrecisions: Record<string, number> = {
  "ROC-AUC": 4,
  "PR-AUC": 4,
  "Brier Score": 5,
  Recall: 4,
  Specificity: 4,
};

const featureCode = new Intl.NumberFormat("en");

export default function ModelInfoCard({ state, onRetry }: ModelInfoCardProps) {
  return (
    <section className="section-block" id="model-info" aria-labelledby="model-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">شفافیت مدل</span>
          <h2 id="model-title">اطلاعات مدل پژوهشی</h2>
          <p>اطلاعات زیر مستقیماً از سرویس مدل دریافت می‌شود.</p>
        </div>
        <span className="section-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 3 19 6v5c0 4.7-3 8-7 10-4-2-7-5.3-7-10V6l7-3Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </span>
      </div>

      {state.status === "loading" && (
        <div className="inline-state" role="status">
          <span className="spinner" aria-hidden="true" />
          در حال دریافت اطلاعات مدل…
        </div>
      )}

      {state.status === "error" && (
        <div className="load-error" role="alert">
          <p>{state.message}</p>
          <button className="text-button" type="button" onClick={onRetry}>
            تلاش دوباره
          </button>
        </div>
      )}

      {state.status === "ready" && (
        <>
          <details className="model-details research-details">
            <summary>درباره مدل و اعتبار پژوهش</summary>
            <dl className="model-facts">
              <div className="model-fact">
                <dt>مجموعه داده</dt>
                <dd>Framingham</dd>
              </div>
              <div className="model-fact">
                <dt>تعداد رکوردها</dt>
                <dd>{featureCode.format(4240)}</dd>
              </div>
              <div className="model-fact">
                <dt>هدف پیش‌بینی</dt>
                <dd dir="ltr">TenYearCHD</dd>
              </div>
              <div className="model-fact">
                <dt>مدل</dt>
                <dd dir="ltr">
                  {state.data.model_type} ({state.data.calibration_method})
                </dd>
              </div>
              <div className="model-fact">
                <dt>آستانه تصمیم</dt>
                <dd>
                  {decimal.format(state.data.threshold)} (
                  {percentage.format(state.data.threshold)})
                </dd>
              </div>
            </dl>
            <p className="metrics-caption">
              این معیارها حاصل ارزیابی روی مجموعه آزمون پژوهش‌اند و عملکرد مدل
              را برای یک فرد یا جمعیت جدید تضمین نمی‌کنند.
            </p>
            <dl className="metrics-grid">
              {["ROC-AUC", "PR-AUC", "Brier Score", "Recall", "Specificity"].map(
                (name) => {
                  const value = state.data.research_metrics[name];
                  if (value === undefined) return null;
                  return (
                    <div className="metric-item" key={name}>
                      <dt>{METRIC_LABELS[name] ?? name}</dt>
                      <dd dir="ltr">
                        {new Intl.NumberFormat("fa-IR", {
                          minimumFractionDigits: metricPrecisions[name],
                          maximumFractionDigits: metricPrecisions[name],
                        }).format(value)}
                      </dd>
                    </div>
                  );
                },
              )}
            </dl>
            <p className="external-validation-note">
              اعتبارسنجی بالینی بیرونی برای این مدل اثبات نشده است.
            </p>
            <details className="model-details">
              <summary>نمایش نام ویژگی‌های ورودی</summary>
              <div className="feature-tags" dir="ltr">
                {state.data.feature_names.map((feature) => (
                  <span key={feature}>{feature}</span>
                ))}
              </div>
            </details>
          </details>
        </>
      )}
    </section>
  );
}
