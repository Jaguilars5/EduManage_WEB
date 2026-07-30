import { useEffect, useReducer } from "react";

import { academicPeriodService } from "@features/academic/academic-period";
import { useRepresentados } from "@features/representative/useRepresentados";
import { studentApiService } from "@features/student/student.service";

import type { AcademicPeriodT } from "@features/academic/academic-period";
import type {
  AttendanceRecord,
  BehaviorEvaluationRaw,
  PeriodGradeSummaryRaw,
} from "@features/student/student.types";
import type {
  RepresentadoDashboardT,
  RepresentativeDashboardDataT,
} from "../representative-dashboard.types";

interface State {
  data: RepresentativeDashboardDataT | null;
  loading: boolean;
  error: string | null;
}

type Action =
  | { type: "loading" }
  | { type: "success"; data: RepresentativeDashboardDataT }
  | { type: "error"; error: string };

function reducer(_s: State, a: Action): State {
  switch (a.type) {
    case "loading":
      return { data: null, loading: true, error: null };
    case "success":
      return { data: a.data, loading: false, error: null };
    case "error":
      return { data: null, loading: false, error: a.error };
  }
}

function computeAttendance(attendance: AttendanceRecord[]) {
  let present = 0;
  let absent = 0;
  let late = 0;
  let justified = 0;
  attendance.forEach((r) => {
    const n = r.attendance_status_name.toLowerCase();
    if (n.includes("presente")) present++;
    else if (n.includes("ausente") || n.includes("falta")) absent++;
    else if (n.includes("atraso") || n.includes("tardanza")) late++;
    else if (n.includes("justificado")) justified++;
  });
  const total = attendance.length;
  const rate = total > 0 ? Math.round((present / total) * 100) : null;
  return { present, absent, late, justified, total, rate };
}

function computeGrades(summaries: PeriodGradeSummaryRaw[]) {
  const subjects = summaries.map((s) => ({
    name: s.subject_offering_name,
    average:
      s.final_avg_truncated != null ? Number(s.final_avg_truncated) : null,
    isFailing: s.is_failing,
  }));
  const validAverages = subjects
    .filter((s) => s.average !== null && !Number.isNaN(s.average))
    .map((s) => s.average as number);
  const overallAverage =
    validAverages.length > 0
      ? Math.round(
          (validAverages.reduce((a, b) => a + b, 0) / validAverages.length) *
            10,
        ) / 10
      : null;
  return { subjects, overallAverage };
}

export const useRepresentativeDashboard = () => {
  const {
    representados,
    loading: loadingReps,
    error: errorReps,
  } = useRepresentados();
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (loadingReps) return;
    if (errorReps) {
      dispatch({ type: "error", error: errorReps });
      return;
    }
    if (representados.length === 0) {
      dispatch({
        type: "success",
        data: {
          representados: [],
          totalRepresentados: 0,
          activePeriodId: null,
        },
      });
      return;
    }

    let cancelled = false;
    dispatch({ type: "loading" });

    (async () => {
      try {
        const { items: periods } = await academicPeriodService.list({
          page: 1,
          pageSize: 100,
        });
        const now = new Date();
        const activePeriod =
          periods.find(
            (p: AcademicPeriodT) =>
              p.is_active && new Date(p.start_date) <= now,
          ) ?? periods[0];
        const periodId = activePeriod?.id;

        const dashboards = await Promise.all(
          representados.map(async (rep): Promise<RepresentadoDashboardT> => {
            try {
              const enrollment = await studentApiService.getActiveEnrollment(
                rep.studentId,
              );
              const [attendance, summaries, conductResults] = await Promise.all(
                [
                  studentApiService.getAttendances(enrollment.id),
                  periodId
                    ? studentApiService.getPeriodGradeSummaries(
                        enrollment.id,
                        periodId,
                      )
                    : Promise.resolve([] as PeriodGradeSummaryRaw[]),
                  studentApiService.getBehaviorEvaluations(enrollment.id),
                ],
              );

              const att = computeAttendance(attendance);
              const { subjects, overallAverage } = computeGrades(summaries);

              const conductEval = conductResults[0] as
                BehaviorEvaluationRaw | undefined;
              const conduct = conductEval
                ? `${conductEval.final_scale ?? conductEval.calculated_scale} - ${conductEval.final_scale_name ?? conductEval.calculated_scale_name}`
                : null;

              return {
                studentId: rep.studentId,
                enrollmentId: enrollment.id,
                studentName: rep.name,
                sectionName: rep.sectionName,
                attendanceRate: att.rate,
                attendanceSummary: {
                  present: att.present,
                  absent: att.absent,
                  late: att.late,
                  justified: att.justified,
                  total: att.total,
                },
                overallAverage,
                subjects,
                conduct,
                activeAlerts: 0,
              };
            } catch {
              return {
                studentId: rep.studentId,
                enrollmentId: null,
                studentName: rep.name,
                sectionName: rep.sectionName,
                attendanceRate: null,
                attendanceSummary: {
                  present: 0,
                  absent: 0,
                  late: 0,
                  justified: 0,
                  total: 0,
                },
                overallAverage: null,
                subjects: [],
                conduct: null,
                activeAlerts: 0,
              };
            }
          }),
        );

        if (!cancelled)
          dispatch({
            type: "success",
            data: {
              representados: dashboards,
              totalRepresentados: dashboards.length,
              activePeriodId: periodId ?? null,
            },
          });
      } catch {
        if (!cancelled)
          dispatch({
            type: "error",
            error: "Error al cargar los datos del panel",
          });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [representados, loadingReps, errorReps]);

  return {
    data: state.data,
    loading: loadingReps || state.loading,
    error: state.error,
  };
};
