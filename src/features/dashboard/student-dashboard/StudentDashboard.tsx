import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { averageBadge } from "@features/student/student.utils";
import { Badge } from "@shared/components/Badge";
import { PageHeader } from "@shared/components/PageHeader";

import { useStudentDashboard } from "./hooks/useStudentDashboard";

interface StudentDashboardProps {
  userName?: string;
}

export function StudentDashboard({ userName = "" }: StudentDashboardProps) {
  const navigate = useNavigate();
  const { data, loading, error } = useStudentDashboard();

  if (loading)
    return (
      <div>
        <PageHeader
          title={`Hola, ${userName}`}
          description="Cargando tu información..."
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-text-secondary">
            Cargando dashboard...
          </span>
        </div>
      </div>
    );
  if (error)
    return (
      <div>
        <PageHeader
          title={`Hola, ${userName}`}
          description="Bienvenido a tu panel"
        />
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {error}
        </div>
      </div>
    );
  if (!data)
    return (
      <div>
        <PageHeader
          title={`Hola, ${userName}`}
          description="Bienvenido a tu panel"
        />
        <div className="rounded-xl border border-border bg-surface py-16 text-center text-sm text-text-muted">
          No hay datos disponibles para mostrar
        </div>
      </div>
    );

  const {
    overallAverage,
    attendanceRate,
    attendanceSummary,
    totalSubjects,
    recoverySubjects,
    subjects,
    conductEval,
    activePeriodId,
  } = data;

  const handleViewRisk = () => {
    const params = new URLSearchParams({
      enrollment_id: String(data.enrollment.id),
    });
    if (activePeriodId) {
      params.set("academic_period_id", String(activePeriodId));
    }
    navigate(
      `${PROTECTED_ROUTES.ANALYTICS_ACADEMIC_RISK}?${params.toString()}`,
    );
  };

  const stats = [
    {
      label: "Promedio General",
      value: overallAverage !== null ? `${overallAverage}/10` : "—",
      icon: TrendingUp,
      color:
        overallAverage !== null && overallAverage >= 7
          ? "text-primary"
          : "text-warning",
    },
    {
      label: "Asistencia",
      value: attendanceRate !== null ? `${attendanceRate}%` : "—",
      icon: CalendarCheck,
      color:
        attendanceRate !== null && attendanceRate >= 80
          ? "text-attendance-present"
          : "text-attendance-absent",
    },
    {
      label: "Materias",
      value: String(totalSubjects),
      icon: BookOpen,
      color: "text-chart-1",
    },
    {
      label: "Recuperaciones",
      value: recoverySubjects > 0 ? String(recoverySubjects) : "0",
      icon: AlertTriangle,
      color: recoverySubjects > 0 ? "text-danger" : "text-success",
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Hola, ${userName}`}
        description={`Sección: ${data.enrollment.section_name}`}
      />
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={handleViewRisk}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-text shadow-sm transition hover:bg-muted"
        >
          <TrendingUp className="size-4" />
          Ver riesgo académico
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-text-secondary">
                    {stat.label}
                  </p>
                  <p className={`mt-2 text-2xl font-bold ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <Icon className={`size-5 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="font-bold text-text">Resumen de Calificaciones</h3>
          {subjects.length === 0 ? (
            <p className="mt-4 text-sm text-text-muted">
              Sin calificaciones registradas
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {subjects.map((subject) => (
                <div
                  key={subject.name}
                  className="flex items-center justify-between rounded-lg border border-border-soft p-3"
                >
                  <span className="text-sm font-medium text-text truncate">
                    {subject.name}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {subject.average !== null ? (
                      <Badge className={averageBadge(subject.average)}>
                        {subject.average}
                      </Badge>
                    ) : (
                      <span className="text-xs text-text-muted">—</span>
                    )}
                    {subject.isFailing && (
                      <Badge
                        variant="destructive"
                        className="text-[10px] px-1.5 py-0"
                      >
                        R
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="font-bold text-text">Resumen de Asistencia</h3>
          {attendanceSummary.total === 0 ? (
            <p className="mt-4 text-sm text-text-muted">
              Sin registros de asistencia
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-attendance-present/30 bg-attendance-present-bg p-3 text-center">
                  <p className="text-xl font-extrabold text-attendance-present">
                    {attendanceSummary.present}
                  </p>
                  <p className="text-xs font-medium text-attendance-present">
                    Presentes
                  </p>
                </div>
                <div className="rounded-lg border border-attendance-absent/30 bg-attendance-absent-bg p-3 text-center">
                  <p className="text-xl font-extrabold text-attendance-absent">
                    {attendanceSummary.absent}
                  </p>
                  <p className="text-xs font-medium text-attendance-absent">
                    Ausencias
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-attendance-late/30 bg-attendance-late-bg p-3 text-center">
                  <p className="text-xl font-extrabold text-attendance-late">
                    {attendanceSummary.late}
                  </p>
                  <p className="text-xs font-medium text-attendance-late">
                    Atrasos
                  </p>
                </div>
                <div className="rounded-lg border border-attendance-justified/30 bg-attendance-justified-bg p-3 text-center">
                  <p className="text-xl font-extrabold text-attendance-justified">
                    {attendanceSummary.justified}
                  </p>
                  <p className="text-xs font-medium text-attendance-justified">
                    Justificados
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div className="rounded-lg border border-border bg-surface-secondary p-3 text-center">
                  <p className="text-xl font-extrabold text-text-secondary">
                    {attendanceSummary.total}
                  </p>
                  <p className="text-xs font-medium text-text">Total</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-text-secondary">
                    Tasa de asistencia
                  </span>
                  <span className="font-semibold text-text">
                    {attendanceRate}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${attendanceRate !== null && attendanceRate >= 80 ? "bg-attendance-present" : "bg-attendance-absent"}`}
                    style={{ width: `${attendanceRate ?? 0}%` }}
                  />
                </div>
              </div>
            </div>
          )}
          {conductEval && (
            <div className="mt-5 pt-4 border-t border-border-soft">
              <h4 className="text-sm font-semibold text-text mb-2">
                Evaluación de Conducta
              </h4>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-primary">
                  {conductEval.scale}
                </span>
                <span className="text-sm font-medium text-text-secondary">
                  {conductEval.scaleName}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
