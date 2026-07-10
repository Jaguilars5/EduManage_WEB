import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, BarChart3, GraduationCap, TrendingUp } from "lucide-react";

import { PageHeader } from "@shared/components/PageHeader";
import { Badge } from "@shared/components/Badge";
import { analyticsService } from "../analytics.service";
import { PROTECTED_ROUTES } from "@app/routes";
import type { StudentAnnualReportT, SubjectRiskPredictionT, AnnualRiskPredictionT } from "../analytics.types";

type TabT = "annual" | "subject-risk" | "annual-risk";

const SUBJECT_CODES = ["MAT", "FIS", "QUI", "BIO", "LEN", "ING", "SOC", "FIL", "EDU_FIS", "EDU_ART"];
const SUBJECT_NAMES: Record<string, string> = {
  MAT: "Matemática", FIS: "Física", QUI: "Química", BIO: "Biología",
  LEN: "Lengua y Literatura", ING: "Inglés", SOC: "Historia y CC.SS.",
  FIL: "Filosofía", EDU_FIS: "Educación Física", EDU_ART: "Educación Cultural y Artística",
};

function riskColor(level: string): string {
  switch (level) {
    case "alto": return "bg-red-100 text-red-800 border-red-300";
    case "medio": return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "bajo": return "bg-green-100 text-green-800 border-green-300";
    default: return "bg-gray-100 text-gray-800 border-gray-300";
  }
}

function riskBadge(level: string): "destructive" | "warning" | "success" | "default" {
  switch (level) {
    case "alto": return "destructive";
    case "medio": return "warning";
    case "bajo": return "success";
    default: return "default";
  }
}

