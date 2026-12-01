import { useEffect, useState } from "react";

import {
  getApiErrorMessage,
  getModelInfo,
  getPredictionSchema,
  predict,
} from "./api/client";
import ModelInfoCard from "./components/ModelInfoCard";
import LimitationsSection from "./components/LimitationsSection";
import ProjectOverview from "./components/ProjectOverview";
import PredictionForm from "./components/PredictionForm";
import PredictionResult from "./components/PredictionResult";
import SiteHeader from "./components/SiteHeader";
import type { AppPage } from "./components/SiteHeader";
import type {
  ModelInfo,
  PredictionInput,
  PredictionResult as PredictionResultData,
  PredictionSchema,
  RemoteState,
} from "./types";

function sameOrder(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((feature, index) => feature === right[index]);
}

export default function App() {
  const [schemaState, setSchemaState] = useState<RemoteState<PredictionSchema>>({
    status: "loading",
  });
  const [modelState, setModelState] = useState<RemoteState<ModelInfo>>({
    status: "loading",
  });
  const [result, setResult] = useState<PredictionResultData | null>(null);
  const [reloadCounter, setReloadCounter] = useState(0);
  const [formKey, setFormKey] = useState(0);
  const [activePage, setActivePage] = useState<AppPage>(() =>
    window.location.hash === "#execution" ? "execution" : "overview",
  );

  useEffect(() => {
    function syncPageWithHash() {
      setActivePage(
        window.location.hash === "#execution" ? "execution" : "overview",
      );
    }

    window.addEventListener("hashchange", syncPageWithHash);
    return () => window.removeEventListener("hashchange", syncPageWithHash);
  }, []);

  function navigatePage(page: AppPage) {
    setActivePage(page);
    window.history.pushState(
      null,
      "",
      page === "execution" ? "#execution" : "#overview",
    );
    document.documentElement.scrollTop = 0;
  }

  useEffect(() => {
    let active = true;
    setSchemaState({ status: "loading" });
    setModelState({ status: "loading" });

    void Promise.allSettled([getPredictionSchema(), getModelInfo()]).then(
      ([schemaResult, modelResult]) => {
        if (!active) return;

        if (schemaResult.status === "fulfilled") {
          setSchemaState({ status: "ready", data: schemaResult.value });
        } else {
          setSchemaState({
            status: "error",
            message: getApiErrorMessage(schemaResult.reason),
          });
        }

        if (modelResult.status === "fulfilled") {
          if (
            schemaResult.status === "fulfilled" &&
            !sameOrder(
              schemaResult.value.feature_order,
              modelResult.value.feature_names,
            )
          ) {
            setModelState({
              status: "error",
              message: "فهرست ویژگی‌های مدل با طرح ورودی API مطابقت ندارد.",
            });
          } else {
            setModelState({ status: "ready", data: modelResult.value });
          }
        } else {
          setModelState({
            status: "error",
            message: getApiErrorMessage(modelResult.reason),
          });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [reloadCounter]);

  async function handlePrediction(
    input: PredictionInput,
  ): Promise<PredictionResultData> {
    setResult(null);
    const predictionResult = await predict(input);
    setResult(predictionResult);
    return predictionResult;
  }

  function clearResult() {
    setResult(null);
  }

  function startNewPrediction() {
    setResult(null);
    setFormKey((current) => current + 1);
    document.getElementById("prediction")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function retryMetadata() {
    setReloadCounter((current) => current + 1);
  }

  return (
    <div id="top" className="app-shell">
      <SiteHeader activePage={activePage} onNavigate={navigatePage} />

      <main className="shell">
        {activePage === "overview" ? (
          <ProjectOverview
            modelState={modelState}
            schemaState={schemaState}
            onOpenExecution={() => navigatePage("execution")}
          />
        ) : (
          <ExecutionPage
            schemaState={schemaState}
            modelState={modelState}
            result={result}
            formKey={formKey}
            onPrediction={handlePrediction}
            onFormChange={clearResult}
            onNewPrediction={startNewPrediction}
            onRetryMetadata={retryMetadata}
          />
        )}
      </main>

    </div>
  );
}

interface ExecutionPageProps {
  schemaState: RemoteState<PredictionSchema>;
  modelState: RemoteState<ModelInfo>;
  result: PredictionResultData | null;
  formKey: number;
  onPrediction: (input: PredictionInput) => Promise<PredictionResultData>;
  onFormChange: () => void;
  onNewPrediction: () => void;
  onRetryMetadata: () => void;
}

function ExecutionPage({
  schemaState,
  modelState,
  result,
  formKey,
  onPrediction,
  onFormChange,
  onNewPrediction,
  onRetryMetadata,
}: ExecutionPageProps) {
  return (
    <>
      <section className="intro-section" aria-labelledby="page-title">
        <div className="intro-copy">
          <span className="intro-kicker">
            <span className="kicker-dot" aria-hidden="true" />
            محیط پژوهشی
          </span>
          <h1 id="page-title">
            پیش‌بینی پژوهشی
            <br />
            <span>بیماری عروق کرونر قلب</span>
          </h1>
          <p className="intro-subtitle">
            ابزار پژوهشی مبتنی بر داده‌های مطالعه Framingham
          </p>
          <p className="intro-description">
            این سامانه یک مدل یادگیری ماشینِ از پیش آموزش‌دیده را اجرا می‌کند
            تا احتمال خروجی مدل برای هدف TenYearCHD را نمایش دهد. این نتیجه
            صرفاً بازتاب محاسبه مدل است و نباید به‌عنوان تشخیص یا ریسک
            بالینیِ تأییدشده برای یک فرد تفسیر شود.
          </p>
          <a className="button button-primary intro-action" href="#prediction">
            رفتن به فرم ورودی
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <aside className="intro-aside" aria-label="مشخصات کلی این محیط">
          <div className="aside-topline">
            <span className="aside-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M3 12h4l2.2-5 4.2 10 2.2-5H21" />
              </svg>
            </span>
            <span>نمایش خروجی مدل</span>
          </div>
          <div className="aside-divider" />
          <p className="aside-label">هدف پژوهش</p>
          <strong className="aside-target">TenYearCHD</strong>
          <p className="aside-copy">
            احتمال کلاس و طبقه‌بندی آستانه‌ای، به‌صورت جداگانه از پاسخ API
            نمایش داده می‌شوند.
          </p>
          <div className="aside-foot">
            <span className="status-dot" aria-hidden="true" />
            <span>بدون بازآموزی مدل</span>
          </div>
        </aside>
      </section>

      {schemaState.status === "loading" && (
        <div className="page-state" role="status">
          <span className="spinner" aria-hidden="true" />
          در حال اتصال به سرویس پژوهشی…
        </div>
      )}

      {schemaState.status === "error" && (
        <div className="load-error page-error" role="alert">
          <div>
            <strong>فرم ورودی در دسترس نیست</strong>
            <p>{schemaState.message}</p>
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={onRetryMetadata}
          >
            تلاش دوباره
          </button>
        </div>
      )}

      {schemaState.status === "ready" && (
        <>
          <div className="section-divider">
            <span>پیش‌بینی با ورودی‌های پژوهش</span>
          </div>
          <PredictionForm
            key={formKey}
            formId="prediction-form"
            schema={schemaState.data}
            onPrediction={onPrediction}
            onFormChange={onFormChange}
          />
          {result && (
            <PredictionResult
              result={result}
              onNewPrediction={onNewPrediction}
            />
          )}
        </>
      )}

      <div className="lower-grid">
        <ModelInfoCard state={modelState} onRetry={onRetryMetadata} />
        <LimitationsSection />
      </div>
    </>
  );
}
