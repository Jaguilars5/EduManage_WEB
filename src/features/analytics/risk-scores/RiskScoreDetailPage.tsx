import { AlertTriangle, ArrowLeft, BarChart3, Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { Badge } from "@shared/components/Badge";

import {
    deriveRiskLabelFromScore, formatDate, formatRiskScore, getModelVersionLabel, RISK_BAR_COLORS,
    RISK_LABEL_CONFIG
} from "../analytics.utils";
import { useRiskScoreController } from "./hooks/useRiskScoreController";

import type { StudentFeatureSnapshotT } from "../analytics.types";

const FEATURE_LABELS: Record<string, string> = {
  attendance_rate: "Tasa de asistencia",
  consecutive_absences_max: "Ausencias consecutivas maximas",
  tardiness_count: "Tardanzas",
  justified_absences: "Faltas justificadas",
  unjustified_absences: "Faltas injustificadas",
  formative_avg_normalized: "Promedio formativo",
  summative_avg_normalized: "Promedio sumativo",
  grade_trend_slope: "Tendencia de notas",
  conduct_score: "Score de conducta",
  severe_incidents_count: "Incidentes graves",
  family_notified_ratio: "Notificacion familiar",
  prev_period_avg_grade: "Promedio periodo anterior",
  age_grade_gap: "Brecha edad-grado",
  is_repeat: "Repitente",
  has_special_needs: "Necesidades especiales",
};

function getSnapshotValue(
  snapshot: StudentFeatureSnapshotT | null,
  feature: string,
): string {
  if (!snapshot) return "—";
  const record = snapshot as unknown as Record<string, unknown>;
  if (feature === "has_special_needs" || feature === "is_repeat") {
    return record[feature] ? "Si" : "No";
  }
  if (feature === "family_notified_ratio" && record[feature] != null) {
    return `${(Number(record[feature]) * 100).toFixed(0)}%`;
  }
  if (record[feature] != null) {
    const val = record[feature];
    if (typeof val === "number") return val.toFixed(2);
    return String(val);
  }
  return "—";
}

export default function RiskScoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    selectedScore,
    selectedSnapshot,
    isLoading,
    error,
    loadDetail,
    loadSnapshot,
  } = useRiskScoreController();

  useEffect(() => {
    if (id) {
      loadDetail(Number(id));
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selectedScore) {
      loadSnapshot({
        enrollment: selectedScore.enrollment,
        academic_period: selectedScore.academic_period,
      });
    }
  }, [selectedScore]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBack = useCallback(() => {
    navigate("/analytics/risk-scores");
  }, [navigate]);

  const retryLoad = useCallback(() => {
    if (id) {
      loadDetail(Number(id));
    }
  }, [id, loadDetail]);

  const handleGoToAcademicRisk = useCallback(() => {
    if (!selectedScore) return;
    navigate(
      `${PROTECTED_ROUTES.ANALYTICS_ACADEMIC_RISK}?enrollment_id=${selectedScore.enrollment}&academic_period_id=${selectedScore.academic_period}`,
    );
  }, [navigate, selectedScore]);

  if (isLoading && !selectedScore) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <div className="mb-4 h-6 w-64 animate-pulse rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-24 animate-pulse rounded-lg bg-muted" />
            <div className="h-24 animate-pulse rounded-lg bg-muted" />
            <div className="h-24 animate-pulse rounded-lg bg-muted" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (error && !selectedScore) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text"
        >
          <ArrowLeft className="size-4" />
          Volver a la lista
        </button>
        <div className="flex flex-col items-center justify-center rounded-xl border border-danger/30 bg-danger-bg px-6 py-12">
          <AlertTriangle className="mb-3 size-10 text-danger" />
          <p className="text-sm font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={retryLoad}
            className="mt-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-surface px-4 py-2 text-sm font-medium text-danger transition hover:bg-danger-bg"
          >
            <RotateCcw className="size-4" />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!selectedScore) return null;

  const riskLabel = deriveRiskLabelFromScore(selectedScore.risk_score);
  const labelConfig = RISK_LABEL_CONFIG[riskLabel];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text"
        >
          <ArrowLeft className="size-4" />
          Volver a la lista
        </button>
        <button
          type="button"
          onClick={handleGoToAcademicRisk}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-text hover:bg-muted transition-colors shadow-sm"
        >
          <BarChart3 className="size-4" />
          Analisis por materia
        </button>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-text">
              {selectedScore.enrollment_name}
            </h1>
            <p className="text-sm text-text-secondary">
              {selectedScore.academic_period_name}
            </p>
          </div>
          <Badge variant={labelConfig.badgeVariant}>{labelConfig.label}</Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Puntaje de Riesgo
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${RISK_BAR_COLORS[riskLabel]}`}
                  style={{
                    width: `${Math.min(selectedScore.risk_score, 100)}%`,
                  }}
                />
              </div>
              <span className="text-lg font-bold text-text">
                {formatRiskScore(selectedScore.risk_score)}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Modelo
            </p>
            <p className="mt-1 text-sm font-medium text-text">
              {getModelVersionLabel(selectedScore.model_version)}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Ultimo Calculo
            </p>
            <p className="mt-1 text-sm font-medium text-text">
              {formatDate(selectedScore.calculated_at)}
            </p>
          </div>
        </div>
      </div>

      {!selectedSnapshot && isLoading && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
        </div>
      )}

      {selectedSnapshot && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Asistencia
            </h3>
            <div className="mt-4 space-y-3">
              <DetailRow
                label="Tasa de asistencia"
                value={`${selectedSnapshot.attendance_rate}%`}
              />
              <DetailRow
                label="Ausencias consecutivas maximas"
                value={selectedSnapshot.consecutive_absences_max}
              />
              <DetailRow
                label="Tardanzas"
                value={selectedSnapshot.tardiness_count}
              />
              <DetailRow
                label="Faltas justificadas"
                value={selectedSnapshot.justified_absences}
              />
              <DetailRow
                label="Faltas injustificadas"
                value={selectedSnapshot.unjustified_absences}
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Calificaciones
            </h3>
            <div className="mt-4 space-y-3">
              <DetailRow
                label="Promedio formativo (normalizado)"
                value={selectedSnapshot.formative_avg_normalized}
              />
              <DetailRow
                label="Promedio sumativo (normalizado)"
                value={selectedSnapshot.summative_avg_normalized}
              />
              <DetailRow
                label="Tendencia de notas"
                value={selectedSnapshot.grade_trend_slope}
              />
              <DetailRow
                label="Materias reprobadas"
                value={selectedSnapshot.failing_subjects_count}
              />
              <DetailRow
                label="Promedio periodo anterior"
                value={
                  selectedSnapshot.prev_period_avg_grade != null
                    ? selectedSnapshot.prev_period_avg_grade
                    : "Sin datos"
                }
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Conducta
            </h3>
            <div className="mt-4 space-y-3">
              <DetailRow
                label="Score de conducta"
                value={selectedSnapshot.conduct_score}
              />
              <DetailRow
                label="Incidentes graves"
                value={selectedSnapshot.severe_incidents_count}
              />
              <DetailRow
                label="Ratio de notificacion familiar"
                value={
                  selectedSnapshot.family_notified_ratio != null
                    ? `${(selectedSnapshot.family_notified_ratio * 100).toFixed(0)}%`
                    : "—"
                }
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Contexto
            </h3>
            <div className="mt-4 space-y-3">
              <DetailRow
                label="Brecha edad-grado"
                value={
                  selectedSnapshot.age_grade_gap != null
                    ? `${selectedSnapshot.age_grade_gap} años`
                    : "—"
                }
              />
              <DetailRow
                label="Repitente"
                value={selectedSnapshot.is_repeat ? "Si" : "No"}
              />
              <DetailRow
                label="Necesidades especiales"
                value={selectedSnapshot.has_special_needs ? "Si" : "No"}
              />
            </div>
          </div>
        </div>
      )}

      {!selectedSnapshot && !isLoading && (
        <div className="rounded-xl border border-dashed border-border bg-muted px-6 py-8 text-center">
          <Info className="mx-auto mb-2 size-8 text-text-muted" />
          <p className="text-sm text-text-secondary">
            No hay datos del snapshot de caracteristicas disponible para este
            periodo. Los datos pueden no haberse generado aun. Recalcula el
            riesgo para generar el snapshot.
          </p>
        </div>
      )}

      {selectedScore.feature_importances &&
        selectedScore.feature_importances.length > 0 && (
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Por que este resultado? — Importancia global de variables
            </h3>
            <p className="mt-1 text-xs text-text-secondary">
              Estas importancias muestran que variables aprendio como mas
              relevantes el modelo en el historico. No son una contribucion
              causal exacta para este estudiante.
            </p>
            <div className="mt-4 overflow-hidden rounded-lg border border-border">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Variable
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Valor del estudiante
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Importancia global
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {selectedScore.feature_importances.map((fi, idx) => {
                    const studentVal = getSnapshotValue(
                      selectedSnapshot,
                      fi.feature,
                    );
                    return (
                      <tr
                        key={idx}
                        className="transition-colors hover:bg-muted"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-sm text-text">
                          {FEATURE_LABELS[fi.feature] ?? fi.feature}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-text">
                          {studentVal}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-text-secondary">
                          <div className="flex items-center justify-end gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-urgency-high"
                                style={{
                                  width: `${fi.importance * 100}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs font-medium">
                              {(fi.importance * 100).toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {selectedScore.risk_factors.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
            Factores de Riesgo
          </h3>
          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Factor
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Peso de Contribucion
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {selectedScore.risk_factors.map((rf) => (
                  <tr key={rf.id} className="transition-colors hover:bg-muted">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-text">
                      {rf.risk_factor_name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-text-secondary">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-urgency-high"
                            style={{
                              width: `${Number(rf.contribution_weight)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium">
                          {Number(rf.contribution_weight).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-info/30 bg-info-bg p-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <div className="text-sm text-info">
            <p className="font-medium">Acerca de este analisis</p>
            <p className="mt-1">
              Este puntaje se calculo usando{" "}
              {selectedScore.model_version.includes("sklearn")
                ? "el modelo de Machine Learning (Random Forest) entrenado para estimar el riesgo academico general institucional con datos historicos. Las 16 variables mostradas arriba son las caracteristicas de entrada del modelo."
                : "una formula ponderada basada en reglas de negocio (asistencia 35%, calificaciones 35%, conducta 30%)."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-2 last:border-0">
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="text-sm font-medium text-text">{value ?? "—"}</span>
    </div>
  );
}
