import { useEffect, useState } from "react";

import { FEATURE_COPY } from "../data/features";
import {
  type FeatureName,
  type ModelInfo,
  type PredictionSchema,
  type RemoteState,
} from "../types";
import "./ProjectOverview.css";

interface ProjectOverviewProps {
  modelState: RemoteState<ModelInfo>;
  schemaState: RemoteState<PredictionSchema>;
  onOpenExecution: () => void;
}

const numberFa = new Intl.NumberFormat("fa-IR");
const decimalFa = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});
const percentFa = new Intl.NumberFormat("fa-IR", {
  style: "percent",
  maximumFractionDigits: 2,
});

const stages = [
  ["stage-1", "انتخاب مسئله و دیتاست", "Problem Definition & Dataset Selection"],
  ["stage-2", "شناخت ویژگی‌های دیتاست", "Dataset Understanding"],
  ["stage-3", "تحلیل اکتشافی داده‌ها", "Exploratory Data Analysis"],
  ["stage-4", "تعیین ورودی‌ها و متغیر هدف", "Feature & Target Definition"],
  ["stage-5", "پاک‌سازی و آماده‌سازی", "Data Preparation"],
  ["stage-6", "تقسیم آموزش و آزمون", "Train-Test Split"],
  ["stage-7", "آموزش و انتخاب مدل", "Model Training & Selection"],
  ["stage-8", "ارزیابی عملکرد مدل", "Model Evaluation"],
  ["stage-9", "کالیبراسیون و آستانه", "Calibration & Threshold"],
  ["stage-10", "ذخیره مدل آموزش‌دیده", "Model Persistence"],
  ["stage-11", "رابط کاربری و API", "Frontend & Backend Integration"],
  ["stage-12", "استقرار و انتشار", "Deployment"],
  ["stage-13", "جمع‌بندی نهایی", "Project Summary"],
] as const;

const featureGroups: Array<{
  title: string;
  names: readonly FeatureName[];
}> = [
  { title: "ویژگی‌های جمعیت‌شناختی", names: ["male", "age", "education"] },
  { title: "سبک زندگی", names: ["currentSmoker", "cigsPerDay"] },
  { title: "سابقه پزشکی", names: ["BPMeds", "prevalentStroke", "prevalentHyp", "diabetes"] },
  { title: "شاخص‌های بالینی و آزمایشگاهی", names: ["totChol", "sysBP", "diaBP", "BMI", "heartRate", "glucose"] },
];

const missingFeatures = [
  ["glucose", "گلوکز", 388, 9.15],
  ["education", "تحصیلات", 105, 2.48],
  ["BPMeds", "داروی فشار خون", 53, 1.25],
  ["totChol", "کلسترول تام", 50, 1.18],
  ["cigsPerDay", "سیگار روزانه", 29, 0.68],
  ["BMI", "شاخص توده بدنی", 19, 0.45],
  ["heartRate", "ضربان قلب", 1, 0.02],
] as const;

const metrics = [
  ["ROC-AUC", "توانایی مرتب‌کردن نمونه‌های مثبت بالاتر از منفی‌ها در آستانه‌های مختلف"],
  ["PR-AUC", "رابطه دقت و حساسیت را برای داده نامتوازن و کلاس مثبت کم‌فراوان خلاصه می‌کند"],
  ["Recall", "سهم موارد مثبت واقعی که مدل شناسایی کرده است"],
  ["Precision", "سهم موارد واقعاً مثبت میان همه پیش‌بینی‌های مثبت"],
  ["Accuracy", "سهم کل پیش‌بینی‌های درست از کل ۸۴۸ آزمون"],
  ["Specificity", "سهم موارد منفی واقعی که به‌درستی منفی تشخیص داده شده‌اند"],
  ["F1", "تعادل بین Precision و Recall"],
  ["Balanced Accuracy", "میانگین Recall و Specificity"],
  ["Brier Score", "خطای مربعی میان احتمال پیش‌بینی‌شده و برچسب واقعی؛ کمتر بهتر است"],
  ["Log Loss", "کیفیت احتمال‌های پیش‌بینی‌شده؛ احتمال مطمئن اشتباه را شدیدتر جریمه می‌کند"],
] as const;

const finalMetrics: Record<string, number> = {
  "ROC-AUC": 0.6969089282056258,
  "PR-AUC": 0.2915268963941748,
  Recall: 0.6356589147286822,
  Precision: 0.2554517133956386,
  Accuracy: 0.6627358490566038,
  Specificity: 0.6675938803894298,
  F1: 0.36444444444444446,
  "Balanced Accuracy": 0.6516263975590559,
  "Brier Score": 0.12134890770309552,
  "Log Loss": 0.39692108018873995,
};

