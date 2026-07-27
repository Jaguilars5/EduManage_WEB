import type { ChangeEvent, FocusEvent } from "react";

import { inputClassname } from "@app/styles/styles";
import { CustomInput } from "@shared/components/Form/CustomInput/CustomInput";

import type { ScoringConfigFormValues } from "./scoring-config.types";

const LEVEL_STYLES = {
  rojo: "border-danger/30 bg-danger-bg",
  amarillo: "border-warning/30 bg-warning-bg",
  verde: "border-success/30 bg-success-bg",
} as const;

const LEVEL_DOT = {
  rojo: "bg-danger",
  amarillo: "bg-warning",
  verde: "bg-success",
} as const;

const thresholdInputClassname = {
  ...inputClassname,
  input:
    "block w-full rounded-lg border border-border/70 bg-surface-secondary/80 px-3 py-2 text-sm text-text shadow-sm transition focus:border-primary focus:bg-surface focus:ring-1 focus:ring-primary placeholder:text-text-muted",
};

interface ThresholdRowProps {
  level: keyof typeof LEVEL_STYLES;
  title: string;
  description: string;
  name: keyof ScoringConfigFormValues;
  value: number;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
  error?: string;
}

function ThresholdRow({
  level,
  title,
  description,
  name,
  value,
  label,
  min,
  max,
  step,
  onChange,
  onBlur,
  error,
}: ThresholdRowProps) {
  return (
    <div className={`rounded-lg border p-3 ${LEVEL_STYLES[level]}`}>
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${LEVEL_DOT[level]}`}
        />
        <span className="text-sm font-semibold text-text">{title}</span>
      </div>
      <p className="mb-2 text-xs text-text-secondary">{description}</p>
      <CustomInput
        type="number"
        name={name}
        label={label}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        error={error}
        className={thresholdInputClassname}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}

interface ThresholdBandsProps {
  values: ScoringConfigFormValues;
  fieldError: (name: keyof ScoringConfigFormValues) => string | undefined;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
}

export function AttendanceThresholdBands({
  values,
  fieldError,
  onChange,
  onBlur,
}: ThresholdBandsProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-text">Asistencia (%)</h3>
      <ThresholdRow
        level="rojo"
        title="Rojo"
        description={`Asistencia menor a ${values.attendance_red_max}%`}
        name="attendance_red_max"
        label="Tope superior de rojo (menor a este %)"
        value={values.attendance_red_max}
        min={0}
        max={100}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("attendance_red_max")}
      />
      <ThresholdRow
        level="amarillo"
        title="Amarillo"
        description={`Desde ${values.attendance_red_max}% hasta menos de ${values.attendance_green_min}% (referencia: hasta ${values.attendance_yellow_max}%)`}
        name="attendance_yellow_max"
        label="Tope de referencia amarillo (%)"
        value={values.attendance_yellow_max}
        min={0}
        max={100}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("attendance_yellow_max")}
      />
      <ThresholdRow
        level="verde"
        title="Verde"
        description={`Asistencia desde ${values.attendance_green_min}%`}
        name="attendance_green_min"
        label="Mínimo para verde (desde este %)"
        value={values.attendance_green_min}
        min={0}
        max={100}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("attendance_green_min")}
      />
    </div>
  );
}

export function GradesThresholdBands({
  values,
  fieldError,
  onChange,
  onBlur,
}: ThresholdBandsProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-text">Promedio (0–10)</h3>
      <ThresholdRow
        level="rojo"
        title="Rojo"
        description={`Promedio menor a ${values.average_red_max}`}
        name="average_red_max"
        label="Tope superior de rojo"
        value={values.average_red_max}
        min={0}
        max={10}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("average_red_max")}
      />
      <ThresholdRow
        level="amarillo"
        title="Amarillo"
        description={`Desde ${values.average_red_max} hasta menos de ${values.average_green_min} (referencia: hasta ${values.average_yellow_max})`}
        name="average_yellow_max"
        label="Tope de referencia amarillo"
        value={values.average_yellow_max}
        min={0}
        max={10}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("average_yellow_max")}
      />
      <ThresholdRow
        level="verde"
        title="Verde"
        description={`Promedio desde ${values.average_green_min}`}
        name="average_green_min"
        label="Mínimo para verde"
        value={values.average_green_min}
        min={0}
        max={10}
        step={0.01}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("average_green_min")}
      />
    </div>
  );
}

export function ConductThresholdBands({
  values,
  fieldError,
  onChange,
  onBlur,
}: ThresholdBandsProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-text">Conducta (incidentes)</h3>
      <ThresholdRow
        level="rojo"
        title="Rojo"
        description={`Faltas graves mayores a ${values.severe_red_min}`}
        name="severe_red_min"
        label="Mínimo de graves para rojo (>)"
        value={values.severe_red_min}
        min={1}
        step={1}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("severe_red_min")}
      />
      <ThresholdRow
        level="amarillo"
        title="Amarillo"
        description={`Faltas leves mayores a ${values.mild_yellow_min}, o graves mayores a ${values.severe_green_max}`}
        name="mild_yellow_min"
        label="Mínimo de leves para amarillo (>)"
        value={values.mild_yellow_min}
        min={1}
        step={1}
        onChange={onChange}
        onBlur={onBlur}
        error={fieldError("mild_yellow_min")}
      />
      <div className={`rounded-lg border p-3 ${LEVEL_STYLES.verde}`}>
        <div className="mb-2 flex items-center gap-2">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${LEVEL_DOT.verde}`}
          />
          <span className="text-sm font-semibold text-text">Verde</span>
        </div>
        <p className="mb-3 text-xs text-text-secondary">
          Graves ≤ {values.severe_green_max} y leves ≤ {values.mild_green_max}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <CustomInput
            type="number"
            name="severe_green_max"
            label="Máximo graves para verde (≤)"
            value={values.severe_green_max}
            onChange={onChange}
            onBlur={onBlur}
            error={fieldError("severe_green_max")}
            className={thresholdInputClassname}
            min={0}
            step={1}
          />
          <CustomInput
            type="number"
            name="mild_green_max"
            label="Máximo leves para verde (≤)"
            value={values.mild_green_max}
            onChange={onChange}
            onBlur={onBlur}
            error={fieldError("mild_green_max")}
            className={thresholdInputClassname}
            min={0}
            step={1}
          />
        </div>
      </div>
    </div>
  );
}
