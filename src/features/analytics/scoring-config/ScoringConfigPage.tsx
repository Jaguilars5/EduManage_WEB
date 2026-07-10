import { useFormik } from "formik";
import {
    AlertTriangle, Cpu, FlaskConical, Info, RotateCcw, Save, Scale, Settings2, SlidersHorizontal
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { PROTECTED_ROUTES } from "@app/routes";
import { toast } from "@shared/components/toastUtils";

import { ENGINE_OPTIONS, PRESET_OPTIONS, WEIGHT_SUM } from "./scoring-config.constants";
import { useScoringConfigController } from "./scoring-config.controller";
import { scoringConfigSchema, toFormValues, weightSum } from "./scoring-config.utils";
import {
    AttendanceThresholdBands, ConductThresholdBands, GradesThresholdBands
} from "./ThresholdBands";

import type {
  ScoringConfigFormValues,
  ScoringPresetT,
} from "./scoring-config.types";
const EMPTY_VALUES: ScoringConfigFormValues = {
  engine: "reglas",
  weight_conducta: 30,
  weight_asistencia: 35,
  weight_calificaciones: 35,
  attendance_red_max: 70,
  attendance_yellow_max: 85,
  attendance_green_min: 85.01,
  average_red_max: 6,
  average_yellow_max: 7,
  average_green_min: 7.01,
  severe_red_min: 3,
  mild_yellow_min: 5,
  severe_green_max: 0,
  mild_green_max: 5,
};

const PRESET_LABELS: Record<string, string> = {
  conservador: "Conservador",
  equilibrado: "Equilibrado",
  estricto: "Estricto",
  personalizado: "Personalizado",
};

export default function ScoringConfigPage() {
  const navigate = useNavigate();
  const {
    config,
    isLoading,
    error,
    loadConfig,
    save,
    applyPreset,
    resetError,
  } = useScoringConfigController();

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const formik = useFormik<ScoringConfigFormValues>({
    initialValues: config ? toFormValues(config) : EMPTY_VALUES,
    validationSchema: scoringConfigSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await save({ ...values, preset: "personalizado" });
        toast("Configuración guardada correctamente.", "success");
      } catch {
        toast("No se pudo guardar la configuración.", "error");
      }
    },
  });

  const total = useMemo(
    () =>
      weightSum({
        weight_conducta: Number(formik.values.weight_conducta),
        weight_asistencia: Number(formik.values.weight_asistencia),
        weight_calificaciones: Number(formik.values.weight_calificaciones),
      }),
    [
      formik.values.weight_conducta,
      formik.values.weight_asistencia,
      formik.values.weight_calificaciones,
    ],
  );

  const sumOk = Math.abs(total - WEIGHT_SUM) <= 0.01;
  const isRulesEngine = formik.values.engine === "reglas";
  const isMlEngine = formik.values.engine === "ML";

  const handleApplyPreset = async (preset: ScoringPresetT) => {
    try {
      await applyPreset(preset);
      toast(`Preset "${PRESET_LABELS[preset]}" aplicado.`, "success");
    } catch {
      toast("No se pudo aplicar el preset.", "error");
    }
  };

  const fieldError = (
    name: keyof ScoringConfigFormValues,
  ): string | undefined =>
    formik.touched[name] && formik.errors[name]
      ? (formik.errors[name] as string)
      : undefined;

  if (isLoading && !config) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-72 animate-pulse rounded bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Settings2 className="size-7 text-primary" />
          <div>
            <h1 className="text-2xl font-extrabold text-text">
              Motor de Riesgo Académico
            </h1>
            <p className="mt-0.5 text-sm text-text-secondary">
              {isRulesEngine
                ? "Motor de reglas activo: configure pesos y umbrales del semáforo"
                : "Modelo ML activo: el puntaje lo define el modelo entrenado"}
            </p>
          </div>
        </div>
        {config && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isMlEngine
                ? "bg-primary-soft text-primary"
                : "bg-muted text-text-secondary"
            }`}
          >
            {isMlEngine
              ? "Producción: ML"
              : `Preset reglas: ${PRESET_LABELS[config.preset] ?? config.preset}`}
          </span>
        )}
      </div>

      <form onSubmit={formik.handleSubmit} className="space-y-6">
        {/* Motor activo — siempre visible */}
        <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Cpu className="size-5 text-text-secondary" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-text-secondary">
              Motor activo en producción
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {ENGINE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                  formik.values.engine === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="engine"
                  value={option.value}
                  checked={formik.values.engine === option.value}
                  onChange={() => formik.setFieldValue("engine", option.value)}
                  className="mt-0.5 size-4 text-primary focus:ring-primary"
                />
                <span>
                  <span className="block text-sm font-medium text-text">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-text-secondary">
                    {option.description}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {isMlEngine && (
          <div className="flex gap-3 rounded-xl border border-chart-4/30 bg-chart-4/5 px-4 py-4 text-sm text-chart-4">
            <FlaskConical className="mt-0.5 size-5 shrink-0 text-chart-4" />
            <div className="space-y-2">
              <p className="font-semibold">Configuración del modelo ML</p>
              <p className="opacity-90">
                El puntaje en producción es la probabilidad de reprobar estimada
                por la regresión logística. No se ajusta desde esta pantalla:
                los pesos y umbrales del motor de reglas quedan ocultos porque
                no afectan al ML.
              </p>
              <ul className="list-inside list-disc space-y-0.5 opacity-80">
                <li>
                  Entrenar o actualizar el modelo:{" "}
                  <code className="rounded bg-chart-4/10 px-1 text-xs">
                    python manage.py train_risk_model
                  </code>
                </li>
                <li>
                  Si el artefacto no existe, el sistema usa el motor de reglas
                  como respaldo (con la última configuración de reglas
                  guardada).
                </li>
              </ul>
              <button
                type="button"
                onClick={() =>
                  navigate(PROTECTED_ROUTES.ANALYTICS_MODEL_EVALUATOR)
                }
                className="mt-1 text-xs font-semibold text-chart-4 underline hover:opacity-80"
              >
                Abrir simulador para comparar reglas vs ML
              </button>
            </div>
          </div>
        )}

        {isRulesEngine && (
          <div className="flex gap-3 rounded-xl border border-info/30 bg-info-bg px-4 py-3 text-sm text-info">
            <Info className="mt-0.5 size-5 shrink-0 text-info" />
            <p>
              Configure abajo los <strong>pesos</strong> y{" "}
              <strong>umbrales</strong> del semáforo heurístico. Si más adelante
              activa ML, esta configuración se conserva como respaldo y para el
              detalle por variable.
            </p>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
            <AlertTriangle className="size-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => {
                resetError();
                loadConfig();
              }}
              className="flex items-center gap-1 rounded-md border border-danger/30 bg-surface px-2 py-1 text-xs font-medium text-danger transition hover:bg-danger-bg"
            >
              <RotateCcw className="size-3" />
              Reintentar
            </button>
          </div>
        )}

        {isRulesEngine && (
          <>
            <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-text-secondary">
                Presets del motor de reglas
              </h2>
              <p className="mb-3 text-xs text-text-secondary">
                Atajos para pesos y umbrales heurísticos.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {PRESET_OPTIONS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => handleApplyPreset(preset.value)}
                    className={`flex flex-col rounded-lg border p-3 text-left transition hover:border-primary hover:bg-primary/5 ${
                      config?.preset === preset.value
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <span className="text-sm font-bold text-text">
                      {preset.label}
                    </span>
                    <span className="mt-1 text-xs text-text-secondary">
                      {preset.description}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="size-5 text-text-secondary" />
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wide text-text-secondary">
                      Pesos del motor de reglas
                    </h2>
                    <p className="text-xs text-text-secondary">
                      Ponderación entre conducta, asistencia y calificaciones
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    sumOk
                      ? "bg-success-bg text-success"
                      : "bg-danger-bg text-danger"
                  }`}
                >
                  Total: {total}% / {WEIGHT_SUM}%
                </span>
              </div>

              <div className="space-y-5">
                {(
                  [
                    ["weight_conducta", "Conducta"],
                    ["weight_asistencia", "Asistencia"],
                    ["weight_calificaciones", "Calificaciones"],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-sm font-medium text-text">
                        {label}
                      </label>
                      <span className="text-sm font-semibold text-text">
                        {Number(formik.values[field])}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Number(formik.values[field])}
                      onChange={(e) =>
                        formik.setFieldValue(field, Number(e.target.value))
                      }
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary"
                    />
                    {fieldError(field) && (
                      <p className="mt-1 text-xs text-danger">
                        {fieldError(field)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              {!sumOk && (
                <p className="mt-3 text-xs text-danger">
                  Los pesos deben sumar exactamente {WEIGHT_SUM}%.
                </p>
              )}
            </section>

            <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Scale className="size-5 text-text-secondary" />
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wide text-text-secondary">
                    Umbrales del motor de reglas
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Cortes rojo, amarillo y verde por asistencia, promedio y
                    conducta
                  </p>
                </div>
              </div>
              <div className="grid gap-6 lg:grid-cols-3">
                <AttendanceThresholdBands
                  values={formik.values}
                  fieldError={fieldError}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <GradesThresholdBands
                  values={formik.values}
                  fieldError={fieldError}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <ConductThresholdBands
                  values={formik.values}
                  fieldError={fieldError}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>
            </section>
          </>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => formik.resetForm()}
            disabled={formik.isSubmitting || !formik.dirty}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="size-4" />
            Descartar
          </button>
          <button
            type="submit"
            disabled={formik.isSubmitting || (isRulesEngine && !sumOk)}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-fg transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="size-4" />
            {formik.isSubmitting ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
