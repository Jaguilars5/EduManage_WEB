export type RiskLabelT = "rojo" | "amarillo" | "verde";
export type RiskTypeT = "general" | "annual" | "dropout";
export type AlertTypeT =
  | "low_attendance"
  | "failing_grades"
  | "behavioral"
  | "dropout_risk"
  | "socioemotional";
export type UrgencyLevelT = "low" | "medium" | "high" | "critical";

export interface RiskDistributionT {
  rojo: number;
  amarillo: number;
  verde: number;
}

export interface DashboardOverviewT {
  period_id: number;
  total_students: number;
  attendance_rate_avg: number;
  formative_avg: number;
  summative_avg: number;
  failing_count: number;
  risk_distribution: RiskDistributionT;
  active_alerts: number;
  avg_severe_incidents: number;
}

export type RiskDistributionByGradeT = Record<
  string,
  RiskDistributionT & { total: number }
>;

export interface StudentAtRiskT {
  student_id: number;
  student_name: string;
  risk_score: number;
  risk_label: RiskLabelT;
}

export interface EnrollmentTrendPointT {
  month: string;
  count: number;
}

export interface SchoolYearEnrollmentT {
  school_year_id: number;
  start_date: string;
  end_date: string;
  name: string;
  total_enrollments: number;
}

export interface CumulativeEnrollmentPointT {
  date: string;
  cumulative_count: number;
  month: string;
}

export interface EarlyAlertT {
  id: number;
  enrollment: number;
  enrollment_name: string;
  academic_period: number;
  academic_period_name: string;
  alert_type: AlertTypeT | null;
  description: string;
  urgency_level: UrgencyLevelT | null;
  attended: boolean;
  attended_by_user: number | null;
  attended_by_user_name: string;
  detected_at: string;
  attended_at: string | null;
  response_actions: string;
  created_at: string;
  updated_at: string;
}

export interface SectionSummaryT {
  section_id: number;
  total_students: number;
  attendance_rate_avg: number;
  formative_avg: number;
  risk_distribution: RiskDistributionT;
}

export interface FeatureImportanceT {
  feature: string;
  importance: number;
}

export interface StudentRiskScoreT {
  id: number;
  enrollment: number;
  enrollment_name: string;
  academic_period: number;
  academic_period_name: string;
  risk_score: number;
  risk_label: RiskLabelT;
  model_version: string;
  calculated_at: string;
  risk_factors: StudentRiskFactorT[];
  feature_importances: FeatureImportanceT[] | null;
}

export interface StudentRiskFactorT {
  id: number;
  student_risk_score: number;
  risk_factor: number;
  risk_factor_name: string;
  contribution_weight: number;
  created_at: string;
}

export interface StudentFeatureSnapshotT {
  id: number;
  enrollment: number;
  enrollment_name: string;
  academic_period: number;
  academic_period_name: string;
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
  prev_period_avg_grade: number | null;
  age_grade_gap: number;
  is_repeat: boolean;
  has_special_needs: boolean;
  created_at: string;
  updated_at: string;
}

export interface BatchCalcResultT {
  task_id: string | null;
  status: "PENDING" | "NO_STUDENTS";
}

export interface DashboardOverviewParamsT {
  period_id: number;
}

export interface StudentsAtRiskParamsT {
  period_id: number;
  risk_label?: RiskLabelT;
}

export interface SectionSummaryParamsT {
  section_id: number;
}

export interface EnrollmentTrendParamsT {
  school_year_id?: number;
}

export interface EarlyAlertListParamsT {
  page?: number;
  pageSize?: number;
  ordering?: string;
  attended?: boolean;
  urgency_level?: UrgencyLevelT;
  search?: string;
}

export interface RiskScoreListParamsT {
  page?: number;
  pageSize?: number;
  search?: string;
  risk_label?: RiskLabelT;
  risk_type?: RiskTypeT;
  academic_period?: number;
  enrollment?: number;
  ordering?: string;
}

export interface FeatureSnapshotListParamsT {
  enrollment?: number;
  academic_period?: number;
}

export interface RecalculatePeriodParamsT {
  academic_period_id: number;
  risk_type?: RiskTypeT;
}

export interface CalculateRiskParamsT {
  student_id: number;
  academic_period_id: number;
}

export interface FailingSubjectT {
  subject: string;
  fail_count: number;
  total: number;
  fail_rate: number;
}

