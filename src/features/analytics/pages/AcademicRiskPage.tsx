import { AlertTriangle, ArrowLeft, BarChart3, GraduationCap, TrendingUp } from "lucide-react";
import { useEffect, useReducer, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import {
    tableClassname, tableColumnsClassname, tableFirstColumnClassname
} from "@app/styles/styles";
import { Badge } from "@shared/components/Badge";
import { PageHeader } from "@shared/components/PageHeader";

import { analyticsService } from "../analytics.service";

import type {
  AnnualRiskPredictionT,
  FactorDetailT,
  StudentAnnualReportT,
  SubjectRiskPredictionT,
} from "../analytics.types";

type TabT = "annual" | "subject-risk" | "annual-risk";

interface PageState {
  loading: boolean;
  error: string | null;
  annualReport: StudentAnnualReportT | null;
  subjectPredictions: SubjectRiskPredictionT[];
  annualPrediction: AnnualRiskPredictionT | null;
}

type PageAction =
  | { type: "LOADING" }
  | { type: "ANNUAL_REPORT"; data: StudentAnnualReportT }
  | { type: "SUBJECT_PREDICTIONS"; data: SubjectRiskPredictionT[] }
  | { type: "ANNUAL_PREDICTION"; data: AnnualRiskPredictionT }
  | { type: "ERROR"; error: string };

const INITIAL_PAGE_STATE: PageState = {
  loading: false,
  error: null,
  annualReport: null,
  subjectPredictions: [],
  annualPrediction: null,
};

function pageReducer(state: PageState, action: PageAction): PageState {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: true, error: null };
    case "ANNUAL_REPORT":
      return {
        ...state,
        loading: false,
        error: null,
        annualReport: action.data,
      };
    case "SUBJECT_PREDICTIONS":
      return {
        ...state,
        loading: false,
        error: null,
        subjectPredictions: action.data,
      };
    case "ANNUAL_PREDICTION":
      return {
        ...state,
        loading: false,
        error: null,
        annualPrediction: action.data,
      };
    case "ERROR":
      return { ...state, loading: false, error: action.error };
  }
}

const SUBJECT_CODES = [
  "MAT",
  "FIS",
  "QUI",
  "BIO",
  "LEN",
  "ING",
  "SOC",
  "FIL",
  "EDU_FIS",
  "EDU_ART",
];
const SUBJECT_NAMES: Record<string, string> = {
  MAT: "Matemática",
  FIS: "Física",
  QUI: "Química",
  BIO: "Biología",
  LEN: "Lengua y Literatura",
  ING: "Inglés",
  SOC: "Historia y CC.SS.",
  FIL: "Filosofía",
  EDU_FIS: "Educación Física",
  EDU_ART: "Educación Cultural y Artística",
};

function riskBadge(
  level: string,
): "destructive" | "warning" | "success" | "default" | "info" {
  switch (level) {
    case "alto":
      return "destructive";
    case "medio":
      return "warning";
    case "bajo":
      return "success";
    default:
      return "default";
  }
}

function riskBarColor(level: string): string {
  switch (level) {
    case "alto":
      return "bg-danger";
    case "medio":
      return "bg-warning";
    case "bajo":
      return "bg-success";
    default:
      return "bg-muted";
  }
}

function riskCardBorder(level: string): string {
  switch (level) {
    case "alto":
      return "border-danger/30 bg-danger-bg";
    case "medio":
      return "border-warning/30 bg-warning-bg";
    case "bajo":
      return "border-success/30 bg-success-bg";
    default:
      return "border-border bg-surface";
  }
}

