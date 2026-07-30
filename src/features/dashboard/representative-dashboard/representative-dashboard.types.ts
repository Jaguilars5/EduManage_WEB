export interface RepresentadoDashboardT {
  studentId: number;
  enrollmentId: number | null;
  studentName: string;
  sectionName: string | null;
  attendanceRate: number | null;
  attendanceSummary: {
    present: number;
    absent: number;
    late: number;
    justified: number;
    total: number;
  };
  overallAverage: number | null;
  subjects: { name: string; average: number | null; isFailing: boolean }[];
  conduct: string | null;
  activeAlerts: number;
}

export interface RepresentativeDashboardDataT {
  representados: RepresentadoDashboardT[];
  totalRepresentados: number;
  activePeriodId: number | null;
}
