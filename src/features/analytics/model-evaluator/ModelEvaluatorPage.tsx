import { useFormik } from "formik";
import {
  AlertTriangle,
  Beaker,
  BookOpen,
  CalendarClock,
  FlaskConical,
  GraduationCap,
  RotateCcw,
  Scale,
  UserRoundX,
} from "lucide-react";
import { useState } from "react";

import { inputClassname } from "@app/styles/styles";

import {
  deriveRiskLabelFromScore,
  getModelVersionLabel,
  getRulesSimulatorFooter,
  RISK_BAR_COLORS,
} from "../analytics.utils";
import { useModelEvaluatorController } from "./model-evaluator.controller";
import { simulateSchema } from "./model-evaluator.utils";

import type {
  ProbabilityModelResultT,
  SimulateAnnualParamsT,
  SimulateDropoutParamsT,
  SimulateMlSuccessT,
  SimulateParamsT,
  SimulateSubjectParamsT,
} from "./model-evaluator.types";

type EvaluatorTab = "general" | "subject" | "annual" | "dropout";

const GENERAL_INITIAL: SimulateParamsT = {
  attendance_rate: 95,
  average_grade: 8.5,
  failing_subjects_count: 0,
  severe_incidents_count: 0,
  mild_incidents_count: 1,
  moderate_incidents_count: 0,
  consecutive_absences_max: 0,
  tardiness_count: 1,
  justified_absences: 0,
  unjustified_absences: 0,
  grade_trend_slope: 0.1,
  family_notified_ratio: 0,
  prev_period_avg_grade: 8,
  age_grade_gap: 0,
  is_repeat: false,
  has_special_needs: false,
};

const SUBJECT_INITIAL: SimulateSubjectParamsT = {
  subject_code: "MAT",
  grade_in_subject: 7.8,
  grade_trend_in_subject: 0.1,
  attendance_in_subject: 94,
  formative_avg_in_subject: 7.8,
  summative_avg_in_subject: 7.8,
  prev_period_grade_in_subject: 7.5,
  attendance_rate: 95,
  consecutive_absences_max: 0,
  tardiness_count: 1,
  conduct_score: 10,
  severe_incidents_count: 0,
  age_grade_gap: 0,
  is_repeat: false,
  has_special_needs: false,
};

const ANNUAL_INITIAL: SimulateAnnualParamsT = {
  period_index: 2,
  attendance_rate: 95,
  consecutive_absences_max: 0,
  tardiness_count: 1,
  justified_absences: 0,
  unjustified_absences: 0,
  formative_avg_normalized: 8,
  summative_avg_normalized: 8,
  grade_trend_slope: 0.1,
  failing_subjects_count: 0,
  conduct_score: 10,
  severe_incidents_count: 0,
  family_notified_ratio: 0,
  prev_period_avg_grade: 8,
  age_grade_gap: 0,
  is_repeat: false,
  has_special_needs: false,
};

const DROPOUT_INITIAL: SimulateDropoutParamsT = {
  ...ANNUAL_INITIAL,
  attendance_rate: 92,
  formative_avg_normalized: 7.5,
  summative_avg_normalized: 7.5,
};

const TABS: {
  key: EvaluatorTab;
  label: string;
  description: string;
  icon: typeof Beaker;
}[] = [
  {
    key: "general",
    label: "General",
    description: "Riesgo academico institucional",
    icon: Beaker,
  },
  {
    key: "subject",
    label: "Por materia",
    description: "Bajo rendimiento en una asignatura",
    icon: BookOpen,
  },
  {
    key: "annual",
    label: "Anual",
    description: "Perdida o no promocion del anio",
    icon: GraduationCap,
  },
  {
    key: "dropout",
    label: "Desercion",
    description: "Abandono o no continuidad",
    icon: UserRoundX,
  },
];

const LEVEL_LABEL: Record<string, string> = {
  rojo: "Alto",
  amarillo: "Moderado",
  verde: "Bajo",
};

const PROB_LEVEL_STYLE: Record<string, string> = {
  alto: "bg-danger text-danger-fg",
  medio: "bg-warning text-warning-fg",
  bajo: "bg-success text-success-fg",
  desconocido: "bg-muted text-text-secondary",
};