export default function AcademicRiskPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const enrollmentId = searchParams.get("enrollment_id");
  const schoolYearId = searchParams.get("school_year_id");
  const periodId = searchParams.get("academic_period_id");

  const [activeTab, setActiveTab] = useState<TabT>("annual");
  const [state, dispatch] = useReducer(pageReducer, INITIAL_PAGE_STATE);
  const { loading, error, annualReport, subjectPredictions, annualPrediction } =
    state;

  useEffect(() => {
    if (!enrollmentId) return;
    dispatch({ type: "LOADING" });

    const syId = schoolYearId ? Number(schoolYearId) : undefined;
    analyticsService
      .getStudentAnnualReport(Number(enrollmentId), syId)
      .then((data) => dispatch({ type: "ANNUAL_REPORT", data }))
      .catch((e) => dispatch({ type: "ERROR", error: e.message }));
  }, [enrollmentId, schoolYearId]);

  useEffect(() => {
    if (!enrollmentId || !periodId || activeTab !== "subject-risk") return;
    dispatch({ type: "LOADING" });

    Promise.all(
      SUBJECT_CODES.map((code) =>
        analyticsService
          .predictSubjectRisk(Number(enrollmentId), code, Number(periodId))
          .catch(
            () =>
              ({
                subject_code: code,
                probability: null,
                risk_level: "desconocido",
              }) as SubjectRiskPredictionT,
          ),
      ),
    )
      .then((data) => dispatch({ type: "SUBJECT_PREDICTIONS", data }))
      .catch((e) => dispatch({ type: "ERROR", error: e.message }));
  }, [enrollmentId, periodId, activeTab]);

  useEffect(() => {
    if (!enrollmentId || !periodId || activeTab !== "annual-risk") return;
    dispatch({ type: "LOADING" });

    analyticsService
      .predictAnnualRisk(Number(enrollmentId), Number(periodId))
      .then((data) => dispatch({ type: "ANNUAL_PREDICTION", data }))
      .catch((e) => dispatch({ type: "ERROR", error: e.message }));
  }, [enrollmentId, periodId, activeTab]);

  const tabs: { key: TabT; label: string; icon: React.ReactNode }[] = [
    {
      key: "annual",
      label: "Resumen Anual",
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      key: "subject-risk",
      label: "Riesgo por Materia",
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      key: "annual-risk",
      label: "Riesgo Anual",
      icon: <TrendingUp className="w-4 h-4" />,
    },
  ];

  if (!enrollmentId) {
    return (
      <div className="p-6 space-y-4">
        <PageHeader
          title="Riesgo Académico"
          description="Seleccione un estudiante para ver su análisis"
        />
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface px-6 py-16">
          <AlertTriangle className="mb-4 size-12 text-text-muted" />
          <h3 className="text-lg font-semibold text-text-secondary">
            Sin estudiante seleccionado
          </h3>
          <p className="mt-1 text-sm text-text-secondary mb-4">
            No hay un estudiante seleccionado para analizar.
          </p>
          <button
            onClick={() => navigate(PROTECTED_ROUTES.DASHBOARD)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-fg transition hover:bg-primary-hover"
          >
            <ArrowLeft className="size-4" />
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riesgo Académico"
        description="Análisis integral por materia y anual"
      />

      <div className="flex gap-1 bg-surface-secondary rounded-lg p-1 border border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === t.key
                ? "bg-surface text-text shadow-sm border border-border"
                : "text-text-secondary hover:text-text hover:bg-muted"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="text-sm text-text-secondary">Cargando...</div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && activeTab === "annual" && annualReport && (
        <AnnualSummaryTab report={annualReport} />
      )}

      {!loading && !error && activeTab === "subject-risk" && (
        <SubjectRiskTab predictions={subjectPredictions} />
      )}

      {!loading &&
        !error &&
        activeTab === "annual-risk" &&
        annualPrediction && <AnnualRiskTab prediction={annualPrediction} />}
    </div>
  );
}

