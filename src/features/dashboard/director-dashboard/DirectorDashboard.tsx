import {
    AlertCircle, AlertTriangle, ArrowUpDown, BarChart3, Bell, CalendarCheck, GraduationCap, Heart,
    HeartHandshake, LineChart, Loader2, MapPin, TrendingDown, UserCheck, Users
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAcademicPeriodController } from "@features/academic/academic-period";
import type { AcademicPeriodT } from "@features/academic/academic-period";
import { useDirectorDashboard } from "@features/analytics";
import { analyticsService } from "@features/analytics/analytics.service";
import { RISK_TYPE_LABELS } from "@features/analytics/analytics.utils";
import { selectScoringConfig } from "@features/analytics/scoring-config/scoring-config.slice";
import { Badge } from "@shared/components/Badge";
import { PageHeader } from "@shared/components/PageHeader";
import { useAppSelector } from "@shared/redux/hooks";

import { Card, PctBar, RiskBar, SectionTitle, StatCard } from "../shared/components";
import {
    RISK_COLORS, RISK_LABELS, SEVERITY_COLORS, URGENCY_BADGE, URGENCY_LABELS
} from "../shared/dashboard.constants";
import { formatISODate, formatNumber, formatPercent } from "../shared/dashboard.utils";
import {
    CityParishRiskView, CumulativeEnrollmentChart, EnrollmentComparisonChart
} from "./components";

