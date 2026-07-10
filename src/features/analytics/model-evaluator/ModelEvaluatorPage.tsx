import { useFormik } from "formik";
import {
  AlertCircle,
  AlertTriangle,
  Beaker,
  BookOpen,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  RefreshCw,
  Scale,
  Settings2,
  UserCheck,
  UserX,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { inputClassname } from "@app/styles/styles";

import {
  deriveRiskLabelFromScore,
  formatRiskScore,
  getModelVersionLabel,
  getRulesSimulatorFooter,
  ML_ENGINE_LABEL,
  RISK_BAR_COLORS,
} from "../analytics.utils";
import { useModelEvaluatorController } from "./model-evaluator.controller";
import { simulateSchema } from "./model-evaluator.utils";

import type { RiskScoringConfigT } from "../scoring-config/scoring-config.types";
import type {
  SimulateMlSuccessT,
  SimulateParamsT,
} from "./model-evaluator.types";
const INITIAL_VALUES: SimulateParamsT = {
  attendance_rate: 85,
  average_grade: 7,
  failing_subjects_count: 0,
  severe_incidents_count: 0,
  mild_incidents_count: 0,
  moderate_incidents_count: 0,
  consecutive_absences_max: 0,
  tardiness_count: 0,
  justified_absences: 0,
  unjustified_absences: 0,
  grade_trend_slope: 0,
  family_notified_ratio: 0,
  prev_period_avg_grade: 7,
  age_grade_gap: 0,
  is_repeat: false,
  has_special_needs: false,
};

const PRESET_LABELS: Record<string, string> = {
  conservador: "Conservador",
  equilibrado: "Equilibrado",
  estricto: "Estricto",
  personalizado: "Personalizado",
};

interface ScenarioPreset {
  label: string;
  description: string;
  icon: typeof UserCheck;
  color: string;
  values: Partial<SimulateParamsT>;
}

const SCENARIOS: ScenarioPreset[] = [
  {
    label: "Bajo riesgo",
    description: "Asiste regularmente, buenas notas, sin incidentes",
    icon: UserCheck,
    color: "border-success/30 hover:bg-success-bg",
    values: {
      attendance_rate: 95,
      average_grade: 8.5,
      failing_subjects_count: 0,
      severe_incidents_count: 0,
      mild_incidents_count: 1,
      tardiness_count: 1,
    },
  },
  {
    label: "Alerta por asistencia",
    description: "Inasistencia recurrente (>15%)",
    icon: AlertCircle,
    color: "border-warning/30 hover:bg-warning-bg",
    values: {
      attendance_rate: 72,
      average_grade: 7.5,
      failing_subjects_count: 1,
      severe_incidents_count: 0,
      mild_incidents_count: 2,
      consecutive_absences_max: 4,
      unjustified_absences: 10,
    },
  },
  {
    label: "Alerta por calificaciones",
    description: "Promedio bajo (<6) y varias materias perdidas",
    icon: BookOpen,
    color: "border-warning/30 hover:bg-warning-bg",
    values: {
      attendance_rate: 88,
      average_grade: 5.8,
      failing_subjects_count: 3,
      severe_incidents_count: 0,
      mild_incidents_count: 2,
      grade_trend_slope: -1.5,
    },
  },
  {
    label: "Alerta por conducta",
    description: "Múltiples incidentes graves y leves",
    icon: AlertTriangle,
    color: "border-urgency-high/30 hover:bg-urgency-high-bg",
    values: {
      attendance_rate: 90,
      average_grade: 7.5,
      failing_subjects_count: 0,
      severe_incidents_count: 4,
      mild_incidents_count: 8,
    },
  },
  {
    label: "Alto riesgo",
    description: "Combinación crítica en las 3 dimensiones",
    icon: UserX,
    color: "border-danger/30 hover:bg-danger-bg",
    values: {
      attendance_rate: 55,
      average_grade: 4.5,
      failing_subjects_count: 5,
      severe_incidents_count: 3,
      mild_incidents_count: 6,
      consecutive_absences_max: 8,
      unjustified_absences: 18,
      grade_trend_slope: -2.0,
    },
  },
];

const LEVEL_LABEL: Record<string, string> = {
  rojo: "Alto",
  amarillo: "Moderado",
  verde: "Bajo",
};

function riskBarColor(nivel: string): string {
  if (nivel === "rojo" || nivel === "amarillo" || nivel === "verde") {
    return RISK_BAR_COLORS[nivel];
  }
  return "bg-text-muted";
}

function InstitutionConfigBanner({
  config,
  loading,
  onRefresh,
  productionScore,
  productionMotor,
}: {
  config: RiskScoringConfigT | null;
  loading: boolean;
  onRefresh: () => void;
  productionScore?: number;
  productionMotor?: string;
}) {
  const navigate = useNavigate();

  return (
    <div className="rounded-lg border border-border bg-surface-secondary p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Settings2 className="mt-0.5 h-5 w-5 text-text-secondary" />
          <div>
            <p className="text-sm font-semibold text-text">
              Configuración institucional
            </p>
            {loading && <p className="text-xs text-text-secondary">Cargando...</p>}
            {!loading && config && (
              <p className="mt-1 text-sm text-text-secondary">
                Motor activo:{" "}
                <strong>
                  {config.engine === "ML" ? "Machine Learning" : "Reglas"}
                </strong>
                {" · "}
                Preset:{" "}
                <strong>{PRESET_LABELS[config.preset] ?? config.preset}</strong>
                {" · "}
                Pesos reglas: C{config.weight_conducta}% / A
                {config.weight_asistencia}% / G{config.weight_calificaciones}%
              </p>
            )}
            <p className="mt-2 text-xs text-text-secondary">
              Los <strong>pesos y umbrales</strong> solo afectan al{" "}
              <strong>motor de reglas</strong>. El ML usa coeficientes del
              modelo entrenado y no lee esos porcentajes. Para cambiar pesos,
              motor o umbrales use la página de configuración.
            </p>
            {productionScore != null && productionMotor && (
              <p className="mt-2 text-sm text-indigo-800">
                En producción se guardaría:{" "}
                <strong>{formatRiskScore(productionScore)}</strong> (motor{" "}
                {productionMotor === "ML" ? "ML" : "reglas"})
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text hover:bg-muted"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualizar
          </button>
          <button
            type="button"
            onClick={() => navigate(PROTECTED_ROUTES.ANALYTICS_SCORING_CONFIG)}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg hover:bg-primary-hover"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Motor de riesgo
          </button>
        </div>
      </div>
    </div>
  );
}

function RiskScoreGauge({ score, color }: { score: number; color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-3xl font-bold">{Math.round(score)}</span>
        <span className="text-sm text-text-muted">/ 100</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
    </div>
  );
}

function RulesResultCard({
  semaforo_riesgo,
  detalle_por_variable,
  model_version,
}: {
  semaforo_riesgo: {
    nivel: string;
    puntaje_riesgo: number;
    factores_criticos: string[];
    recomendaciones: string[];
  };
  detalle_por_variable: Record<string, { nivel: string; peso: number }>;
  model_version: string;
}) {
  const { nivel, puntaje_riesgo, factores_criticos, recomendaciones } =
    semaforo_riesgo;

  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <Scale className="h-5 w-5 text-text-secondary" />
        <h3 className="font-semibold text-text">Motor de reglas</h3>
      </div>
      <p className="mb-4 text-xs text-text-secondary">
        Pondera conducta, asistencia y calificaciones con los pesos
        institucionales. Detecta perfiles alarmantes aunque el estudiante
        apruebe.
      </p>

      <div className="mb-4">
        <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-semibold text-text">
          {LEVEL_LABEL[nivel] ?? nivel}
        </span>
      </div>

      <RiskScoreGauge score={puntaje_riesgo} color={riskBarColor(nivel)} />

      <div className="mt-4 space-y-2">
        {Object.entries(detalle_por_variable).map(([key, detalle]) => {
          const variableLabel: Record<string, string> = {
            conducta: "Conducta",
            asistencia: "Asistencia",
            calificaciones: "Calificaciones",
          };
          return (
            <div
              key={key}
              className="flex items-center justify-between rounded bg-surface-secondary px-3 py-1.5 text-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${riskBarColor(detalle.nivel)}`}
                />
                <span className="text-text">
                  {variableLabel[key] ?? key}
                </span>
              </div>
              <span className="text-text-secondary">
                {LEVEL_LABEL[detalle.nivel] ?? detalle.nivel} (
                {(detalle.peso * 100).toFixed(0)}%)
              </span>
            </div>
          );
        })}
      </div>

      {factores_criticos.length > 0 && (
        <div className="mt-4">
          <p className="mb-1 text-xs font-medium uppercase text-text-secondary">
            Factores críticos
          </p>
          <ul className="space-y-1">
            {factores_criticos.map((f, i) => (
              <li
                key={i}
                className="flex items-start gap-1.5 text-sm text-text-secondary"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {recomendaciones.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium uppercase text-text-secondary">
            Recomendaciones
          </p>
          <ul className="space-y-1">
            {recomendaciones.map((r, i) => (
              <li
                key={i}
                className="flex items-start gap-1.5 text-sm text-text-secondary"
              >
                <ChevronRight className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-text-muted" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-xs text-text-muted">
        {getRulesSimulatorFooter(model_version)}
      </p>
    </div>
  );
}

function MlResultCard({
  puntaje_riesgo,
  nivel,
  model_version,
}: SimulateMlSuccessT) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <FlaskConical className="h-5 w-5 text-indigo-600" />
        <h3 className="font-semibold text-text">Modelo ML</h3>
      </div>
      <p className="mb-4 text-xs text-text-secondary">
        Random Forest: P(reprobar al menos una materia) × 100. No usa los
        pesos C/A/G; aprende de datos históricos con umbrales naturales.
      </p>

      <div className="mb-4">
        <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-semibold text-text">
          {LEVEL_LABEL[nivel] ?? nivel}
        </span>
      </div>

      <RiskScoreGauge score={puntaje_riesgo} color={riskBarColor(nivel)} />

      <p className="mt-4 text-xs text-text-muted">
        {getModelVersionLabel(model_version) || ML_ENGINE_LABEL}
      </p>
    </div>
  );
}

function ComparisonBanner({
  rulesScore,
  mlScore,
}: {
  rulesScore: number;
  mlScore: number;
}) {
  const delta = Math.round(mlScore - rulesScore);
  const agreement =
    deriveRiskLabelFromScore(rulesScore) === deriveRiskLabelFromScore(mlScore);

  return (
    <div
      className={`rounded-lg border p-4 ${
        agreement
          ? "border-success/30 bg-success-bg"
          : "border-warning/30 bg-warning-bg"
      }`}
    >
      <p className="text-sm font-medium text-text">
        {agreement
          ? "Reglas y ML coinciden en el nivel del semáforo"
          : "Reglas y ML difieren en el nivel del semáforo"}
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        Diferencia (ML − reglas):{" "}
        <strong>
          {delta > 0 ? "+" : ""}
          {delta}
        </strong>{" "}
        puntos
      </p>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-text">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step ?? 1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-indigo-600"
        />
        <span className="min-w-[4rem] text-right text-sm font-semibold text-text">
          {value}
          {unit ?? ""}
        </span>
      </div>
      {hint && <p className="mt-0.5 text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-text">
        {label}
      </label>
      <input
        type="number"
        {...(min !== undefined ? { min } : {})}
        {...(max !== undefined ? { max } : {})}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`${inputClassname.input} w-full`}
      />
      {hint && <p className="mt-0.5 text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

export default function ModelEvaluatorPage() {
  const {
    result,
    isLoading,
    error,
    evaluate,
    institutionConfig,
    configLoading,
    loadInstitutionConfig,
  } = useModelEvaluatorController();

  const formik = useFormik({
    initialValues: INITIAL_VALUES,
    validationSchema: simulateSchema,
    onSubmit: (values) => {
      evaluate(values);
    },
  });

  const loadScenario = (scenario: Partial<SimulateParamsT>) => {
    formik.setValues({ ...INITIAL_VALUES, ...scenario });
  };

  const mlSuccess =
    result?.ml && "puntaje_riesgo" in result.ml
      ? (result.ml as SimulateMlSuccessT)
      : null;
  const mlError =
    result?.ml && "error" in result.ml
      ? (result.ml as { error: string })
      : null;

  const productionScore =
    result?.produccion?.semaforo_riesgo?.puntaje_riesgo ??
    (institutionConfig?.engine === "ML" && mlSuccess
      ? mlSuccess.puntaje_riesgo
      : result?.reglas?.semaforo_riesgo?.puntaje_riesgo);

  const productionMotor =
    result?.produccion?.motor ??
    institutionConfig?.engine ??
    result?.config_usada?.engine;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center gap-3">
        <Beaker className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-text">
            Simulador de Riesgo Académico
          </h1>
          <p className="text-sm text-text-secondary">
            Compare el motor de reglas con el modelo ML para un perfil de
            estudiante hipotético
          </p>
        </div>
      </div>

      <div className="mb-6">
        <InstitutionConfigBanner
          config={institutionConfig}
          loading={configLoading}
          onRefresh={loadInstitutionConfig}
          productionScore={productionScore}
          productionMotor={productionMotor}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-text">
            Perfil del estudiante
          </h2>

          <div className="mb-5">
            <p className="mb-2 text-xs font-medium uppercase text-text-secondary">
              Escenarios rápidos
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {SCENARIOS.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => loadScenario(s.values)}
                    className={`flex items-center gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-xs transition-colors ${s.color}`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0 text-text-secondary" />
                    <div>
                      <span className="block font-medium text-text">
                        {s.label}
                      </span>
                      <span className="block text-text-muted">
                        {s.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <fieldset className="space-y-3 rounded-lg border border-border-soft p-3">
              <legend className="px-1 text-sm font-semibold text-text-secondary">
                Asistencia
              </legend>
              <SliderField
                label="Porcentaje de asistencia"
                value={formik.values.attendance_rate}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => formik.setFieldValue("attendance_rate", v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  label="Faltas consecutivas"
                  value={formik.values.consecutive_absences_max!}
                  onChange={(v) =>
                    formik.setFieldValue("consecutive_absences_max", v)
                  }
                />
                <NumberField
                  label="Atrasos"
                  value={formik.values.tardiness_count!}
                  onChange={(v) => formik.setFieldValue("tardiness_count", v)}
                />
              </div>
            </fieldset>

            <fieldset className="space-y-3 rounded-lg border border-border-soft p-3">
              <legend className="px-1 text-sm font-semibold text-text-secondary">
                Calificaciones
              </legend>
              <SliderField
                label="Promedio general"
                value={formik.values.average_grade}
                min={0}
                max={10}
                step={0.1}
                onChange={(v) => formik.setFieldValue("average_grade", v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  label="Materias reprobadas"
                  value={formik.values.failing_subjects_count}
                  onChange={(v) =>
                    formik.setFieldValue("failing_subjects_count", v)
                  }
                />
                <NumberField
                  label="Tendencia de notas"
                  hint="Negativo = notas bajando"
                  value={formik.values.grade_trend_slope!}
                  min={-10}
                  max={10}
                  step={0.1}
                  onChange={(v) => formik.setFieldValue("grade_trend_slope", v)}
                />
              </div>
            </fieldset>

            <fieldset className="space-y-3 rounded-lg border border-border-soft p-3">
              <legend className="px-1 text-sm font-semibold text-text-secondary">
                Conducta
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  label="Faltas graves"
                  value={formik.values.severe_incidents_count}
                  onChange={(v) =>
                    formik.setFieldValue("severe_incidents_count", v)
                  }
                />
                <NumberField
                  label="Faltas leves"
                  value={formik.values.mild_incidents_count}
                  onChange={(v) =>
                    formik.setFieldValue("mild_incidents_count", v)
                  }
                />
              </div>
            </fieldset>

            <details>
              <summary className="cursor-pointer text-sm text-text-secondary">
                Más variables (afectan al ML)
              </summary>
              <div className="mt-3 space-y-3">
                <NumberField
                  label="Faltas moderadas"
                  value={formik.values.moderate_incidents_count!}
                  onChange={(v) =>
                    formik.setFieldValue("moderate_incidents_count", v)
                  }
                />
                <NumberField
                  label="Promedio período anterior"
                  value={formik.values.prev_period_avg_grade!}
                  max={10}
                  step={0.1}
                  onChange={(v) =>
                    formik.setFieldValue("prev_period_avg_grade", v)
                  }
                />
                <label className="flex items-center gap-2 text-sm text-text">
                  <input
                    type="checkbox"
                    checked={formik.values.is_repeat}
                    onChange={(e) =>
                      formik.setFieldValue("is_repeat", e.target.checked)
                    }
                  />
                  Repitente
                </label>
              </div>
            </details>

            {error && (
              <div className="rounded-md bg-danger-bg p-3 text-sm text-danger">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg hover:bg-primary-hover disabled:opacity-50"
            >
              {isLoading ? "Evaluando..." : "Evaluar"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {!result && !isLoading && (
            <div className="flex h-full min-h-[20rem] items-center justify-center rounded-lg border-2 border-dashed border-border bg-surface-secondary">
              <p className="text-center text-sm text-text-muted">
                Seleccione un escenario o ajuste valores y presione Evaluar
              </p>
            </div>
          )}

          {isLoading && (
            <div className="flex h-64 items-center justify-center">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            </div>
          )}

          {result?.reglas && (
            <>
              {mlSuccess && (
                <ComparisonBanner
                  rulesScore={result.reglas.semaforo_riesgo.puntaje_riesgo}
                  mlScore={mlSuccess.puntaje_riesgo}
                />
              )}

              <div className="grid grid-cols-1 gap-4">
                <RulesResultCard
                  semaforo_riesgo={result.reglas.semaforo_riesgo}
                  detalle_por_variable={result.reglas.detalle_por_variable}
                  model_version={result.reglas.model_version}
                />
                {mlSuccess && <MlResultCard {...mlSuccess} />}
                {mlError && (
                  <div className="rounded-lg border border-warning/30 bg-warning-bg p-4 text-sm text-warning">
                    <strong>ML no disponible:</strong> {mlError.error}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