const glossary = [
  ["Dataset", "مجموعه نمونه‌ها و ستون‌های اطلاعاتی"],
  ["Feature", "متغیر ورودی مدل"],
  ["Target", "متغیری که مدل می‌آموزد پیش‌بینی کند"],
  ["Training", "مرحله یادگیری مدل از داده آموزش"],
  ["Testing", "ارزیابی روی داده‌ دیده‌نشده"],
  ["Preprocessing", "تبدیل و آماده‌سازی داده برای مدل"],
  ["Pipeline", "زنجیره مراحلی که پیش‌پردازش و مدل را با هم اجرا می‌کند"],
  ["Data Leakage", "نشت اطلاعات مجموعه آزمون به فرایند آموزش"],
  ["Calibration", "تنظیم کیفیت احتمال‌های خروجی مدل"],
  ["Threshold", "مرز تبدیل احتمال به برچسب نهایی"],
  ["ROC-AUC", "توان مرتب‌کردن مثبت‌ها بالاتر از منفی‌ها"],
  ["PR-AUC", "تعادل Precision و Recall در آستانه‌های مختلف"],
] as const;

function scrollToStage(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function modelMetric(state: RemoteState<ModelInfo>, key: string) {
  if (state.status === "ready") return state.data.research_metrics[key] ?? finalMetrics[key];
  return finalMetrics[key];
}

export default function ProjectOverview({
  modelState,
  onOpenExecution,
}: ProjectOverviewProps) {
  const [activeStage, setActiveStage] = useState("stage-1");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveStage(visible.target.id);
      },
      { rootMargin: "-20% 0px -62% 0px", threshold: [0.05, 0.25, 0.5] },
    );
    stages.forEach(([id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const modelInfo = modelState.status === "ready" ? modelState.data : null;
  const threshold = modelInfo?.threshold ?? 0.15;

  return (
    <div className="presentation" dir="rtl">
      <aside className="stage-rail" aria-label="نوار مسیر پروژه">
        <span className="rail-label">مسیر پروژه</span>
        {stages.map(([id, title], index) => (
          <button
            type="button"
            key={id}
            className={activeStage === id ? "is-active" : ""}
            onClick={() => scrollToStage(id)}
            aria-current={activeStage === id ? "step" : undefined}
          >
            <span>{numberFa.format(index + 1)}</span>
            <small>{title}</small>
          </button>
        ))}
      </aside>

      <main className="presentation-main">
        <section className="project-hero" id="stage-hero" aria-labelledby="project-title">
          <div className="hero-layout">
            <div className="hero-copy">
              <span className="presentation-kicker">ارائه علمی پروژه یادگیری ماشین</span>
              <h1 id="project-title">پیش‌بینی احتمال ابتلا به بیماری عروق کرونر قلب در ۱۰ سال آینده</h1>
              <p className="hero-subtitle">
                از تحلیل داده‌های مطالعه Framingham تا آموزش مدل و ساخت سامانه پیش‌بینی آنلاین
              </p>
              <p className="hero-text">
                بیماری عروق کرونر قلب یکی از مهم‌ترین مسائل مرتبط با سلامت عمومی است.
                در این پروژه تلاش کردیم با استفاده از داده‌های سلامت افراد و روش‌های یادگیری ماشین،
                مدلی برای پیش‌بینی احتمال ثبت رخداد بیماری عروق کرونر قلب طی ۱۰ سال آینده طراحی کنیم.
                ابتدا مسئله و دیتاست را مشخص کردیم، داده‌ها را بررسی و آماده ساختیم، مدل را آموزش و ارزیابی کردیم
                و در نهایت مدل آموزش‌دیده را از طریق یک سامانه آنلاین در اختیار قرار دادیم.
              </p>
              <div className="hero-actions">
                <button type="button" className="button button-primary" onClick={() => scrollToStage("stage-1")}>
                  مشاهده مراحل اجرا <span aria-hidden="true">↓</span>
                </button>
                <button type="button" className="button button-secondary" onClick={onOpenExecution}>
                  رفتن به صفحه اجرای مدل <span aria-hidden="true">←</span>
                </button>
              </div>
            </div>
            <div className="hero-diagram" aria-label="روند کلی پروژه">
              <div><span>۱</span><strong>داده سلامت</strong><small>Framingham</small></div>
              <i>→</i>
              <div><span>۲</span><strong>یادگیری ماشین</strong><small>مدل کالیبره‌شده</small></div>
              <i>→</i>
              <div><span>۳</span><strong>پیش‌بینی</strong><small>احتمال و برچسب</small></div>
            </div>
          </div>

          <div className="overview-strip" aria-label="نمای کلی پروژه">
            <article><span>دیتاست</span><strong>Framingham</strong></article>
            <article><span>نمونه‌ها</span><strong dir="ltr">4,240</strong></article>
            <article><span>ستون‌ها</span><strong dir="ltr">16</strong></article>
            <article><span>ویژگی ورودی</span><strong dir="ltr">15</strong></article>
            <article><span>متغیر هدف</span><strong dir="ltr">TenYearCHD</strong></article>
            <article><span>مسئله</span><strong>طبقه‌بندی دودویی</strong></article>
            <article><span>مدل نهایی</span><strong>{modelInfo?.model_type ?? "CalibratedClassifierCV"}</strong></article>
            <article><span>آستانه</span><strong dir="ltr">{decimalFa.format(threshold)}</strong></article>
          </div>
        </section>

        <section className="story-section" id="stage-1" aria-labelledby="stage-1-title">
          <div className="stage-heading">
            <span className="stage-index">۰۱</span>
            <div><p>مرحله اول</p><h2 id="stage-1-title">انتخاب موضوع و دیتاست مناسب</h2><small dir="ltr">Problem Definition &amp; Dataset Selection</small></div>
          </div>
          <div className="story-grid">
            <article className="story-copy">
              <h3>چرا این مسئله را انتخاب کردیم؟</h3>
              <p>
                در ابتدای پروژه، به دنبال انتخاب یک مسئله واقعی در حوزه سلامت بودیم که بتوان با استفاده از روش‌های یادگیری ماشین آن را بررسی کرد.
                بیماری عروق کرونر قلب به‌دلیل اهمیت آن در سلامت عمومی، موضوع مناسبی بود و هدف ما پیش‌بینی احتمال ثبت رخداد آن طی بازه ده‌ساله بود.
              </p>
              <h3>چرا به دیتاست نیاز داشتیم؟</h3>
              <p>
                برای آموزش یک مدل، مجموعه‌ای از داده‌های واقعی با اطلاعات ورودی و وضعیت ثبت‌شده هدف لازم بود.
                این دیتاست باید اطلاعات مناسب سلامت و یک متغیر هدف مشخص برای مسئله طبقه‌بندی ارائه می‌کرد.
              </p>
            </article>
            <div className="dataset-card">
              <span>نام مجموعه داده</span>
              <strong>Framingham Heart Study Dataset</strong>
              <dl>
                <div><dt>نمونه</dt><dd dir="ltr">4,240</dd></div>
                <div><dt>ستون</dt><dd dir="ltr">16</dd></div>
                <div><dt>ورودی</dt><dd dir="ltr">15</dd></div>
                <div><dt>هدف</dt><dd dir="ltr">1</dd></div>
              </dl>
            </div>
          </div>
          <h3 className="subsection-title">پنج دلیل انتخاب دیتاست Framingham</h3>
          <ol className="reason-list">
            <li><strong>ارتباط مستقیم با مسئله</strong><p>داده‌ها اطلاعات مرتبط با وضعیت سلامت و عوامل خطر بیماری‌های قلبی دارند.</p></li>
            <li><strong>متغیر هدف مشخص</strong><p>ستون TenYearCHD وضعیت ثبت رخداد بیماری را در بازه ده‌ساله نشان می‌دهد.</p></li>
            <li><strong>تنوع ویژگی‌ها</strong><p>اطلاعات جمعیت‌شناختی، سبک زندگی، سابقه پزشکی و شاخص‌های بالینی در یک مجموعه قرار دارند.</p></li>
            <li><strong>تعداد مناسب نمونه</strong><p>۴٬۲۴۰ نمونه امکان تحلیل، آموزش و ارزیابی آموزشی را فراهم می‌کند.</p></li>
            <li><strong>امکان اجرای فرایند کامل</strong><p>ساختار آن برای EDA، آماده‌سازی، آموزش، ارزیابی و پیش‌بینی مناسب است.</p></li>
          </ol>
          <div className="source-links">
            <a href="https://pengdsci.github.io/datasets/FraminghamHeartStudy/FraminghamHeartStudy.csv" target="_blank" rel="noreferrer">فایل عمومی بازنشرشده CSV ↗</a>
            <a href="https://pengdsci.github.io/datasets/FraminghamHeartStudy/FraminghamHeartStudy-description.pdf" target="_blank" rel="noreferrer">مستندات مجموعه داده ↗</a>
            <a href="https://www.framinghamheartstudy.org/" target="_blank" rel="noreferrer">وب‌سایت رسمی مطالعه Framingham ↗</a>
          </div>
          <p className="scientific-note">
            نسخه پروژه، یک نسخه عمومی بازنشرشده از دیتاست Framingham است. منشأ اولیه نسخه، شماره انتشار و مجوز دقیق آن در مخزن فعلی مستند نشده؛ بنابراین نباید آن را بدون مدرک، فایل رسمی خام مطالعه معرفی کرد.
          </p>
          <div className="data-preview" aria-label="پیش‌نمایش ساختاری دیتاست">
            <div className="preview-header"><strong>پیش‌نمایش ستون‌ها</strong><span>نمای ساختاری؛ به‌جای داده نمونه فردی</span></div>
            <div className="preview-row preview-columns">
              {["male","age","education","currentSmoker","sysBP","glucose","TenYearCHD"].map((name) => <code dir="ltr" key={name}>{name}</code>)}
            </div>
            <div className="preview-row preview-placeholder">
              {["0/1","عدد","1–4","0/1","عدد","عدد","0/1"].map((value, index) => <span key={index}>{value}</span>)}
            </div>
          </div>
        </section>

        <section className="story-section" id="stage-2" aria-labelledby="stage-2-title">
          <div className="stage-heading">
            <span className="stage-index">۰۲</span>
            <div><p>مرحله دوم</p><h2 id="stage-2-title">بررسی ساختار و ویژگی‌های داده‌ها</h2><small dir="ltr">Dataset Understanding &amp; Feature Exploration</small></div>
          </div>
          <p className="lead">
            پس از دریافت دیتاست، ابتدا ساختار آن را بررسی کردیم تا بدانیم هر ستون چه مفهومی دارد و کدام ستون‌ها ورودی مدل خواهند بود.
            این مرحله قبل از آموزش مدل اهمیت داشت، زیرا کیفیت و معنای هر ویژگی را روشن می‌کند.
          </p>
          <div className="feature-groups">
            {featureGroups.map((group) => (
              <article key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.names.map((name) => (
                    <li key={name}>
                      <strong>{FEATURE_COPY[name].label}</strong>
                      <code dir="ltr">{name}</code>
                      <span>{FEATURE_COPY[name].description}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="story-summary">پس از شناخت ویژگی‌ها، مشخص شد که این ۱۵ ورودی باید برای یادگیری الگوهای ستون هدف TenYearCHD استفاده شوند.</p>
        </section>

        <section className="story-section" id="stage-3" aria-labelledby="stage-3-title">
          <div className="stage-heading">
            <span className="stage-index">۰۳</span>
            <div><p>مرحله سوم</p><h2 id="stage-3-title">تحلیل و بررسی اولیه داده‌ها</h2><small dir="ltr">Exploratory Data Analysis</small></div>
          </div>
          <p className="lead">
            پیش از آموزش مدل، تعداد نمونه‌ها، مقادیر گمشده، توزیع هدف، همبستگی، هم‌خطی و تفاوت آماری ویژگی‌ها بررسی شدند
            تا مشکلات احتمالی کیفیت داده پیش از ساخت مدل مشخص شود.
          </p>
          <div className="eda-facts">
            <article><strong dir="ltr">4,240</strong><span>نمونه کل</span></article>
            <article><strong dir="ltr">3,596</strong><span>کلاس صفر؛ ۸۴٫۸۱٪</span></article>
            <article><strong dir="ltr">644</strong><span>کلاس یک؛ ۱۵٫۱۹٪</span></article>
            <article><strong dir="ltr">645</strong><span>مقدار گمشده در ۷ ویژگی</span></article>
          </div>
          <div className="methods-row">
            {["آمار توصیفی","بررسی IQR و پرت‌ها","همبستگی اسپیرمن","VIF","Mann–Whitney U","Chi-square","Fisher Exact","Benjamini–Hochberg"].map((method) => <span key={method}>{method}</span>)}
          </div>
          <div className="figure-grid">
            <figure>
              <img src="/figures/eda_outputs_missing_data_pattern.png" alt="الگوی مقادیر گمشده در دیتاست" loading="lazy" />
              <figcaption><strong>الگوی مقادیر گمشده</strong><span>مقدارهای گمشده در هفت ویژگی گزارش شده‌اند؛ جایگزینی گسترده ردیف‌ها انجام نشد.</span></figcaption>
            </figure>
            <figure>
              <img src="/figures/eda_outputs_spearman_correlation.png" alt="ماتریس همبستگی اسپیرمن" loading="lazy" />
              <figcaption><strong>همبستگی اسپیرمن</strong><span>این نمودار روابط آماری را نشان می‌دهد، نه علیت یا توان قطعی پیش‌بینی.</span></figcaption>
            </figure>
          </div>
          <div className="target-chart">
            <h3>توزیع متغیر هدف TenYearCHD</h3>
            <div className="target-bar" aria-label="کلاس صفر ۸۴٫۸۱ درصد؛ کلاس یک ۱۵٫۱۹ درصد"><span className="zero" /><span className="one" /></div>
            <div className="target-legend"><span><i />کلاس صفر: ۳٬۵۹۶ نمونه</span><span><i />کلاس یک: ۶۴۴ نمونه</span></div>
            <p>عدم‌توازن کلاس‌ها یعنی معیارهای Accuracy، Recall، Precision و PR-AUC باید کنار هم تفسیر شوند.</p>
          </div>
          <div className="missing-chart">
            <h3>درصد مقادیر گمشده در ویژگی‌های دارای نقص</h3>
            {missingFeatures.map(([, label, count, percent]) => (
              <div className="missing-row" key={label}>
                <span>{label}</span><div><i style={{ width: `${percent / 9.15 * 100}%` }} /></div>
                <strong dir="ltr">{percentFa.format(percent / 100)}</strong><small>{numberFa.format(count)} مورد</small>
              </div>
            ))}
          </div>
        </section>

        <section className="story-section" id="stage-4" aria-labelledby="stage-4-title">
          <div className="stage-heading">
            <span className="stage-index">۰۴</span>
            <div><p>مرحله چهارم</p><h2 id="stage-4-title">تعیین ویژگی‌های ورودی و متغیر هدف</h2><small dir="ltr">Feature Selection &amp; Target Definition</small></div>
          </div>
          <div className="feature-target-flow">
            <div><span>X</span><strong>۱۵ ویژگی ورودی</strong><small>اطلاعات جمعیت‌شناختی، زندگی، پزشکی و بالینی</small></div>
            <i>→</i>
            <div className="model-node"><span>ML</span><strong>مدل یادگیری ماشین</strong><small>یادگیری الگوی X نسبت به y</small></div>
            <i>→</i>
            <div><span>y</span><strong dir="ltr">TenYearCHD</strong><small>متغیر هدف دودویی</small></div>
          </div>
          <div className="target-definitions">
            <article><strong dir="ltr">0</strong><p>رخداد بیماری در بازه ده‌ساله در داده تاریخی ثبت نشده است.</p></article>
            <article><strong dir="ltr">1</strong><p>رخداد بیماری در بازه ده‌ساله در داده تاریخی ثبت شده است.</p></article>
          </div>
          <p className="scientific-note">ستون هدف هنگام آموزش برای یادگیری مدل استفاده می‌شود، اما کاربر هنگام اجرای سامانه نیازی به وارد کردن TenYearCHD ندارد.</p>
        </section>

        <section className="story-section" id="stage-5" aria-labelledby="stage-5-title">
          <div className="stage-heading">
            <span className="stage-index">۰۵</span>
            <div><p>مرحله پنجم</p><h2 id="stage-5-title">پاک‌سازی و آماده‌سازی داده‌ها</h2><small dir="ltr">Data Cleaning &amp; Preparation</small></div>
          </div>
          <p className="lead">پس از تعیین ورودی‌ها، داده‌ها در یک Pipeline برای جایگذاری مقدار گمشده و تبدیل ویژگی‌ها آماده شدند.</p>
          <div className="pipeline-diagram">
            <div><strong>۸ ویژگی پیوسته</strong><span>میانه + StandardScaler</span></div><i>→</i>
            <div><strong>۶ ویژگی دودویی</strong><span>پرتکرارترین مقدار</span></div><i>→</i>
            <div><strong>education</strong><span>پرتکرارترین مقدار + One-Hot Encoding</span></div><i>→</i>
            <div><strong>Logistic Regression</strong><span>طبقه‌بندی دودویی پایه</span></div>
          </div>
          <div className="two-column-copy">
            <article><h3>داده‌های گمشده</h3><p>ویژگی‌های پیوسته با میانه و ویژگی‌های دودویی یا education با پرتکرارترین مقدار جای‌گذاری شدند. هیچ ردیفی صرفاً به دلیل داده پرت حذف نشد.</p></article>
            <article><h3>جلوگیری از نشت داده</h3><p>جایگذاری، مقیاس‌بندی و کدگذاری در Pipeline قرار گرفته‌اند؛ بنابراین این عملیات در هر Fold فقط از داده آموزش همان Fold یاد گرفته می‌شود.</p></article>
          </div>
          <p className="scientific-note">کد آموزش خام در مخزن فعلی موجود نیست؛ جزئیات Pipeline بالا از مدل ذخیره‌شده و Technical Audit تأیید شده‌اند.</p>
        </section>

        <section className="story-section" id="stage-6" aria-labelledby="stage-6-title">
          <div className="stage-heading">
            <span className="stage-index">۰۶</span>
            <div><p>مرحله ششم</p><h2 id="stage-6-title">تقسیم داده‌ها برای آموزش و آزمون</h2><small dir="ltr">Train-Test Split</small></div>
          </div>
          <p className="lead">
            برای بررسی تعمیم‌پذیری، داده‌ها به مجموعه آموزش و آزمون تفکیک شدند تا عملکرد نهایی روی نمونه‌هایی سنجیده شود که هنگام آموزش استفاده نشده‌اند.
          </p>
          <div className="split-visual">
            <div className="split-train"><strong dir="ltr">80% · 3,392</strong><span>مجموعه آموزش</span></div>
            <div className="split-test"><strong dir="ltr">20% · 848</strong><span>مجموعه آزمون</span></div>
          </div>
          <div className="fact-grid">
            <article><span>روش تقسیم</span><strong>Stratified Train-Test Split</strong></article>
            <article><span>Random State</span><strong dir="ltr">42</strong></article>
            <article><span>اعتبارسنجی متقاطع</span><strong>Stratified 5-Fold طبق گزارش پژوهش</strong></article>
            <article><span>Out-of-Fold Prediction</span><strong>برای انتخاب آستانه استفاده شد</strong></article>
          </div>
          <p className="scientific-note">گزارش پروژه ذکر می‌کند داده آزمون در EDA اولیه نیز مشاهده شده است؛ بنابراین استقلال کامل تحلیل اکتشافی از مجموعه آزمون در بازتولید فعلی مشخص نیست.</p>
        </section>

        <section className="story-section" id="stage-7" aria-labelledby="stage-7-title">
          <div className="stage-heading">
            <span className="stage-index">۰۷</span>
            <div><p>مرحله هفتم</p><h2 id="stage-7-title">آموزش و انتخاب مدل یادگیری ماشین</h2><small dir="ltr">Model Training &amp; Selection</small></div>
          </div>
          <p className="lead">
            در ابتدا رگرسیون لجستیک، Random Forest و HistGradientBoosting بررسی شدند.
            مقایسه با اعتبارسنجی متقاطع طبقه‌بندی‌شده پنج‌Fold انجام شد و معیارهای اصلی شامل PR-AUC، ROC-AUC، Recall، Precision و F1 بودند.
          </p>
          <div className="model-comparison">
            <article><span>Logistic Regression</span><strong>انتخاب نهایی میان‌مرحله‌ای</strong><small>PR-AUC: ۰٫۳۵۷۹ · ROC-AUC: ۰٫۷۳۱۲</small></article>
            <article><span>Random Forest</span><strong>بررسی‌شده</strong><small>۵۰۰ درخت · class_weight balanced_subsample</small></article>
            <article><span>HistGradientBoosting</span><strong>بررسی‌شده</strong><small>۲۰۰ تکرار · نرخ یادگیری ۰٫۰۵</small></article>
          </div>
          <p>
            برای رگرسیون لجستیک، پارامتر C با GridSearchCV و معیار Average Precision تنظیم شد.
            بهترین مقدار گزارش‌شده C = ۰٫۰۱ بود. این رگرسیون به‌عنوان طبقه‌بند پایه وارد فرایند کالیبراسیون شد.
          </p>
          <div className="calibration-flow">
            <div><strong>طبقه‌بند پایه</strong><span>Logistic Regression</span></div>
            <i>→</i>
            <div><strong>روش کالیبراسیون</strong><span dir="ltr">Sigmoid</span></div>
            <i>→</i>
            <div className="selected-model"><strong>مدل نهایی ذخیره‌شده</strong><span dir="ltr">CalibratedClassifierCV</span></div>
          </div>
          <p className="scientific-note">
            CalibratedClassifierCV یک کالیبراسیون روی خروجی طبقه‌بند آموزش‌دیده اعمال می‌کند؛ آن را با الگوریتم پایه اشتباه نگیرند.
            پایه قابل‌بررسی مدل ذخیره‌شده Logistic Regression و روش کالیبراسیون sigmoid است.
          </p>
        </section>

        <section className="story-section" id="stage-8" aria-labelledby="stage-8-title">
          <div className="stage-heading">
            <span className="stage-index">۰۸</span>
            <div><p>مرحله هشتم</p><h2 id="stage-8-title">ارزیابی و سنجش عملکرد مدل</h2><small dir="ltr">Model Evaluation</small></div>
          </div>
          <p className="lead">
            چون توزیع کلاس‌ها نامتوازن است، Accuracy به‌تنهایی معیار کافی نیست.
            برای ارزیابی نهایی از مجموعه آزمون ۸۴۸تایی و معیارهای رتبه‌بندی، طبقه‌بندی و کیفیت احتمال استفاده شد.
          </p>
          <div className="metrics-grid">
            {metrics.map(([key, description]) => {
              const value = modelMetric(modelState, key);
              const isLoss = key === "Brier Score" || key === "Log Loss";
              const isPercent = ["Recall","Precision","Accuracy","Specificity","F1","Balanced Accuracy"].includes(key);
              return (
                <article key={key}>
                  <div><span>{key}</span><strong dir="ltr">{isPercent ? percentFa.format(value) : decimalFa.format(value)}</strong></div>
                  <p>{description}</p>
                  <div className="metric-track"><i className={isLoss ? "loss" : ""} style={{ width: `${isLoss ? Math.min(value * 100, 100) : Math.min(value * 100, 100)}%` }} /></div>
                </article>
              );
            })}
          </div>
          <div className="confusion-layout">
            <div className="confusion-grid" aria-label="ماتریس خطای مجموعه آزمون">
              <span>TN<br /><strong>480</strong></span><span>FP<br /><strong>239</strong></span>
              <span>FN<br /><strong>47</strong></span><span>TP<br /><strong>82</strong></span>
            </div>
            <div className="confusion-copy">
              <h3>ماتریس خطای آزمون نهایی</h3>
              <p>از ۱۲۹ مورد مثبت واقعی، ۸۲ مورد درست و ۴۷ مورد جاافتاده‌اند. در میان ۷۱۹ مورد منفی واقعی، 480 مورد درست و 239 مورد مثبت کاذب‌اند.</p>
              <p>این عملکرد متوسط و Precision محدود را نشان می‌دهد؛ این اعداد اعتبار بالینی یا تعمیم به جمعیت‌های دیگر را اثبات نمی‌کنند.</p>
            </div>
          </div>
          <div className="figure-grid evaluation-figures">
            <figure>
              <img src="/figures/model_outputs_final_test_calibration.png" alt="منحنی کالیبراسیون مدل روی مجموعه آزمون" loading="lazy" />
              <figcaption><strong>کالیبراسیون مجموعه آزمون</strong><span>کیفیت همسویی احتمال پیش‌بینی‌شده با فراوانی مشاهده‌شده را نشان می‌دهد.</span></figcaption>
            </figure>
            <figure>
              <img src="/figures/model_outputs_test_permutation_importance.png" alt="اهمیت جایگشتی ویژگی‌ها روی مجموعه آزمون" loading="lazy" />
              <figcaption><strong>اهمیت جایگشتی</strong><span>این نمودار وابسته‌پذیری خروجی به ویژگی‌ها را بررسی می‌کند؛ رابطه علّی نیست.</span></figcaption>
            </figure>
          </div>
        </section>

        <section className="story-section" id="stage-9" aria-labelledby="stage-9-title">
          <div className="stage-heading">
            <span className="stage-index">۰۹</span>
            <div><p>مرحله نهم</p><h2 id="stage-9-title">کالیبراسیون احتمال و تعیین آستانه تصمیم</h2><small dir="ltr">Probability Calibration &amp; Threshold Selection</small></div>
          </div>
          <p className="lead">
            مدل ابتدا احتمال تعلق به کلاس مثبت را محاسبه می‌کند. کالیبراسیون کیفیت این احتمال را تنظیم می‌کند و آستانه آن را به برچسب نهایی تبدیل می‌کند.
          </p>
          <div className="threshold-scale">
            <span className="below">احتمال کمتر از آستانه<small>کلاس ۰</small></span>
            <strong dir="ltr">0.15</strong>
            <span className="above">احتمال ≥ آستانه<small>کلاس ۱</small></span>
          </div>
          <code className="decision-rule" dir="ltr">classification = probability_class_1 &gt;= 0.15</code>
          <div className="two-column-copy">
            <article><h3>کالیبراسیون Sigmoid</h3><p>در مقایسه‌های ثبت‌شده، کالیبراسیون sigmoid کیفیت Brier Score و Log Loss را نسبت به خروجی بدون کالیبراسیون کاهش داد. انتخاب نهایی بر اساس ساختار model artifact و گزارش است.</p></article>
            <article><h3>انتخاب آستانه</h3><p>گزارش می‌گوید آستانه روی احتمال‌های کالیبره‌شده OOF و با بیشینه‌کردن Balanced Accuracy انتخاب شده است. مقدار ۰٫۱۵ بیشترین Balanced Accuracy OOF را در جدول آستانه‌ها داشته است.</p></article>
          </div>
          <p className="medical-warning">کاهش آستانه می‌تواند Recall را افزایش دهد اما مثبت‌های کاذب را هم افزایش می‌دهد. آستانه ۰٫۱۵ پژوهشی است و توصیه یا تشخیص پزشکی محسوب نمی‌شود.</p>
        </section>

        <section className="story-section" id="stage-10" aria-labelledby="stage-10-title">
          <div className="stage-heading">
            <span className="stage-index">۱۰</span>
            <div><p>مرحله دهم</p><h2 id="stage-10-title">ذخیره مدل برای استفاده مجدد</h2><small dir="ltr">Model Persistence</small></div>
          </div>
          <p className="lead">
            پس از تکمیل آموزش و ارزیابی، مدل نهایی ذخیره شد تا برای پیش‌بینی‌های آینده دوباره آموزش داده نشود.
            Backend هنگام راه‌اندازی برنامه این فایل را یک بار بارگذاری می‌کند.
          </p>
          <div className="artifact-card">
            <span>فایل مدل واقعی</span>
            <code dir="ltr">07_reproducibility/final_calibrated_model.joblib</code>
            <dl>
              <div><dt>نوع</dt><dd dir="ltr">CalibratedClassifierCV</dd></div>
              <div><dt>کالیبراسیون</dt><dd dir="ltr">sigmoid</dd></div>
              <div><dt>آستانه</dt><dd dir="ltr">0.15</dd></div>
              <div><dt>تعداد ویژگی</dt><dd dir="ltr">15</dd></div>
            </dl>
          </div>
          <p>مدل و فراداده در startup Backend بارگذاری می‌شوند؛ ساختار ویژگی‌ها، کلاس‌ها و فراخوانی <code dir="ltr">predict_proba</code> اعتبارسنجی می‌شود. هر درخواست فقط استنتاج انجام می‌دهد و مدل را دوباره آموزش نمی‌دهد.</p>
        </section>

        <section className="story-section" id="stage-11" aria-labelledby="stage-11-title">
          <div className="stage-heading">
            <span className="stage-index">۱۱</span>
            <div><p>مرحله یازدهم</p><h2 id="stage-11-title">ساخت سامانه و اتصال مدل به رابط کاربری</h2><small dir="ltr">Frontend &amp; Backend Integration</small></div>
          </div>
          <p className="lead">
            برای فراهم‌کردن امکان استفاده، رابط React فرم ۱۵ ورودی را نمایش داد و اطلاعات را به Backend ارسال کرد.
            FastAPI ورودی را اعتبارسنجی، مدل را اجرا و احتمال دو کلاس و برچسب آستانه‌ای را بازگرداند.
          </p>
          <div className="integration-flow">
            <span>کاربر</span><i>→</i><span>فرم ورودی</span><i>→</i><span>React + TypeScript</span><i>→</i><span>FastAPI</span><i>→</i><span>مدل joblib</span><i>→</i><span>احتمال و برچسب</span>
          </div>
          <div className="tech-stack">
            <span><strong>Frontend</strong> React + TypeScript</span>
            <span><strong>Backend</strong> Python + FastAPI</span>
            <span><strong>Model</strong> scikit-learn</span>
            <span><strong>ارتباط</strong> HTTP API</span>
          </div>
          <div className="endpoint-grid">
            <code dir="ltr">GET /health</code><code dir="ltr">GET /api/v1/model/info</code>
            <code dir="ltr">GET /api/v1/predict/schema</code><code dir="ltr">POST /api/v1/predict</code>
          </div>
        </section>

        <section className="story-section" id="stage-12" aria-labelledby="stage-12-title">
          <div className="stage-heading">
            <span className="stage-index">۱۲</span>
            <div><p>مرحله دوازدهم</p><h2 id="stage-12-title">استقرار و انتشار سامانه</h2><small dir="ltr">Deployment</small></div>
          </div>
          <p className="lead">
            سامانه روی سرور اینترنتی مستقر شده است تا کاربران بدون اجرای کد Python به رابط وب و API دسترسی داشته باشند.
          </p>
          <a className="domain-link" href="https://dataset.hushayar.ir" target="_blank" rel="noreferrer" dir="ltr">https://dataset.hushayar.ir ↗</a>
          <div className="deployment-flow">
            <span>مرورگر کاربر</span><i>→</i><span>HTTPS</span><i>→</i><span>Nginx</span><i>→</i>
            <span>Frontend و مسیر API</span><i>→</i><span>Backend؛ پورت داخلی 8001</span><i>→</i><span>مدل ذخیره‌شده</span>
          </div>
          <dl className="deployment-facts">
            <div><dt>دامنه</dt><dd dir="ltr">dataset.hushayar.ir</dd></div>
            <div><dt>ارتباط امن</dt><dd dir="ltr">HTTPS</dd></div>
            <div><dt>وب‌سرور</dt><dd>Nginx</dd></div>
            <div><dt>Backend</dt><dd dir="ltr">FastAPI + Uvicorn</dd></div>
            <div><dt>مدیریت سرویس</dt><dd dir="ltr">systemd</dd></div>
            <div><dt>پورت داخلی</dt><dd dir="ltr">8001</dd></div>
          </dl>
          <p className="scientific-note">
            این سامانه روی زیرساخت جداگانه‌ای از سرویس‌های پروژه هوشیار اجرا شده است.
            فایل تنظیمات استقرار، نسخه دقیق Ubuntu و ساختار systemd در مخزن فعلی وجود ندارد؛ بنابراین پیکربندی سرور فقط از اطلاعات اعلام‌شده برای استقرار و پاسخ زنده دامنه ثبت شده است.
          </p>
        </section>

        <section className="story-section" id="stage-13" aria-labelledby="stage-13-title">
          <div className="stage-heading">
            <span className="stage-index">۱۳</span>
            <div><p>مرحله پایانی</p><h2 id="stage-13-title">از انتخاب دیتاست تا ساخت سامانه آنلاین</h2><small dir="ltr">Project Summary</small></div>
          </div>
          <ol className="final-timeline">
            {[
              "انتخاب مسئله","انتخاب دیتاست Framingham","شناخت ویژگی‌ها","تحلیل اکتشافی",
              "تعیین X و y","پاک‌سازی و آماده‌سازی","تقسیم آموزش و آزمون","آموزش و انتخاب مدل",
              "ارزیابی مدل","کالیبراسیون و آستانه","ذخیره مدل","رابط کاربری و API","استقرار آنلاین",
            ].map((title, index) => (
              <li key={title}><span>{numberFa.format(index + 1)}</span><strong>{title}</strong></li>
            ))}
          </ol>
          <div className="summary-copy">
            <p>
              در این پروژه، مسیر کامل اجرای یک پروژه یادگیری ماشین را طی کردیم؛ از انتخاب مسئله و دیتاست مناسب تا تحلیل و آماده‌سازی داده‌ها،
              آموزش و ارزیابی مدل و در نهایت ساخت یک سامانه آنلاین.
              این تجربه نشان داد که پروژه یادگیری ماشین فقط به انتخاب الگوریتم محدود نیست، بلکه مجموعه‌ای از مراحل علمی، آماری، نرم‌افزاری و استقرار است.
            </p>
            <button type="button" className="button button-primary" onClick={onOpenExecution}>رفتن به صفحه اجرای مدل ←</button>
          </div>
        </section>

        <section className="story-section limitations-section" aria-labelledby="limitations-title">
          <div className="stage-heading">
            <span className="stage-index">!</span>
            <div><p>محدودیت‌های علمی</p><h2 id="limitations-title">محدودیت‌ها و ملاحظات پروژه</h2></div>
          </div>
          <ul className="limitations-list">
            <li>داده‌های استفاده‌شده تاریخی و مربوط به نسخه پردازش‌شده دیتاست هستند.</li>
            <li>کیفیت و توزیع داده‌های ورودی بر عملکرد مدل تأثیرگذار است.</li>
            <li>عدم‌توازن کلاس‌ها بر تفسیر معیارهای ارزیابی اثر دارد.</li>
            <li>ارزیابی داخلی به‌تنهایی عملکرد مدل در جمعیت‌های دیگر را اثبات نمی‌کند.</li>
            <li>اعتبارسنجی خارجی و بالینی مستقل برای استفاده پزشکی انجام نشده است.</li>
            <li>خروجی مدل تشخیص پزشکی نیست و جایگزین نظر پزشک نمی‌شود.</li>
          </ul>
          <p className="limitations-final">
            این پروژه با هدف آموزشی و پژوهشی انجام شده است و نشان می‌دهد چگونه می‌توان از داده‌های سلامت و الگوریتم‌های یادگیری ماشین
            برای طراحی یک سامانه پیش‌بینی استفاده کرد. خروجی مدل نباید به‌عنوان تشخیص قطعی بیماری یا مبنای تصمیم‌گیری درمانی استفاده شود.
          </p>
        </section>

        <section className="story-section glossary-section" aria-labelledby="glossary-title">
          <div className="stage-heading">
            <span className="stage-index">واژه</span>
            <div><p>مرجع کوتاه</p><h2 id="glossary-title">واژه‌نامه تخصصی</h2></div>
          </div>
          <dl className="glossary-grid">
            {glossary.map(([term, definition]) => (
              <div key={term}><dt dir="ltr">{term}</dt><dd>{definition}</dd></div>
            ))}
          </dl>
        </section>

      </main>
    </div>
  );
}