export default function AcademicRiskPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const enrollmentId = searchParams.get("enrollment_id");
  const schoolYearId = searchParams.get("school_year_id");
  const periodId = searchParams.get("academic_period_id");

  const [activeTab, setActiveTab] = useState<TabT>("annual");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [annualReport, setAnnualReport] = useState<StudentAnnualReportT | null>(null);
  const [subjectPredictions, setSubjectPredictions] = useState<SubjectRiskPredictionT[]>([]);
  const [annualPrediction, setAnnualPrediction] = useState<AnnualRiskPredictionT | null>(null);

  useEffect(() => {
    if (!enrollmentId) return;
    setLoading(true);
    setError(null);

    const syId = schoolYearId ? Number(schoolYearId) : undefined;
    analyticsService.getStudentAnnualReport(Number(enrollmentId), syId)
      .then(setAnnualReport)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [enrollmentId, schoolYearId]);

  useEffect(() => {
    if (!enrollmentId || !periodId || activeTab !== "subject-risk") return;
    setLoading(true);
    setError(null);

    Promise.all(
      SUBJECT_CODES.map((code) =>
        analyticsService.predictSubjectRisk(Number(enrollmentId), code, Number(periodId))
          .catch(() => ({ subject_code: code, probability: null, risk_level: "desconocido" } as SubjectRiskPredictionT))
      )
    )
      .then(setSubjectPredictions)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [enrollmentId, periodId, activeTab]);

  useEffect(() => {
    if (!enrollmentId || !periodId || activeTab !== "annual-risk") return;
    setLoading(true);
    setError(null);

    analyticsService.predictAnnualRisk(Number(enrollmentId), Number(periodId))
      .then(setAnnualPrediction)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [enrollmentId, periodId, activeTab]);

  const tabs: { key: TabT; label: string; icon: React.ReactNode }[] = [
    { key: "annual", label: "Resumen Anual", icon: <GraduationCap className="w-4 h-4" /> },
    { key: "subject-risk", label: "Riesgo por Materia", icon: <BarChart3 className="w-4 h-4" /> },
    { key: "annual-risk", label: "Riesgo Anual", icon: <TrendingUp className="w-4 h-4" /> },
  ];

  if (!enrollmentId) {
    return (
      <div className="p-6">
        <PageHeader title="Riesgo Académico" description="Seleccione un estudiante para ver su análisis" />
        <div className="mt-8 text-center text-gray-500">
          <AlertTriangle className="w-12 h-12 mx-auto mb-2" />
          <p className="mb-4">No se ha seleccionado ningún estudiante.</p>
          <button
            onClick={() => navigate(PROTECTED_ROUTES.DASHBOARD)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Riesgo Académico" description="Análisis integral por materia y anual" />

      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === t.key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="text-center py-8 text-gray-500">Cargando...</div>}
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

      {!loading && !error && activeTab === "annual" && annualReport && (
        <AnnualSummaryTab report={annualReport} />
      )}

      {!loading && !error && activeTab === "subject-risk" && (
        <SubjectRiskTab predictions={subjectPredictions} />
      )}

      {!loading && !error && activeTab === "annual-risk" && annualPrediction && (
        <AnnualRiskTab prediction={annualPrediction} />
      )}
    </div>
  );
}

function AnnualSummaryTab({ report }: { report: StudentAnnualReportT }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">
          {report.school_year_name || "Año Lectivo"}
        </h2>
        <Badge variant={report.year_failed ? "destructive" : "success"}>
          {report.year_failed ? "Perdi\u00f3 el a\u00f1o" : "Aprob\u00f3 el a\u00f1o"}
        </Badge>
      </div>

      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Materia</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Promedio Anual</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Finalizado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {report.subjects.map((s) => (
              <tr key={s.subject_code} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {SUBJECT_NAMES[s.subject_code] || s.subject_name || s.subject_code}
                </td>
                <td className="px-4 py-3 text-sm text-center">{s.annual_final_avg}</td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={s.is_failing ? "destructive" : "success"}>
                    {s.is_failing ? "Reprobado" : "Aprobado"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={s.is_finalized ? "success" : "default"}>
                    {s.is_finalized ? "S\u00ed" : "No"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SubjectRiskTab({ predictions }: { predictions: SubjectRiskPredictionT[] }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Probabilidad de que cada materia termine con promedio menor a 7 en el per\u00edodo actual.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {predictions.map((p) => {
          const prob = p.probability ?? 0;
          const name = SUBJECT_NAMES[p.subject_code] || p.subject_code;
          return (
            <div
              key={p.subject_code}
              className={`border rounded-lg p-4 ${riskColor(p.risk_level)}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">{name}</span>
                <span className="text-xs font-medium uppercase px-2 py-0.5 rounded-full bg-white/60">
                  {p.risk_level}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-white/60 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      p.risk_level === "alto" ? "bg-red-500" :
                      p.risk_level === "medio" ? "bg-yellow-500" : "bg-green-500"
                    }`}
                    style={{ width: `${prob}%` }}
                  />
                </div>
                <span className="text-sm font-bold min-w-[3rem] text-right">{prob.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnnualRiskTab({ prediction }: { prediction: AnnualRiskPredictionT }) {
  const prob = prediction.probability ?? 0;
  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold mb-4">Probabilidad de perder el a\u00f1o</h3>
        <div className="relative w-40 h-40 mx-auto mb-4">
          <svg className="w-40 h-40 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="42" fill="none"
              stroke={prob >= 60 ? "#ef4444" : prob >= 30 ? "#eab308" : "#22c55e"}
              strokeWidth="8"
              strokeDasharray={`${(prob / 100) * 264} 264`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-3xl font-bold ${
              prob >= 60 ? "text-red-600" : prob >= 30 ? "text-yellow-600" : "text-green-600"
            }`}>
              {prob.toFixed(0)}%
            </span>
          </div>
        </div>
        <Badge variant={riskBadge(prediction.risk_level)} className="text-base">
          Riesgo {prediction.risk_level}
        </Badge>
      </div>

      {prediction.error && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
          {prediction.error}
        </div>
      )}
    </div>
  );
}
