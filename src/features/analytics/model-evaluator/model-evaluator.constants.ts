export const MODEL_EVALUATOR_ENDPOINTS = {
  SIMULATE: "/api/analytics/student-risk-scores/simulate/",
  SIMULATE_SUBJECT: "/api/analytics/student-risk-scores/simulate_subject/",
  SIMULATE_ANNUAL: "/api/analytics/student-risk-scores/simulate_annual/",
  SIMULATE_DROPOUT: "/api/analytics/student-risk-scores/simulate_dropout/",
} as const;

export const MODEL_EVALUATOR_PERMISSIONS = {
  VIEW: "analytics.view_risk_score",
} as const;
