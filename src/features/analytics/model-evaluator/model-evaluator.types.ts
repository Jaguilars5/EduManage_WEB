import type {
  ScoringEngineT,
  ScoringPresetT,
} from "../scoring-config/scoring-config.types";

export interface SimulateConfigOverridesT {
  preset?: ScoringPresetT;
  engine?: ScoringEngineT;
  weight_conducta?: number;
  weight_asistencia?: number;
  weight_calificaciones?: number;
  attendance_red_max?: number;
  attendance_yellow_max?: number;
  average_red_max?: number;
  average_yellow_max?: number;
  severe_red_min?: number;
  mild_yellow_min?: number;
}

export interface SimulateParamsT {
  attendance_rate: number;
  average_grade: number;
  failing_subjects_count: number;
  severe_incidents_count: number;
  mild_incidents_count: number;
  moderate_incidents_count?: number;
  consecutive_absences_max?: number;
  tardiness_count?: number;
  justified_absences?: number;
  unjustified_absences?: number;
  grade_trend_slope?: number;
  family_notified_ratio?: number;
  prev_period_avg_grade?: number;
  age_grade_gap?: number;
  is_repeat?: boolean;
  has_special_needs?: boolean;
  config_overrides?: SimulateConfigOverridesT;
  try_ml?: boolean;
}

export interface SemaforoRiesgoT {
  nivel: string;
  puntaje_riesgo: number;
  factores_criticos: string[];
  recomendaciones: string[];
}

export interface VariableDetailT {
  nivel: string;
  peso: number;
}

export interface SimulateRulesResultT {
  semaforo_riesgo: SemaforoRiesgoT;
  detalle_por_variable: Record<string, VariableDetailT>;
  model_version: string;
  motor?: "reglas";
}

export interface SimulateMlSuccessT {
  puntaje_riesgo: number;
  nivel: string;
  model_version: string;
}

export interface SimulateMlErrorT {
  error: string;
}

export type SimulateMlResultT = SimulateMlSuccessT | SimulateMlErrorT;

export interface SimulateProductionResultT extends Omit<
  SimulateRulesResultT,
  "motor"
> {
  motor: ScoringEngineT;
}

export interface ConfigUsadaT {
  engine: ScoringEngineT;
  preset: string;
  weight_conducta: number;
  weight_asistencia: number;
  weight_calificaciones: number;
  attendance_red_max: number;
  attendance_yellow_max: number;
  average_red_max: number;
  average_yellow_max: number;
  severe_red_min: number;
  mild_yellow_min: number;
}

export interface SimulateResponseT {
  reglas: SimulateRulesResultT;
  ml: SimulateMlResultT;
  produccion?: SimulateProductionResultT;
  config_usada: ConfigUsadaT;
  config_institucional: ConfigUsadaT;
}

export interface ModelFactorT {
  feature: string;
  label: string;
  importance: number;
  value: number;
}

export interface ProbabilityModelResultT {
  probability?: number | null;
  risk_level?: "bajo" | "medio" | "alto" | "desconocido";
  model_type?: string;
  factors?: ModelFactorT[];
  error?: string;
}

export interface SimulateSubjectParamsT {
  subject_code: string;
  grade_in_subject: number;
  grade_trend_in_subject: number;
  attendance_in_subject: number;
  formative_avg_in_subject: number;
  summative_avg_in_subject: number;
  prev_period_grade_in_subject: number;
  attendance_rate: number;
  consecutive_absences_max: number;
  tardiness_count: number;
  conduct_score: number;
  severe_incidents_count: number;
  age_grade_gap: number;
  is_repeat: boolean;
  has_special_needs: boolean;
}

export interface SimulateAnnualParamsT {
  period_index: number;
  attendance_rate: number;
  consecutive_absences_max: number;
  tardiness_count: number;
  justified_absences: number;
  unjustified_absences: number;
  formative_avg_normalized: number;
  summative_avg_normalized: number;
  grade_trend_slope: number;
  failing_subjects_count: number;
  conduct_score: number;
  severe_incidents_count: number;
  family_notified_ratio: number;
  prev_period_avg_grade: number;
  age_grade_gap: number;
  is_repeat: boolean;
  has_special_needs: boolean;
}

export type SimulateDropoutParamsT = SimulateAnnualParamsT;
