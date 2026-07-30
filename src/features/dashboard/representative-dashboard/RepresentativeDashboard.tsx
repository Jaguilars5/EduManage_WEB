import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  Loader2,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { Badge } from "@shared/components/Badge";
import { PageHeader } from "@shared/components/PageHeader";

import { useRepresentativeDashboard } from "./hooks/useRepresentativeDashboard";

const AVERAGE_BADGE = (avg: number | null): string =>
  avg == null || Number.isNaN(avg)
    ? "bg-muted text-text-secondary"
    : avg >= 7
      ? "bg-grade-high-bg text-grade-high"
      : avg >= 5
        ? "bg-grade-medium-bg text-grade-medium"
        : "bg-grade-low-bg text-grade-low";

interface RepresentativeDashboardProps {
  userName?: string;
}

export function RepresentativeDashboard({
  userName = "",
}: RepresentativeDashboardProps) {
  const navigate = useNavigate();
  const { data, loading, error } = useRepresentativeDashboard();

  if (loading)
    return (
      <div>
        <PageHeader
          title={`Bienvenido, ${userName}`}
          description="Cargando tu información..."
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-text-secondary">
            Cargando panel...
          </span>
        </div>
      </div>
    );

  if (error)
    return (
      <div>
        <PageHeader
          title={`Bienvenido, ${userName}`}
          description="Panel de seguimiento"
        />
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {error}
        </div>
      </div>
    );

  if (!data || data.representados.length === 0)
    return (
      <div>
        <PageHeader
          title={`Bienvenido, ${userName}`}
          description="Panel de seguimiento"
        />
        <div className="rounded-xl border border-border bg-surface py-16 text-center text-sm text-text-muted">
          No se encontraron estudiantes asociados a tu cuenta
        </div>
      </div>
    );

  return (
    <div>
      <PageHeader
        title={`Bienvenido, ${userName}`}
        description={`Panel de seguimiento · ${data.totalRepresentados} representado${data.totalRepresentados !== 1 ? "s" : ""}`}
      />

      {data.representados.map((rep) => {
        const riskParams = new URLSearchParams();
        if (rep.enrollmentId) {
          riskParams.set("enrollment_id", String(rep.enrollmentId));
        }
        if (data.activePeriodId) {
          riskParams.set("academic_period_id", String(data.activePeriodId));
        }
        const canViewRisk = rep.enrollmentId !== null;

        return (
          <div key={rep.studentId} className="mb-6">
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-5 text-primary" />
                <h2 className="text-lg font-bold text-text">
                  {rep.studentName}
                </h2>
                {rep.sectionName && (
                  <span className="text-sm text-text-secondary">
                    {rep.sectionName}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `${PROTECTED_ROUTES.ANALYTICS_ACADEMIC_RISK}?${riskParams.toString()}`,
                  )
                }
                disabled={!canViewRisk}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text shadow-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <BarChart3 className="size-4" />
                Ver riesgo académico
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs text-text-secondary">Promedio General</p>
                <p className="mt-1 text-xl font-bold text-primary">
                  {rep.overallAverage !== null
                    ? `${rep.overallAverage}/10`
                    : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs text-text-secondary">Asistencia</p>
                <p
                  className={`mt-1 text-xl font-bold ${rep.attendanceRate !== null && rep.attendanceRate >= 80 ? "text-attendance-present" : "text-attendance-absent"}`}
                >
                  {rep.attendanceRate !== null ? `${rep.attendanceRate}%` : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs text-text-secondary">Materias</p>
                <p className="mt-1 text-xl font-bold text-chart-1">
                  {rep.subjects.length > 0 ? rep.subjects.length : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-xs text-text-secondary">Conducta</p>
                <p className="mt-1 text-xl font-bold text-text">
                  {rep.conduct ?? "—"}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="size-4 text-primary" />
                  <h3 className="font-bold text-text">Calificaciones</h3>
                </div>
                {rep.subjects.length === 0 ? (
                  <p className="text-sm text-text-muted">
                    Sin calificaciones en este período
                  </p>
                ) : (
                  <div className="space-y-2">
                    {rep.subjects.map((subj) => (
                      <div
                        key={subj.name}
                        className="flex items-center justify-between rounded-lg border border-border-soft p-2.5"
                      >
                        <span className="text-sm text-text truncate">
                          {subj.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <Badge className={AVERAGE_BADGE(subj.average)}>
                            {subj.average != null ? subj.average : "—"}
                          </Badge>
                          {subj.isFailing && (
                            <span className="text-xs font-bold text-danger">
                              Recuperación
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CalendarCheck className="size-4 text-primary" />
                  <h3 className="font-bold text-text">Asistencia</h3>
                </div>
                {rep.attendanceSummary.total === 0 ? (
                  <p className="text-sm text-text-muted">
                    Sin registros de asistencia
                  </p>
                ) : (
                  <div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg border border-attendance-present/30 bg-attendance-present-bg p-2 text-center">
                        <p className="text-lg font-bold text-attendance-present">
                          {rep.attendanceSummary.present}
                        </p>
                        <p className="text-xs text-attendance-present">
                          Presentes
                        </p>
                      </div>
                      <div className="rounded-lg border border-attendance-absent/30 bg-attendance-absent-bg p-2 text-center">
                        <p className="text-lg font-bold text-attendance-absent">
                          {rep.attendanceSummary.absent}
                        </p>
                        <p className="text-xs text-attendance-absent">
                          Ausencias
                        </p>
                      </div>
                      <div className="rounded-lg border border-attendance-late/30 bg-attendance-late-bg p-2 text-center">
                        <p className="text-lg font-bold text-attendance-late">
                          {rep.attendanceSummary.late}
                        </p>
                        <p className="text-xs text-attendance-late">Atrasos</p>
                      </div>
                      <div className="rounded-lg border border-attendance-justified/30 bg-attendance-justified-bg p-2 text-center">
                        <p className="text-lg font-bold text-attendance-justified">
                          {rep.attendanceSummary.justified}
                        </p>
                        <p className="text-xs text-attendance-justified">
                          Justificados
                        </p>
                      </div>
                      <div className="col-span-2 rounded-lg border border-border bg-surface-secondary p-2 text-center">
                        <p className="text-lg font-bold text-text-secondary">
                          {rep.attendanceSummary.total}
                        </p>
                        <p className="text-xs text-text">Total</p>
                      </div>
                    </div>
                    {rep.attendanceRate !== null && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-text-secondary">
                            Tasa de asistencia
                          </span>
                          <span className="font-semibold">
                            {rep.attendanceRate}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${rep.attendanceRate >= 80 ? "bg-attendance-present" : "bg-attendance-absent"}`}
                            style={{
                              width: `${Math.min(rep.attendanceRate, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
