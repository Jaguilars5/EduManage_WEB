import {
    AlertTriangle, ArrowUpDown, BookOpen, Calendar, CheckCircle2, Clock, Loader2, TrendingDown,
    UserCheck, Users
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useAcademicPeriodController } from "@features/academic/academic-period";
import type { AcademicPeriodT } from "@features/academic/academic-period";
import { useTeacherDashboard } from "@features/analytics";
import { Badge } from "@shared/components/Badge";
import { PageHeader } from "@shared/components/PageHeader";

import { Card, RiskBar, SectionTitle, StatCard } from "../shared/components";
import { RISK_COLORS, RISK_LABELS, URGENCY_BADGE } from "../shared/dashboard.constants";
import { formatISODate, formatNumber, formatPercent } from "../shared/dashboard.utils";

interface TeacherDashboardProps {
  userName?: string;
}

export function TeacherDashboard({ userName = "" }: TeacherDashboardProps) {
  const { academicPeriods, loadAcademicPeriods } =
    useAcademicPeriodController();
  const { teacherDashboard, isLoading, error, loadTeacherDashboard } =
    useTeacherDashboard();

  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);

  const defaultPeriodId = useMemo(() => {
    if (academicPeriods.length === 0) return null;
    const now = new Date();
    return (
      academicPeriods.find(
        (p: AcademicPeriodT) => p.is_active && new Date(p.start_date) <= now,
      )?.id ??
      academicPeriods[0]?.id ??
      null
    );
  }, [academicPeriods]);

  const effectivePeriodId = selectedPeriodId ?? defaultPeriodId;

  useEffect(() => {
    loadAcademicPeriods({ page: 1, pageSize: 100 });
  }, [loadAcademicPeriods]);

  useEffect(() => {
    if (effectivePeriodId !== null) {
      loadTeacherDashboard({ period_id: effectivePeriodId });
    }
  }, [effectivePeriodId, loadTeacherDashboard]);

  const d = teacherDashboard;

  const totalPendingGrading = useMemo(
    () => (d?.pending_grading ?? []).reduce((acc, a) => acc + a.pending, 0),
    [d?.pending_grading],
  );

  if (isLoading && !d) {
    return (
      <div>
        <PageHeader
          title={`Bienvenida, ${userName}`}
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
  }

  if (error && !d) {
    return (
      <div>
        <PageHeader title={`Bienvenida, ${userName}`} description="Docente" />
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {error}
        </div>
      </div>
    );
  }

  if (!d) {
    return (
      <div>
        <PageHeader title={`Bienvenida, ${userName}`} description="Docente" />
        <div className="rounded-xl border border-border bg-surface py-16 text-center text-sm text-text-muted">
          Selecciona un período académico para ver tu dashboard.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
        <PageHeader
          title="Mi Dashboard"
          description="Tus cursos, actividades pendientes y estudiantes que requieren atención"
        />
        <div className="flex items-center gap-2">
          <label
            htmlFor="period-select"
            className="text-sm font-medium text-text-secondary"
          >
            Período:
          </label>
          <select
            id="period-select"
            value={effectivePeriodId ?? ""}
            onChange={(e) => setSelectedPeriodId(Number(e.target.value))}
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading || academicPeriods.length === 0}
          >
            {academicPeriods.map((p: AcademicPeriodT) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.is_active ? "· activo" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-danger/30 bg-danger-bg p-3 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Mis Cursos"
          value={String(d.courses_count)}
          icon={BookOpen}
        />
        <StatCard
          label="Estudiantes"
          value={formatNumber(d.total_students)}
          icon={Users}
        />
        <StatCard
          label="Por Calificar"
          value={String(totalPendingGrading)}
          icon={CheckCircle2}
          valueColor={
            totalPendingGrading > 0 ? "text-urgency-high" : "text-text"
          }
        />
        <StatCard
          label="Alertas sin Atender"
          value={formatNumber(d.active_alerts)}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle
            icon={CheckCircle2}
            title="Actividades por Calificar"
            iconColor="text-urgency-high"
          />
          {d.pending_grading.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Todo al día — no hay actividades pendientes de calificar.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.pending_grading.map((act) => (
                <div
                  key={act.activity_id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="text-sm font-medium truncate">{act.title}</p>
                    <p className="text-xs text-text-secondary">
                      {act.subject} · {act.section_name}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-text-muted">
                      <Calendar className="size-3" /> Vence:{" "}
                      {formatISODate(act.due_date)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-urgency-high">
                      {act.pending}
                    </p>
                    <p className="text-xs text-text-secondary">
                      de {act.total_students}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle icon={Clock} title="Próximas Actividades" />
          {d.upcoming_activities.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No hay actividades próximas registradas.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.upcoming_activities.map((act) => (
                <div
                  key={act.activity_id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3"
                >
                  <Calendar className="size-5 shrink-0 text-text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{act.title}</p>
                    <p className="text-xs text-text-secondary">
                      {act.subject} · {act.section_name} · {act.type}
                    </p>
                  </div>
                  <span className="text-xs text-text-secondary shrink-0">
                    {formatISODate(act.due_date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <SectionTitle icon={BookOpen} title="Rendimiento por Curso" />
          {d.sections_performance.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin cursos asignados en este período.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {d.sections_performance.map((sec) => {
                const total =
                  sec.risk_distribution.rojo +
                  sec.risk_distribution.amarillo +
                  sec.risk_distribution.verde;
                return (
                  <div
                    key={sec.section_id}
                    className="rounded-lg border border-border-soft bg-surface-secondary p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-text">
                          {sec.section_name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {sec.subject}
                        </p>
                      </div>
                      <div className="text-right text-xs text-text-secondary">
                        <p>{sec.total_students} estud.</p>
                        <p>Asist: {formatPercent(sec.attendance_rate_avg)}</p>
                      </div>
                    </div>
                    {total > 0 && (
                      <div className="flex h-2 rounded-full overflow-hidden bg-muted mb-1">
                        {sec.risk_distribution.rojo > 0 && (
                          <div
                            className="bg-risk-high"
                            style={{
                              width: `${(sec.risk_distribution.rojo / total) * 100}%`,
                            }}
                          />
                        )}
                        {sec.risk_distribution.amarillo > 0 && (
                          <div
                            className="bg-risk-moderate"
                            style={{
                              width: `${(sec.risk_distribution.amarillo / total) * 100}%`,
                            }}
                          />
                        )}
                        {sec.risk_distribution.verde > 0 && (
                          <div
                            className="bg-risk-low"
                            style={{
                              width: `${(sec.risk_distribution.verde / total) * 100}%`,
                            }}
                          />
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <div className="flex gap-2">
                        <span className="text-risk-high">
                          ▲ {sec.risk_distribution.rojo}
                        </span>
                        <span className="text-risk-moderate">
                          ◆ {sec.risk_distribution.amarillo}
                        </span>
                        <span className="text-risk-low">
                          ● {sec.risk_distribution.verde}
                        </span>
                      </div>
                      {sec.pending_grading > 0 && (
                        <span className="flex items-center gap-1 text-urgency-high font-medium">
                          <CheckCircle2 className="size-3" />{" "}
                          {sec.pending_grading} por calificar
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle icon={UserCheck} title="Distribución de Riesgo" />
          {(() => {
            const dist = d.risk_distribution;
            const total = dist.rojo + dist.amarillo + dist.verde;
            if (total === 0) {
              return (
                <p className="mt-6 text-sm text-text-secondary">
                  Sin datos de riesgo.
                </p>
              );
            }
            const items = (["rojo", "amarillo", "verde"] as const)
              .map((label) => ({
                label,
                value: dist[label],
                color: RISK_COLORS[label],
              }))
              .filter((r) => r.value > 0)
              .sort((a, b) => b.value - a.value);
            return (
              <div className="mt-4 space-y-3">
                {items.map((r) => (
                  <RiskBar
                    key={r.label}
                    label={RISK_LABELS[r.label]}
                    value={r.value}
                    total={total}
                    color={r.color}
                  />
                ))}
              </div>
            );
          })()}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle
            icon={TrendingDown}
            title="Estudiantes con Tendencia a la Baja"
            iconColor="text-danger"
          />
          {d.declining_students.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin tendencias negativas en tus estudiantes.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {d.declining_students.map((s) => (
                <div
                  key={s.student_id}
                  className="flex items-center justify-between rounded-lg bg-surface-secondary p-2.5"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="text-sm text-text truncate">
                      {s.student_name}
                    </p>
                    <p className="text-xs text-text-muted">{s.section}</p>
                  </div>
                  <span className="text-sm font-medium text-danger shrink-0">
                    {s.grade_trend_slope.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle
            icon={ArrowUpDown}
            title="Estudiantes con Mayor Riesgo"
            iconColor="text-risk-moderate"
          />
          {d.students_near_threshold.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Ningún estudiante en nivel de riesgo alto en tus cursos.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {d.students_near_threshold.map((s) => (
                <div
                  key={s.student_id}
                  className="flex items-center justify-between rounded-lg bg-surface-secondary p-2.5"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="text-sm text-text truncate">
                      {s.student_name}
                    </p>
                    <p className="text-xs text-text-muted">{s.section}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge
                      className={
                        s.risk_label === "rojo"
                          ? "bg-risk-high text-primary-fg"
                          : s.risk_label === "amarillo"
                            ? "bg-risk-moderate text-primary-fg"
                            : "bg-risk-low text-primary-fg"
                      }
                    >
                      {RISK_LABELS[s.risk_label] ?? s.risk_label}
                    </Badge>
                    <p className="text-xs text-text-muted mt-0.5">
                      {s.risk_score.toFixed(1)} pts
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {d.critical_alerts.length > 0 && (
        <Card>
          <SectionTitle
            icon={AlertTriangle}
            title="Alertas Críticas sin Atender"
            iconColor="text-danger"
          />
          <div className="mt-4 space-y-3">
            {d.critical_alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between rounded-lg bg-danger-bg p-3"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <p className="text-sm font-medium truncate">
                    {alert.enrollment_name}
                  </p>
                  <p className="text-xs text-text-secondary">{alert.section}</p>
                  <p className="text-xs text-text mt-0.5 line-clamp-2">
                    {alert.description}
                  </p>
                </div>
                <Badge
                  className={
                    URGENCY_BADGE[alert.urgency_level ?? "low"] ??
                    "bg-urgency-low text-text"
                  }
                >
                  {alert.urgency_level
                    ? alert.urgency_level.charAt(0).toUpperCase() +
                      alert.urgency_level.slice(1)
                    : "—"}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