export interface UnattendedAlertsSummaryT {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface DecliningStudentT {
  student_id: number;
  student_name: string;
  grade_trend_slope: number;
  section: string;
}

export interface NearThresholdT {
  yellow_to_red: StudentAtRiskT[];
  green_to_yellow: StudentAtRiskT[];
}

export interface RiskFactorBreakdownT {
  factor: string;
  avg_weight: number;
}

export interface RecentIncidentT {
  id: number;
  student_name: string;
  incident_type: string;
  severity: string;
  incident_date: string;
  family_notified: boolean;
}

export interface SpecialNeedsGapT {
  with_needs: {
    count: number;
    fail_rate: number;
    avg_formative: number;
  };
  without_needs: {
    count: number;
    fail_rate: number;
    avg_formative: number;
  };
  fail_rate_gap: number;
}

export interface CriticalAlertT {
  id: number;
  enrollment_name: string;
  description: string;
  urgency_level: UrgencyLevelT | null;
  section: string;
  detected_at: string;
}

export interface DirectorDashboardParamsT {
  period_id: number;
  school_year_id?: number;
  risk_type?: RiskTypeT;
  include_risk_by_city?: boolean;
  include_risk_by_parish?: boolean;
  include_special_needs_gap?: boolean;
}

export interface DirectorDashboardResponseT {
  period_id: number;
  total_students: number;
  attendance_rate_avg: number;
  formative_avg: number;
  summative_avg: number;
  failing_count: number;
  risk_distribution: RiskDistributionT;
  active_alerts: number;
  avg_severe_incidents: number;
  risk_by_grade: RiskDistributionByGradeT;
  enrollment_trend: EnrollmentTrendPointT[];
  failing_subjects: FailingSubjectT[];
  unattended_alerts_summary: UnattendedAlertsSummaryT;
  risk_factor_breakdown: RiskFactorBreakdownT[];
  declining_students: DecliningStudentT[];
  near_threshold: NearThresholdT;
  critical_alerts: CriticalAlertT[];
  recent_incidents: RecentIncidentT[];
  risk_by_city?: RiskDistributionByGradeT;
  risk_by_parish?: RiskDistributionByGradeT;
  special_needs_gap?: SpecialNeedsGapT;
}

export interface TeacherDashboardParamsT {
  period_id: number;
}

export interface SectionPerformanceT {
  section_id: number;
  section_name: string;
  subject: string;
  total_students: number;
  attendance_rate_avg: number;
  formative_avg: number;
  risk_distribution: RiskDistributionT;
  pending_grading: number;
}

export interface PendingGradingT {
  activity_id: number;
  title: string;
  section_name: string;
  subject: string;
  total_students: number;
  graded: number;
  pending: number;
  due_date: string;
}

export interface UpcomingActivityT {
  activity_id: number;
  title: string;
  type: string;
  section_name: string;
  subject: string;
  due_date: string;
}

export interface StudentNearThresholdT {
  student_id: number;
  student_name: string;
  risk_score: number;
  risk_label: RiskLabelT;
  section: string;
}

export interface TeacherDashboardResponseT {
  total_students: number;
  attendance_rate_avg: number;
  formative_avg: number;
  active_alerts: number;
  courses_count: number;
  sections_performance: SectionPerformanceT[];
  pending_grading: PendingGradingT[];
  upcoming_activities: UpcomingActivityT[];
  risk_distribution: RiskDistributionT;
  declining_students: DecliningStudentT[];
  critical_alerts: CriticalAlertT[];
  students_near_threshold: StudentNearThresholdT[];
}

export interface AnnualSubjectSummaryT {
  subject_code: string;
  subject_name: string;
  annual_final_avg: string;
  is_failing: boolean;
  promotion_status: string | null;
  is_finalized: boolean;
}

export interface StudentAnnualReportT {
  enrollment_id: number;
  school_year_id: number;
  school_year_name: string | null;
  year_failed: boolean;
  subjects: AnnualSubjectSummaryT[];
}

export interface FactorDetailT {
  feature: string;
  label: string;
  importance: number;
  value: number;
}

export interface SubjectRiskPredictionT {
  subject_code: string;
  subject_name?: string;
  probability: number | null;
  risk_level: string;
  error?: string;
  factors?: FactorDetailT[];
}

export interface AnnualRiskPredictionT {
  probability: number | null;
  risk_level: string;
  error?: string;
  factors?: FactorDetailT[];
}

export interface AnalyticsServiceT {
  getOverview(params: DashboardOverviewParamsT): Promise<DashboardOverviewT>;
  getRiskDistribution(
    params: DashboardOverviewParamsT,
  ): Promise<RiskDistributionByGradeT>;
  getStudentsAtRisk(params: StudentsAtRiskParamsT): Promise<StudentAtRiskT[]>;
  getSectionSummary(params: SectionSummaryParamsT): Promise<SectionSummaryT>;
  getEnrollmentTrend(
    params?: EnrollmentTrendParamsT,
  ): Promise<EnrollmentTrendPointT[]>;
  getDirectorDashboard(
    params: DirectorDashboardParamsT,
  ): Promise<DirectorDashboardResponseT>;
  getTeacherDashboard(
    params: TeacherDashboardParamsT,
  ): Promise<TeacherDashboardResponseT>;
  listEarlyAlerts(params?: EarlyAlertListParamsT): Promise<EarlyAlertT[]>;
  listRiskScores(
    params?: RiskScoreListParamsT,
  ): Promise<{ results: StudentRiskScoreT[]; count: number }>;
  getRiskScore(id: number): Promise<StudentRiskScoreT>;
  listFeatureSnapshots(
    params?: FeatureSnapshotListParamsT,
  ): Promise<StudentFeatureSnapshotT[]>;
  recalculatePeriod(
    params: RecalculatePeriodParamsT,
  ): Promise<BatchCalcResultT>;
  calculateRisk(params: CalculateRiskParamsT): Promise<BatchCalcResultT>;
  getStudentAnnualReport(
    enrollmentId: number,
    schoolYearId?: number,
  ): Promise<StudentAnnualReportT>;
  predictSubjectRisk(
    enrollmentId: number,
    subjectCode: string,
    academicPeriodId: number,
  ): Promise<SubjectRiskPredictionT>;
  predictAnnualRisk(
    enrollmentId: number,
    academicPeriodId: number,
  ): Promise<AnnualRiskPredictionT>;
}