function AnnualSummaryTab({ report }: { report: StudentAnnualReportT }) {
  const allFinalized =
    report.subjects.length > 0 && report.subjects.every((s) => s.is_finalized);
  const anyFailing = report.subjects.some((s) => s.is_failing);

  let yearBadge: {
    variant: "success" | "destructive" | "warning" | "info";
    label: string;
  };
  if (allFinalized) {
    yearBadge = anyFailing
      ? { variant: "destructive", label: "Perdi\u00f3 el año" }
      : { variant: "success", label: "Aprob\u00f3 el año" };
  } else {
    yearBadge = anyFailing
      ? { variant: "warning", label: "En riesgo de perder el año" }
      : { variant: "info", label: "En curso" };
  }

  function subjectRiskBadge(isFailing: boolean): {
    variant: "destructive" | "success" | "warning";
    label: string;
  } {
    if (isFailing) return { variant: "destructive", label: "Riesgo Alto" };
    return { variant: "success", label: "Riesgo Bajo" };
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-text">
          {report.school_year_name || "Año Lectivo"}
        </h2>
        <Badge variant={yearBadge.variant}>{yearBadge.label}</Badge>
      </div>

      <div className={tableClassname.container}>
        <table className={tableClassname.table}>
          <thead className={tableClassname.thead}>
            <tr>
              <th className={tableFirstColumnClassname.th}>Materia</th>
              <th className={tableColumnsClassname.th}>Promedio Anual</th>
              <th className={tableColumnsClassname.th}>En Riesgo</th>
              <th className={tableColumnsClassname.th}>Periodos</th>
            </tr>
          </thead>
          <tbody className={tableClassname.tbody}>
            {report.subjects.map((s) => {
              const sb = subjectRiskBadge(s.is_failing);
              return (
                <tr key={s.subject_code} className={tableClassname.trBody}>
                  <td className={tableFirstColumnClassname.td}>
                    {SUBJECT_NAMES[s.subject_code] ||
                      s.subject_name ||
                      s.subject_code}
                  </td>
                  <td className={tableColumnsClassname.td}>
                    {s.annual_final_avg}
                  </td>
                  <td className={tableColumnsClassname.td}>
                    <Badge variant={sb.variant}>{sb.label}</Badge>
                  </td>
                  <td className={tableColumnsClassname.td}>
                    <Badge variant={s.is_finalized ? "success" : "default"}>
                      {s.is_finalized ? "Cerrado" : "En curso"}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SubjectRiskTab({
  predictions,
}: {
  predictions: SubjectRiskPredictionT[];
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary">
        Probabilidad de que cada materia termine con promedio menor a 7 en el
        periodo actual.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {predictions.map((p) => {
          const prob = p.probability ?? 0;
          const name = SUBJECT_NAMES[p.subject_code] || p.subject_code;
          const isOpen = expanded === p.subject_code;
          return (
            <div
              key={p.subject_code}
              className="rounded-xl border border-border-soft bg-surface shadow-sm overflow-hidden"
            >
              <div
                className={`p-4 cursor-pointer transition-colors hover:bg-muted ${riskCardBorder(p.risk_level).replace("bg-", "border-l-4 border-").split(" ")[0]} ${riskCardBorder(p.risk_level).includes("bg-danger") ? "bg-danger-bg/30" : riskCardBorder(p.risk_level).includes("bg-warning") ? "bg-warning-bg/30" : ""}`}
                onClick={() => setExpanded(isOpen ? null : p.subject_code)}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-sm text-text">
                    {name}
                  </span>
                  <Badge variant={riskBadge(p.risk_level)}>
                    {p.risk_level}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${riskBarColor(p.risk_level)}`}
                      style={{ width: `${prob}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-text min-w-[3rem] text-right tabular-nums">
                    {prob.toFixed(0)}%
                  </span>
                </div>
              </div>
              {isOpen && p.factors && p.factors.length > 0 && (
                <div className="border-t border-border px-4 py-3">
                  <FactorDetailList factors={p.factors} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FactorDetailList({ factors }: { factors: FactorDetailT[] }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">
        Factores que mas influyen
      </p>
      {factors.map((f) => (
        <div
          key={f.feature}
          className="flex items-center justify-between text-xs"
        >
          <span className="text-text-secondary truncate mr-2">{f.label}</span>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-16 h-1.5 rounded-full bg-surface-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(f.importance * 100, 100)}%` }}
              />
            </div>
            <span className="text-text-muted w-8 text-right tabular-nums">
              {f.value.toFixed(1)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function AnnualRiskTab({ prediction }: { prediction: AnnualRiskPredictionT }) {
  const prob = prediction.probability ?? 0;
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-surface p-6 text-center">
        <h3 className="text-lg font-semibold text-text mb-4">
          Probabilidad de perder el año
        </h3>
        <div className="relative w-40 h-40 mx-auto mb-4">
          <svg className="w-40 h-40 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              className="text-surface-secondary"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={
                prob >= 60
                  ? "currentColor"
                  : prob >= 30
                    ? "currentColor"
                    : "currentColor"
              }
              className={
                prob >= 60
                  ? "text-danger"
                  : prob >= 30
                    ? "text-warning"
                    : "text-success"
              }
              strokeWidth="8"
              strokeDasharray={`${(prob / 100) * 264} 264`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-3xl font-bold tabular-nums ${
                prob >= 60
                  ? "text-danger"
                  : prob >= 30
                    ? "text-warning"
                    : "text-success"
              }`}
            >
              {prob.toFixed(0)}%
            </span>
          </div>
        </div>
        <Badge variant={riskBadge(prediction.risk_level)}>
          Riesgo {prediction.risk_level}
        </Badge>
      </div>

      {prediction.error && (
        <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning-bg px-4 py-3 text-sm text-warning">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{prediction.error}</span>
        </div>
      )}

      {prediction.factors && prediction.factors.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-5">
          <h4 className="text-sm font-semibold text-text mb-3">
            Factores que mas influyen en el riesgo
          </h4>
          <div className="space-y-3">
            {prediction.factors.map((f) => (
              <div
                key={f.feature}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-text-secondary">{f.label}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-2 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(f.importance * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-muted w-8 text-right tabular-nums">
                    {f.value.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
