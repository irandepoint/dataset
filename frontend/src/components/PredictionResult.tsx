import { useEffect, useRef } from "react";
import type { PredictionResult as PredictionResultData } from "../types";

interface PredictionResultProps {
  result: PredictionResultData;
  onNewPrediction: () => void;
}

const percentageNumber = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});
const formatPercentage = (value: number) =>
  `${percentageNumber.format(value * 100)}٪`;

export default function PredictionResult({
  result,
  onNewPrediction,
}: PredictionResultProps) {
  const resultRef = useRef<HTMLElement>(null);
  const class1Percent = percentageNumber.format(
    result.probability_class_1 * 100,
  );
  const thresholdPercent = percentageNumber.format(result.threshold_used * 100);
  const isClass1 = result.classification === 1;
  const interpretation = isClass1
    ? `بر اساس اطلاعات واردشده، مدل پژوهشی احتمال وقوع رویداد بیماری عروق کرونر قلب (CHD) طی ۱۰ سال آینده را حدود ${class1Percent} درصد برآورد کرده است. این مقدار به آستانه تصمیم‌گیری ${thresholdPercent} درصد رسیده یا از آن بیشتر است؛ بنابراین مدل این نمونه را در گروه یک (دارای رویداد در داده‌های پژوهش) طبقه‌بندی کرده است.`
    : `بر اساس اطلاعات واردشده، مدل پژوهشی احتمال وقوع رویداد بیماری عروق کرونر قلب (CHD) طی ۱۰ سال آینده را حدود ${class1Percent} درصد برآورد کرده است. این مقدار از آستانه تصمیم‌گیری ${thresholdPercent} درصد پایین‌تر است؛ بنابراین مدل این نمونه را در گروه صفر (بدون وقوع رویداد در داده‌های پژوهش) طبقه‌بندی کرده است.`;
  const classificationMessage = isClass1
    ? "برابر یا بالاتر از آستانه تصمیم مدل — طبقه‌بندی مدل: گروه ۱"
    : "پایین‌تر از آستانه تصمیم مدل — طبقه‌بندی مدل: گروه ۰";

  useEffect(() => {
    resultRef.current?.focus();
  }, []);

  return (
    <section
      ref={resultRef}
      className="result-card"
      aria-labelledby="result-title"
      aria-live="polite"
      tabIndex={-1}
    >
      <div className="result-heading">
        <div>
          <span className="eyebrow">خروجی پژوهشی</span>
          <h2 id="result-title">برآورد مدل</h2>
        </div>
        <span className="result-symbol" aria-hidden="true">ƒ</span>
      </div>

      <section className="result-primary" aria-labelledby="estimate-title">
        <h3 id="estimate-title">
          احتمال برآوردشده برای وقوع رویداد CHD طی ۱۰ سال
        </h3>
        <strong className="result-estimate">
          {formatPercentage(result.probability_class_1)}
        </strong>
        <p className="result-explainer">{interpretation}</p>
      </section>

      <section className="probability-section" aria-labelledby="groups-title">
        <h3 id="groups-title">احتمال دو گروه</h3>
        <div
          className="probability-stack"
          role="img"
          aria-label={`گروه بدون رویداد: ${formatPercentage(result.probability_class_0)}؛ گروه دارای رویداد: ${formatPercentage(result.probability_class_1)}`}
          dir="ltr"
        >
          <span
            className="probability-stack-no-event"
            style={{ width: `${result.probability_class_0 * 100}%` }}
          />
          <span
            className="probability-stack-event"
            style={{ width: `${result.probability_class_1 * 100}%` }}
          />
        </div>
        <div className="probability-groups">
          <div className="probability-group">
            <span className="probability-key probability-key-no-event" aria-hidden="true" />
            <span>گروه بدون رویداد CHD طی ۱۰ سال (کد ۰)</span>
            <strong>{formatPercentage(result.probability_class_0)}</strong>
          </div>
          <div className="probability-group">
            <span className="probability-key probability-key-event" aria-hidden="true" />
            <span>گروه دارای رویداد CHD طی ۱۰ سال (کد ۱)</span>
            <strong>{formatPercentage(result.probability_class_1)}</strong>
          </div>
        </div>
      </section>

      <section className="threshold-section" aria-labelledby="threshold-title">
        <div className="threshold-heading">
          <div>
            <h3 id="threshold-title">مقایسه با آستانه تصمیم مدل</h3>
            <p>
              احتمال گروه ۱: {formatPercentage(result.probability_class_1)}
            </p>
          </div>
          <strong>{formatPercentage(result.threshold_used)}</strong>
        </div>
        <p className="classification-message">{classificationMessage}</p>
        <p className="threshold-note">
          آستانه {formatPercentage(result.threshold_used)} یک معیار
          تصمیم‌گیری انتخاب‌شده در این پژوهش است. این آستانه مرز تشخیص پزشکی یا
          مرز قطعی سلامت و بیماری نیست.
        </p>
      </section>

      <section
        className="result-disclaimer result-meaning"
        aria-labelledby="result-meaning-title"
        role="note"
      >
        <span aria-hidden="true">i</span>
        <div>
          <h3 id="result-meaning-title">این نتیجه به چه معناست؟</h3>
          <ul>
            <li>درصد نمایش‌داده‌شده، برآورد احتمالی مدل است؛ نه تشخیص پزشکی.</li>
            <li>
              قرار گرفتن در گروه صفر، سلامت را تضمین نمی‌کند و احتمال بیماری
              را به‌طور قطعی رد نمی‌کند.
            </li>
            <li>
              این مدل بر پایه داده‌های پژوهشی Framingham ساخته شده و برای
              تصمیم‌گیری پزشکی فردی اعتبارسنجی بالینی نشده است.
            </li>
          </ul>
        </div>
      </section>

      <p className="result-model-id">
        شناسه مدل: <bdi className="model-id">{result.model_id}</bdi>
      </p>

      <button
        className="button button-secondary result-reset"
        type="button"
        onClick={onNewPrediction}
      >
        شروع پیش‌بینی جدید
        <span aria-hidden="true">↻</span>
      </button>
    </section>
  );
}