function riskBarColor(nivel: string): string {
  if (nivel === "rojo" || nivel === "amarillo" || nivel === "verde") {
    return RISK_BAR_COLORS[nivel];
  }
  return "bg-text-muted";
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

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-text">{label}</span>
      <input
        type="number"
        {...(min !== undefined ? { min } : {})}
        {...(max !== undefined ? { max } : {})}
        step={step ?? 1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={`${inputClassname.input} w-full`}
      />
    </label>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 py-2 text-sm text-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded border-border text-primary focus:ring-primary"
      />
      {label}
    </label>
  );
}

function ProbabilityResultCard({
  title,
  result,
}: {
  title: string;
  result: ProbabilityModelResultT | null;
}) {
  if (!result) {
    return (
      <div className="flex min-h-80 items-center justify-center rounded-lg border-2 border-dashed border-border bg-surface-secondary p-6 text-center text-sm text-text-muted">
        Ajuste parametros y ejecute la simulacion.
      </div>
    );
  }

  if (result.error || result.probability == null) {
    return (
      <div className="rounded-lg border border-warning/30 bg-warning-bg p-4 text-sm text-warning">
        <strong>Modelo no disponible:</strong>{" "}
        {result.error ?? "No se pudo obtener una prediccion."}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold text-text">{title}</h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            PROB_LEVEL_STYLE[result.risk_level ?? "desconocido"]
          }`}
        >
          {result.risk_level ?? "desconocido"}
        </span>
      </div>
      <RiskScoreGauge score={result.probability} color="bg-chart-4" />
      {result.factors && result.factors.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Importancia global
          </p>
          {result.factors.map((factor) => (
            <div
              key={factor.feature}
              className="flex items-center justify-between rounded-md bg-surface-secondary px-3 py-2 text-sm"
            >
              <span className="text-text">{factor.label}</span>
              <span className="text-xs font-medium text-text-secondary">
                {(factor.importance * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GeneralResults({
  result,
}: {
  result: ReturnType<typeof useModelEvaluatorController>["result"];
}) {
  const mlSuccess =
    result?.ml && "puntaje_riesgo" in result.ml
      ? (result.ml as SimulateMlSuccessT)
      : null;
  const mlError =
    result?.ml && "error" in result.ml ? (result.ml as { error: string }) : null;

  if (!result) {
    return (
      <div className="flex min-h-80 items-center justify-center rounded-lg border-2 border-dashed border-border bg-surface-secondary p-6 text-center text-sm text-text-muted">
        Ajuste parametros y compare reglas vs ML.
      </div>
    );
  }

  const rules = result.reglas.semaforo_riesgo;
  const delta =
    mlSuccess != null
      ? Math.round(mlSuccess.puntaje_riesgo - rules.puntaje_riesgo)
      : null;
  const agreement =
    mlSuccess != null &&
    deriveRiskLabelFromScore(rules.puntaje_riesgo) ===
      deriveRiskLabelFromScore(mlSuccess.puntaje_riesgo);

  return (
    <div className="space-y-4">
      {mlSuccess && (
        <div
          className={`rounded-lg border p-4 ${
            agreement
              ? "border-success/30 bg-success-bg"
              : "border-warning/30 bg-warning-bg"
          }`}
        >
          <p className="text-sm font-medium text-text">
            {agreement
              ? "Reglas y ML coinciden en el nivel del semaforo"
              : "Reglas y ML difieren en el nivel del semaforo"}
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            Diferencia (ML - reglas):{" "}
            <strong>
              {delta && delta > 0 ? "+" : ""}
              {delta}
            </strong>{" "}
            puntos
          </p>
        </div>
      )}
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Scale className="size-5 text-text-secondary" />
            <h3 className="font-semibold text-text">Motor de reglas</h3>
          </div>
          <span className="mb-4 inline-block rounded-full border border-border bg-muted px-3 py-1 text-sm font-semibold text-text">
            {LEVEL_LABEL[rules.nivel] ?? rules.nivel}
          </span>
          <RiskScoreGauge
            score={rules.puntaje_riesgo}
            color={riskBarColor(rules.nivel)}
          />
          <p className="mt-4 text-xs text-text-muted">
            {getRulesSimulatorFooter(result.reglas.model_version)}
          </p>
        </div>
        {mlSuccess && (
          <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <FlaskConical className="size-5 text-chart-4" />
              <h3 className="font-semibold text-text">Modelo ML general</h3>
            </div>
            <span className="mb-4 inline-block rounded-full border border-border bg-muted px-3 py-1 text-sm font-semibold text-text">
              {LEVEL_LABEL[mlSuccess.nivel] ?? mlSuccess.nivel}
            </span>
            <RiskScoreGauge
              score={mlSuccess.puntaje_riesgo}
              color={riskBarColor(mlSuccess.nivel)}
            />
            <p className="mt-4 text-xs text-text-muted">
              {getModelVersionLabel(mlSuccess.model_version)}
            </p>
          </div>
        )}
        {mlError && (
          <div className="rounded-lg border border-warning/30 bg-warning-bg p-4 text-sm text-warning">
            <strong>ML no disponible:</strong> {mlError.error}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ModelEvaluatorPage() {
  const [activeTab, setActiveTab] = useState<EvaluatorTab>("general");
  const {
    result,
    subjectResult,
    annualResult,
    dropoutResult,
    isLoading,
    error,
    evaluate,
    evaluateSubject,
    evaluateAnnual,
    evaluateDropout,
  } = useModelEvaluatorController();

  const general = useFormik({
    initialValues: GENERAL_INITIAL,
    validationSchema: simulateSchema,
    onSubmit: (values) => evaluate(values),
  });

  const subject = useFormik({
    initialValues: SUBJECT_INITIAL,
    onSubmit: (values) => evaluateSubject(values),
  });

  const annual = useFormik({
    initialValues: ANNUAL_INITIAL,
    onSubmit: (values) => evaluateAnnual(values),
  });

  const dropout = useFormik({
    initialValues: DROPOUT_INITIAL,
    onSubmit: (values) => evaluateDropout(values),
  });

  return (
    <div className="w-full py-6">
      <div className="mb-5 flex items-center gap-3">
        <Beaker className="size-8 text-chart-4" />
        <div>
          <h1 className="text-2xl font-bold text-text">
            Probador de Modelos Predictivos
          </h1>
          <p className="text-sm text-text-secondary">
            Pruebe escenarios manuales sin recalcular ni guardar riesgo de
            estudiantes reales.
          </p>
        </div>
      </div>

      <div className="mb-5 grid gap-2 md:grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg border px-3 py-3 text-left transition ${
                active
                  ? "border-primary bg-primary/10"
                  : "border-border bg-surface hover:bg-muted"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-bold text-text">
                <Icon className="size-4 text-text-secondary" />
                {tab.label}
              </span>
              <span className="mt-1 block text-xs text-text-secondary">
                {tab.description}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertTriangle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      {activeTab === "general" && (
        <div className="grid gap-6 lg:grid-cols-[26rem_1fr] 2xl:grid-cols-[30rem_1fr]">
          <form
            onSubmit={general.handleSubmit}
            className="space-y-3 rounded-lg border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="font-semibold text-text">Riesgo general</h2>
            <NumberField
              label="Asistencia (%)"
              value={general.values.attendance_rate}
              min={0}
              max={100}
              onChange={(v) => general.setFieldValue("attendance_rate", v)}
            />
            <NumberField
              label="Promedio general"
              value={general.values.average_grade}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) => general.setFieldValue("average_grade", v)}
            />
            <NumberField
              label="Materias reprobadas"
              value={general.values.failing_subjects_count}
              min={0}
              onChange={(v) => general.setFieldValue("failing_subjects_count", v)}
            />
            <NumberField
              label="Faltas graves"
              value={general.values.severe_incidents_count}
              min={0}
              onChange={(v) => general.setFieldValue("severe_incidents_count", v)}
            />
            <NumberField
              label="Faltas leves"
              value={general.values.mild_incidents_count}
              min={0}
              onChange={(v) => general.setFieldValue("mild_incidents_count", v)}
            />
            <NumberField
              label="Tendencia de notas"
              value={general.values.grade_trend_slope ?? 0}
              step={0.1}
              onChange={(v) => general.setFieldValue("grade_trend_slope", v)}
            />
            <SharedContextFields
              values={{
                age_grade_gap: general.values.age_grade_gap ?? 0,
                is_repeat: general.values.is_repeat ?? false,
                has_special_needs: general.values.has_special_needs ?? false,
              }}
              setFieldValue={general.setFieldValue}
            />
            <SubmitBar
              loading={isLoading}
              onReset={() => general.resetForm()}
              label="Comparar"
            />
          </form>
          <GeneralResults result={result} />
        </div>
      )}

      {activeTab === "subject" && (
        <div className="grid gap-6 lg:grid-cols-[26rem_1fr] 2xl:grid-cols-[30rem_1fr]">
          <form
            onSubmit={subject.handleSubmit}
            className="space-y-3 rounded-lg border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="font-semibold text-text">Riesgo por materia</h2>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-text">
                Materia
              </span>
              <select
                value={subject.values.subject_code}
                onChange={(event) =>
                  subject.setFieldValue("subject_code", event.target.value)
                }
                className={`${inputClassname.input} w-full`}
              >
                {["MAT", "FIS", "QUI", "BIO", "LEN", "ING", "SOC", "FIL", "EDU_FIS", "EDU_ART"].map(
                  (code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ),
                )}
              </select>
            </label>
            <NumberField
              label="Nota en materia"
              value={subject.values.grade_in_subject}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) => subject.setFieldValue("grade_in_subject", v)}
            />
            <NumberField
              label="Asistencia en materia (%)"
              value={subject.values.attendance_in_subject}
              min={0}
              max={100}
              onChange={(v) => subject.setFieldValue("attendance_in_subject", v)}
            />
            <NumberField
              label="Promedio formativo"
              value={subject.values.formative_avg_in_subject}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) =>
                subject.setFieldValue("formative_avg_in_subject", v)
              }
            />
            <NumberField
              label="Promedio sumativo"
              value={subject.values.summative_avg_in_subject}
              min={0}
              max={10}
              step={0.1}
              onChange={(v) =>
                subject.setFieldValue("summative_avg_in_subject", v)
              }
            />
            <NumberField
              label="Tendencia en materia"
              value={subject.values.grade_trend_in_subject}
              step={0.1}
              onChange={(v) =>
                subject.setFieldValue("grade_trend_in_subject", v)
              }
            />
            <NumberField
              label="Asistencia general (%)"
              value={subject.values.attendance_rate}
              min={0}
              max={100}
              onChange={(v) => subject.setFieldValue("attendance_rate", v)}
            />
            <SubjectContextFields formik={subject} />
            <SubmitBar
              loading={isLoading}
              onReset={() => subject.resetForm()}
              label="Probar materia"
            />
          </form>
          <ProbabilityResultCard
            title="Prediccion por materia"
            result={subjectResult}
          />
        </div>
      )}

      {activeTab === "annual" && (
        <AnnualLikeTab
          title="Riesgo anual"
          icon={CalendarClock}
          formik={annual}
          result={annualResult}
          loading={isLoading}
          submitLabel="Probar anual"
          resultTitle="Prediccion anual"
        />
      )}

      {activeTab === "dropout" && (
        <AnnualLikeTab
          title="Riesgo de desercion"
          icon={UserRoundX}
          formik={dropout}
          result={dropoutResult}
          loading={isLoading}
          submitLabel="Probar desercion"
          resultTitle="Prediccion de desercion"
        />
      )}
    </div>
  );
}

function SharedContextFields({
  values,
  setFieldValue,
}: {
  values: {
    age_grade_gap: number;
    is_repeat: boolean;
    has_special_needs: boolean;
  };
  setFieldValue: (field: string, value: unknown) => void;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-3">
      <NumberField
        label="Brecha edad-grado"
        value={values.age_grade_gap}
        min={0}
        onChange={(v) => setFieldValue("age_grade_gap", v)}
      />
      <ToggleField
        label="Repitente"
        checked={values.is_repeat}
        onChange={(v) => setFieldValue("is_repeat", v)}
      />
      <ToggleField
        label="Necesidades especiales"
        checked={values.has_special_needs}
        onChange={(v) => setFieldValue("has_special_needs", v)}
      />
    </div>
  );
}

function SubjectContextFields({
  formik,
}: {
  formik: ReturnType<typeof useFormik<SimulateSubjectParamsT>>;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-3">
      <NumberField
        label="Score conducta"
        value={formik.values.conduct_score}
        min={0}
        max={10}
        step={0.1}
        onChange={(v) => formik.setFieldValue("conduct_score", v)}
      />
      <NumberField
        label="Incidentes graves"
        value={formik.values.severe_incidents_count}
        min={0}
        onChange={(v) => formik.setFieldValue("severe_incidents_count", v)}
      />
      <SharedContextFields
        values={formik.values}
        setFieldValue={formik.setFieldValue}
      />
    </div>
  );
}

function AnnualLikeTab({
  title,
  formik,
  result,
  loading,
  submitLabel,
  resultTitle,
}: {
  title: string;
  icon: typeof CalendarClock;
  formik: ReturnType<typeof useFormik<SimulateAnnualParamsT>>;
  result: ProbabilityModelResultT | null;
  loading: boolean;
  submitLabel: string;
  resultTitle: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[26rem_1fr] 2xl:grid-cols-[30rem_1fr]">
      <form
        onSubmit={formik.handleSubmit}
        className="space-y-3 rounded-lg border border-border bg-surface p-5 shadow-sm"
      >
        <h2 className="font-semibold text-text">{title}</h2>
        <NumberField
          label="Periodo del anio"
          value={formik.values.period_index}
          min={1}
          max={10}
          onChange={(v) => formik.setFieldValue("period_index", v)}
        />
        <NumberField
          label="Asistencia (%)"
          value={formik.values.attendance_rate}
          min={0}
          max={100}
          onChange={(v) => formik.setFieldValue("attendance_rate", v)}
        />
        <NumberField
          label="Promedio formativo"
          value={formik.values.formative_avg_normalized}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) =>
            formik.setFieldValue("formative_avg_normalized", v)
          }
        />
        <NumberField
          label="Promedio sumativo"
          value={formik.values.summative_avg_normalized}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) =>
            formik.setFieldValue("summative_avg_normalized", v)
          }
        />
        <NumberField
          label="Materias reprobadas"
          value={formik.values.failing_subjects_count}
          min={0}
          onChange={(v) => formik.setFieldValue("failing_subjects_count", v)}
        />
        <NumberField
          label="Tendencia de notas"
          value={formik.values.grade_trend_slope}
          step={0.1}
          onChange={(v) => formik.setFieldValue("grade_trend_slope", v)}
        />
        <NumberField
          label="Ausencias consecutivas"
          value={formik.values.consecutive_absences_max}
          min={0}
          onChange={(v) =>
            formik.setFieldValue("consecutive_absences_max", v)
          }
        />
        <NumberField
          label="Faltas injustificadas"
          value={formik.values.unjustified_absences}
          min={0}
          onChange={(v) => formik.setFieldValue("unjustified_absences", v)}
        />
        <NumberField
          label="Score conducta"
          value={formik.values.conduct_score}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => formik.setFieldValue("conduct_score", v)}
        />
        <NumberField
          label="Promedio anterior"
          value={formik.values.prev_period_avg_grade}
          min={0}
          max={10}
          step={0.1}
          onChange={(v) => formik.setFieldValue("prev_period_avg_grade", v)}
        />
        <SharedContextFields
          values={formik.values}
          setFieldValue={formik.setFieldValue}
        />
        <SubmitBar
          loading={loading}
          onReset={() => formik.resetForm()}
          label={submitLabel}
        />
      </form>
      <ProbabilityResultCard title={resultTitle} result={result} />
    </div>
  );
}

function SubmitBar({
  loading,
  onReset,
  label,
}: {
  loading: boolean;
  onReset: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 pt-2">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text hover:bg-muted"
      >
        <RotateCcw className="size-4" />
        Reiniciar
      </button>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-fg hover:bg-primary-hover disabled:opacity-50"
      >
        {loading ? "Probando..." : label}
      </button>
    </div>
  );
}
