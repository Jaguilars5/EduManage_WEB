export type ScoringEngineT = "reglas" | "ML";

export type ScoringPresetT =
  "conservador" | "equilibrado" | "estricto" | "personalizado";

export type RiskModelTypeT = "general" | "subject" | "annual" | "dropout";

export type RiskTrainingPresetT = "balanced" | "fast" | "robust";

export interface RiskTrainingParamsT {
  n_estimators: number;
  max_depth: number;
  min_samples_leaf: number;
  class_weight: "balanced" | "none";
  cv_splits: number;
  random_state: number;
}

export interface TrainRiskModelRequestT {
  model_type: RiskModelTypeT;
  preset: RiskTrainingPresetT;
  training_params?: RiskTrainingParamsT;
}

export interface RiskScoringConfigT {
  id: number;
  engine: ScoringEngineT;
  preset: ScoringPresetT;
  weight_conducta: number;
  weight_asistencia: number;
  weight_calificaciones: number;
  attendance_red_max: number;
  attendance_yellow_max: number;
  attendance_green_min: number;
  average_red_max: number;
  average_yellow_max: number;
  average_green_min: number;
  severe_red_min: number;
  mild_yellow_min: number;
  severe_green_max: number;
  mild_green_max: number;
  score_red_min: number;
  score_yellow_min: number;
  created_at: string;
  updated_at: string;
}

export interface ScoringConfigFormValues {
  engine: ScoringEngineT;
  weight_conducta: number;
  weight_asistencia: number;
  weight_calificaciones: number;
  attendance_red_max: number;
  attendance_yellow_max: number;
  attendance_green_min: number;
  average_red_max: number;
  average_yellow_max: number;
  average_green_min: number;
  severe_red_min: number;
  mild_yellow_min: number;
  severe_green_max: number;
  mild_green_max: number;
}

export type ScoringConfigUpdateDataT = Partial<ScoringConfigFormValues> & {
  preset?: ScoringPresetT;
};

export interface TrainRiskModelResultT {
  model_type: RiskModelTypeT;
  command: string;
  preset: RiskTrainingPresetT;
  training_params: RiskTrainingParamsT;
  output: string;
  error_output: string;
}

export interface ScoringConfigServiceT {
  get(): Promise<RiskScoringConfigT>;
  update(data: ScoringConfigUpdateDataT): Promise<RiskScoringConfigT>;
  applyPreset(preset: ScoringPresetT): Promise<RiskScoringConfigT>;
  trainModel(request: TrainRiskModelRequestT): Promise<TrainRiskModelResultT>;
}
