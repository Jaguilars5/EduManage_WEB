export interface StudentDashboardData {
  enrollment: { id: number; section_name: string };
  activePeriodId: number | null;
  overallAverage: number | null;
  attendanceRate: number | null;
  attendanceSummary: {
    present: number;
    absent: number;
    late: number;
    justified: number;
    total: number;
  };
  totalSubjects: number;
  recoverySubjects: number;
  subjects: {
    name: string;
    average: number | null;
    qualitativeScale: string | null;
    isFailing: boolean;
  }[];
  conductEval: { scale: number; scaleName: string } | null;
}
