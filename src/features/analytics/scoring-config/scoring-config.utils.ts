import * as Yup from "yup";

import { WEIGHT_MAX, WEIGHT_MIN, WEIGHT_SUM } from "./scoring-config.constants";

import type {
  RiskScoringConfigT,
  ScoringConfigFormValues,
} from "./scoring-config.types";

export const toFormValues = (
  config: RiskScoringConfigT,
): ScoringConfigFormValues => ({
  engine: config.engine,
  weight_conducta: config.weight_conducta,
  weight_asistencia: config.weight_asistencia,
  weight_calificaciones: config.weight_calificaciones,
  attendance_red_max: config.attendance_red_max,
  attendance_yellow_max: config.attendance_yellow_max,
  attendance_green_min: config.attendance_green_min,
  average_red_max: config.average_red_max,
  average_yellow_max: config.average_yellow_max,
  average_green_min: config.average_green_min,
  severe_red_min: config.severe_red_min,
  mild_yellow_min: config.mild_yellow_min,
  severe_green_max: config.severe_green_max,
  mild_green_max: config.mild_green_max,
});

export const weightSum = (values: {
  weight_conducta: number;
  weight_asistencia: number;
  weight_calificaciones: number;
}): number =>
  Number(
    (
      Number(values.weight_conducta || 0) +
      Number(values.weight_asistencia || 0) +
      Number(values.weight_calificaciones || 0)
    ).toFixed(2),
  );

const weightField = (label: string) =>
  Yup.number()
    .typeError(`${label} debe ser un número`)
    .required(`${label} es obligatorio`)
    .min(WEIGHT_MIN, `${label} debe ser al menos ${WEIGHT_MIN}%`)
    .max(WEIGHT_MAX, `${label} no puede superar ${WEIGHT_MAX}%`);

export const scoringConfigSchema = Yup.object({
  engine: Yup.string().oneOf(["reglas", "ML"]).required(),
  weight_conducta: weightField("El peso de conducta"),
  weight_asistencia: weightField("El peso de asistencia"),
  weight_calificaciones: weightField("El peso de calificaciones"),
  attendance_red_max: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(100, "Máximo 100"),
  attendance_yellow_max: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(100, "Máximo 100")
    .test(
      "attendance-yellow",
      "Amarillo debe ser mayor que rojo",
      function (value) {
        const { attendance_red_max } = this.parent;
        return value == null || attendance_red_max == null
          ? true
          : attendance_red_max < value;
      },
    ),
  attendance_green_min: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(100, "Máximo 100")
    .test(
      "attendance-green",
      "Verde debe ser mayor que amarillo",
      function (value) {
        const { attendance_yellow_max } = this.parent;
        return value == null || attendance_yellow_max == null
          ? true
          : attendance_yellow_max < value;
      },
    ),
  average_red_max: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(10, "Máximo 10"),
  average_yellow_max: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(10, "Máximo 10")
    .test(
      "average-yellow",
      "Amarillo debe ser mayor que rojo",
      function (value) {
        const { average_red_max } = this.parent;
        return value == null || average_red_max == null
          ? true
          : average_red_max < value;
      },
    ),
  average_green_min: Yup.number()
    .typeError("Debe ser un número")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .max(10, "Máximo 10")
    .test(
      "average-green",
      "Verde debe ser mayor que amarillo",
      function (value) {
        const { average_yellow_max } = this.parent;
        return value == null || average_yellow_max == null
          ? true
          : average_yellow_max < value;
      },
    ),
  severe_red_min: Yup.number()
    .typeError("Debe ser un número entero")
    .integer("Debe ser un número entero")
    .required("Obligatorio")
    .min(1, "Mínimo 1"),
  mild_yellow_min: Yup.number()
    .typeError("Debe ser un número entero")
    .integer("Debe ser un número entero")
    .required("Obligatorio")
    .min(1, "Mínimo 1"),
  severe_green_max: Yup.number()
    .typeError("Debe ser un número entero")
    .integer("Debe ser un número entero")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .test(
      "severe-green",
      "Verde debe permitir menos graves que el umbral rojo",
      function (value) {
        const { severe_red_min } = this.parent;
        return value == null || severe_red_min == null
          ? true
          : value <= severe_red_min;
      },
    ),
  mild_green_max: Yup.number()
    .typeError("Debe ser un número entero")
    .integer("Debe ser un número entero")
    .required("Obligatorio")
    .min(0, "Mínimo 0")
    .test(
      "mild-green",
      "Verde debe permitir menos leves que el umbral amarillo",
      function (value) {
        const { mild_yellow_min } = this.parent;
        return value == null || mild_yellow_min == null
          ? true
          : value <= mild_yellow_min;
      },
    ),
}).test(
  "weights-sum-100",
  `Los pesos deben sumar ${WEIGHT_SUM}%`,
  function (values) {
    if (!values) return true;
    const sum = weightSum(values);
    if (Math.abs(sum - WEIGHT_SUM) <= 0.01) return true;
    return this.createError({
      path: "weight_calificaciones",
      message: `Los pesos deben sumar ${WEIGHT_SUM}% (actual: ${sum}%)`,
    });
  },
);