import type {
  CumulativeEnrollmentPointT,
  RiskTypeT,
  SchoolYearEnrollmentT,
} from "@features/analytics/analytics.types";
export function DirectorDashboard() {
  const { academicPeriods, loadAcademicPeriods } =
    useAcademicPeriodController();
  const { directorDashboard, isLoading, error, loadDirectorDashboard } =
    useDirectorDashboard();

  const scoringConfig = useAppSelector(selectScoringConfig);

  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [selectedRiskType, setSelectedRiskType] =
    useState<RiskTypeT>("general");
  const [includeCity, setIncludeCity] = useState(false);
  const [includeParish, setIncludeParish] = useState(false);
  const [includeNeeds, setIncludeNeeds] = useState(false);

  const [schoolYears, setSchoolYears] = useState<SchoolYearEnrollmentT[]>([]);
  const [selectedSchoolYearId, setSelectedSchoolYearId] = useState<
    number | "all"
  >("all");
  const [cumulativeData, setCumulativeData] = useState<
    CumulativeEnrollmentPointT[]
  >([]);
  const [isLoadingEnrollment, setIsLoadingEnrollment] = useState(false);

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
      loadDirectorDashboard({
        period_id: effectivePeriodId,
        risk_type: selectedRiskType,
        include_risk_by_city: includeCity,
        include_risk_by_parish: includeParish,
        include_special_needs_gap: includeNeeds,
      });
    }
  }, [
    effectivePeriodId,
    selectedRiskType,
    includeCity,
    includeParish,
    includeNeeds,
    loadDirectorDashboard,
  ]);

  useEffect(() => {
    analyticsService
      .getEnrollmentComparison()
      .then(setSchoolYears)
      .catch(() => {});
  }, []);

  const loadCumulativeData = useCallback(
    async (schoolYearId: number | "all") => {
      if (schoolYearId === "all") {
        setCumulativeData([]);
        return;
      }
      setIsLoadingEnrollment(true);
      try {
        const data =
          await analyticsService.getEnrollmentCumulative(schoolYearId);
        setCumulativeData(data);
      } catch {
        setCumulativeData([]);
      } finally {
        setIsLoadingEnrollment(false);
      }
    },
    [],
  );

  const handleSelectSchoolYear = useCallback(
    (id: number | "all") => {
      setSelectedSchoolYearId(id);
      loadCumulativeData(id);
    },
    [loadCumulativeData],
  );

  const selectedSchoolYear = useMemo(
    () => schoolYears.find((sy) => sy.school_year_id === selectedSchoolYearId),
    [schoolYears, selectedSchoolYearId],
  );

  const d = directorDashboard;

  const riskBreakdown = useMemo(() => {
    const dist = d?.risk_distribution;
    if (!dist) return [];
    return (["rojo", "amarillo", "verde"] as const)
      .map((label) => ({
        label,
        value: dist[label],
        color: RISK_COLORS[label] ?? "bg-text-muted",
      }))
      .filter((r) => r.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [d?.risk_distribution]);

  const totalAtRisk = useMemo(() => {
    const dist = d?.risk_distribution;
    if (!dist) return 0;
    return dist.rojo + dist.amarillo + dist.verde;
  }, [d?.risk_distribution]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
        <PageHeader
          title="Dashboard"
          description="Resumen general del año escolar en curso"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="risk-type-select"
            className="text-sm font-medium text-text-secondary"
          >
            Riesgo:
          </label>
          <select
            id="risk-type-select"
            value={selectedRiskType}
            onChange={(e) => {
              setSelectedRiskType(e.target.value as RiskTypeT);
              setIncludeCity(false);
              setIncludeParish(false);
              setIncludeNeeds(false);
            }}
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isLoading}
          >
            <option value="general">{RISK_TYPE_LABELS.general}</option>
            <option value="annual">{RISK_TYPE_LABELS.annual}</option>
            <option value="dropout">{RISK_TYPE_LABELS.dropout}</option>
          </select>
          <label
            htmlFor="period-select"
            className="text-sm font-medium text-text-secondary"
          >
            Período:
          </label>
          <select
            id="period-select"
            value={effectivePeriodId ?? ""}
            onChange={(e) => {
              setSelectedPeriodId(Number(e.target.value));
              setIncludeCity(false);
              setIncludeParish(false);
              setIncludeNeeds(false);
            }}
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
          label="Estudiantes"
          value={formatNumber(d?.total_students)}
          icon={Users}
        />
        <StatCard
          label="Asistencia Global"
          value={formatPercent(d?.attendance_rate_avg)}
          icon={UserCheck}
        />
        <StatCard
          label="Promedio Formativo"
          value={
            d?.formative_avg !== undefined && d?.formative_avg !== null
              ? d.formative_avg.toFixed(1)
              : "—"
          }
          icon={GraduationCap}
        />
        <StatCard
          label="Alertas sin Atender"
          value={formatNumber(d?.active_alerts)}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <LineChart className="size-5 text-primary" />
            <h3 className="font-bold text-text">
              Comparativa de Matrículas por Año Lectivo
            </h3>
          </div>
          <EnrollmentComparisonChart
            schoolYears={schoolYears}
            selectedSchoolYearId={selectedSchoolYearId}
            onSelectSchoolYear={handleSelectSchoolYear}
          />
          {selectedSchoolYearId !== "all" && selectedSchoolYear && (
            <div className="mt-6 pt-6 border-t border-border">
              {isLoadingEnrollment ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="size-6 animate-spin text-primary" />
                  <span className="ml-2 text-sm text-text-secondary">
                    Cargando evolución...
                  </span>
                </div>
              ) : (
                <CumulativeEnrollmentChart
                  data={cumulativeData}
                  schoolYearName={selectedSchoolYear.name}
                />
              )}
            </div>
          )}
        </Card>
        <Card>
          <h3 className="font-bold text-text">
            Distribución por Nivel de Riesgo
          </h3>
          {riskBreakdown.length === 0 ? (
            <p className="mt-6 text-sm text-text-secondary">
              Sin distribución calculada.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {riskBreakdown.map((r) => (
                <RiskBar
                  key={r.label}
                  label={RISK_LABELS[r.label] ?? r.label}
                  value={r.value}
                  total={totalAtRisk}
                  color={r.color}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle
            icon={AlertCircle}
            title="Materias con mayor reprobación"
          />
          {!d?.failing_subjects || d.failing_subjects.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin datos de materias reprobadas.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.failing_subjects.map((s) => (
                <PctBar
                  key={s.subject}
                  label={s.subject}
                  pct={s.fail_rate}
                  suffix={`(${s.fail_count}/${s.total})`}
                />
              ))}
            </div>
          )}
        </Card>
        <Card>
          <SectionTitle icon={BarChart3} title="Factores de Riesgo" />
          {!d?.risk_factor_breakdown || d.risk_factor_breakdown.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin factores de riesgo calculados.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.risk_factor_breakdown.map((f) => (
                <PctBar key={f.factor} label={f.factor} pct={f.avg_weight} />
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle icon={Bell} title="Alertas sin Atender por Urgencia" />
          {!d?.unattended_alerts_summary ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin datos de alertas.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(["critical", "high", "medium", "low"] as const).map((level) => (
                <div
                  key={level}
                  className="rounded-lg border border-border-soft bg-surface-secondary p-3 text-center"
                >
                  <p
                    className={`text-2xl font-bold ${level === "critical" ? "text-urgency-critical" : level === "high" ? "text-urgency-high" : level === "medium" ? "text-urgency-medium" : "text-text-secondary"}`}
                  >
                    {d!.unattended_alerts_summary[level]}
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    {URGENCY_LABELS[level] ?? level}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <SectionTitle
            icon={ArrowUpDown}
            title="Estudiantes Cerca del Umbral"
          />
          <p className="text-xs text-text-muted mt-1">
            Umbral rojo: ≥{scoringConfig?.score_red_min ?? 70} | Umbral
            amarillo: ≥{scoringConfig?.score_yellow_min ?? 40}
          </p>
          {!d?.near_threshold ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin datos de umbral.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {d.near_threshold.yellow_to_red.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-danger uppercase tracking-wide mb-2">
                    Amarillo → Rojo
                  </p>
                  <div className="space-y-1">
                    {d.near_threshold.yellow_to_red.map((s) => (
                      <div
                        key={s.student_id}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-text truncate">
                          {s.student_name}
                        </span>
                        <span className="text-danger font-medium shrink-0 ml-2">
                          {s.risk_score.toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {d.near_threshold.green_to_yellow.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-risk-moderate uppercase tracking-wide mb-2">
                    Verde → Amarillo
                  </p>
                  <div className="space-y-1">
                    {d.near_threshold.green_to_yellow.map((s) => (
                      <div
                        key={s.student_id}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-text truncate">
                          {s.student_name}
                        </span>
                        <span className="text-risk-moderate font-medium shrink-0 ml-2">
                          {s.risk_score.toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {d.near_threshold.yellow_to_red.length === 0 &&
                d.near_threshold.green_to_yellow.length === 0 && (
                  <p className="text-sm text-text-secondary">
                    Ningún estudiante cerca del umbral.
                  </p>
                )}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle
            icon={TrendingDown}
            title="Estudiantes con Tendencia a la Baja"
          />
          {!d?.declining_students || d.declining_students.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin tendencias negativas detectadas.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {d.declining_students.map((s) => (
                <div
                  key={s.student_id}
                  className="flex items-center justify-between rounded-lg bg-surface-secondary p-2.5"
                >
                  <span className="text-sm text-text truncate">
                    {s.student_name}
                  </span>
                  <span className="text-sm font-medium text-danger shrink-0 ml-2">
                    {s.grade_trend_slope.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card>
          <SectionTitle icon={MapPin} title="Riesgo por Ciudad y Parroquia" />
          <CityParishRiskView
            riskByCity={d?.risk_by_city}
            riskByParish={d?.risk_by_parish}
            isLoading={isLoading}
            onLoadCity={() => setIncludeCity(true)}
            onLoadParish={() => setIncludeParish(true)}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <SectionTitle
            icon={AlertTriangle}
            title="Alertas Tempranas Críticas"
            iconColor="text-danger"
          />
          {!d?.critical_alerts || d.critical_alerts.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin alertas activas en este período.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.critical_alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between rounded-lg bg-surface-secondary p-3"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="truncate text-sm font-medium">
                      {alert.enrollment_name}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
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
          )}
        </Card>
        <Card>
          <SectionTitle icon={HeartHandshake} title="Incidentes Recientes" />
          {!d?.recent_incidents || d.recent_incidents.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Sin incidentes registrados.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {d.recent_incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="flex items-start gap-3 rounded-lg bg-surface-secondary p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {inc.student_name}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {inc.incident_type} · {inc.severity}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
                      <CalendarCheck className="size-3" />{" "}
                      {formatISODate(inc.incident_date)}
                    </p>
                  </div>
                  <Badge
                    className={
                      SEVERITY_COLORS[inc.severity] ??
                      URGENCY_BADGE[inc.severity.toLowerCase()] ??
                      "bg-urgency-low text-text"
                    }
                  >
                    {inc.severity}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle icon={Heart} title="Brecha de Rendimiento (NEE)" />
        {d?.special_needs_gap ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-border-soft bg-surface-secondary p-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
                Con NEE
              </p>
              <p className="text-2xl font-bold text-text">
                {d.special_needs_gap.with_needs.fail_rate}%
              </p>
              <p className="text-xs text-text-secondary mt-1">
                materias reprobadas ·{" "}
                {formatNumber(d.special_needs_gap.with_needs.count)} estud.
              </p>
            </div>
            <div className="rounded-lg border border-border-soft bg-surface-secondary p-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
                Sin NEE
              </p>
              <p className="text-2xl font-bold text-text">
                {d.special_needs_gap.without_needs.fail_rate}%
              </p>
              <p className="text-xs text-text-secondary mt-1">
                materias reprobadas ·{" "}
                {formatNumber(d.special_needs_gap.without_needs.count)} estud.
              </p>
            </div>
            <div className="rounded-lg border border-danger/30 bg-danger-bg p-4">
              <p className="text-xs font-semibold text-danger uppercase tracking-wide mb-2">
                Brecha
              </p>
              <p className="text-2xl font-bold text-danger">
                {d.special_needs_gap.fail_rate_gap}%
              </p>
              <p className="text-xs text-danger mt-1">
                diferencia en tasa de reprobación
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-text-secondary mb-3">
              Comparativa de rendimiento entre estudiantes con y sin Necesidades
              Educativas Especiales.
            </p>
            <button
              onClick={() => setIncludeNeeds(true)}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-medium text-text hover:bg-muted/80 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Heart className="size-4" />
              )}
              Cargar datos
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
