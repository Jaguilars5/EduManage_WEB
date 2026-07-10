export * from "./analytics.types";
export * from "./analytics.constants";
export * from "./analytics.service";
export * from "./analytics.slice";
export { default as analyticsReducer } from "./analytics.slice";
export * from "./analytics.utils";

// Risk scores module
export type {
  RiskScoreListParamsT,
  RecalculatePeriodParamsT,
  FeatureSnapshotListParamsT,
} from "./analytics.types";
export {
  riskScoreReducer,
  RiskScoreListPage,
  RiskScoreDetailPage,
} from "./risk-scores";

// Dashboard hooks
export {
  useDirectorDashboard,
  useTeacherDashboard,
} from "./hooks/useAnalyticsController";

// Early alerts module (explicit re-exports to avoid slice action name conflicts)
export type {
  EarlyAlertT,
  EarlyAlertOrderingT,
  EarlyAlertFiltersT,
  EarlyAlertListParamsT,
  EarlyAlertGetParamsT,
  EarlyAlertDeleteParamsT,
  EarlyAlertServiceT,
  EarlyAlertMarkAttendedParamsT,
  AlertTypeT,
  UrgencyLevelT,
} from "./early-alerts/early-alerts.types";
export {
  EARLY_ALERT_BASE_URL,
  EARLY_ALERT_ENDPOINTS,
  EARLY_ALERT_PERMISSIONS,
} from "./early-alerts/early-alerts.constants";
export {
  earlyAlertService,
  earlyAlertReducer,
  EarlyAlertPage,
  useEarlyAlertController,
} from "./early-alerts";

// Scoring config module (explicit re-exports to avoid slice action name conflicts)
export {
  ScoringConfigPage,
  scoringConfigReducer,
  useScoringConfigController,
} from "./scoring-config";
export type {
  RiskScoringConfigT,
  ScoringConfigFormValues,
  ScoringEngineT,
  ScoringPresetT,
} from "./scoring-config";

// Model evaluator module
export {
  ModelEvaluatorPage,
  useModelEvaluatorController,
} from "./model-evaluator";
export type { SimulateParamsT, SimulateResponseT } from "./model-evaluator";

// Academic Risk (annual + subject + annual-risk)
export { AcademicRiskPage } from "./pages";
