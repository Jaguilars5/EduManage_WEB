import { apiClient, getApiErrorMessage } from "@shared/services/api.client";

import {
    ACADEMIC_API, ATTENDANCE_API, BEHAVIOR_API, GRADING_API, STUDENT_API
} from "./student.constants";

import type { ResponseApi } from "@shared/types/api.response.types";
import type {
  AttendanceRecord,
  BehaviorEvaluationRaw,
  ConductIncidentRaw,
  EnrollmentInfo,
  PeriodGradeSummaryRaw,
  ScheduleEntryRaw,
  ScheduleEntryT,
  StudentNoteRaw,
} from "./student.types";
class StudentService {
  async getActiveEnrollment(studentId: number): Promise<EnrollmentInfo> {
    try {
      const { data } = await apiClient.get<ResponseApi<EnrollmentInfo>>(
        `${STUDENT_API.BASE}enrollments/by-student/?student_id=${studentId}`,
      );
      return data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getAttendances(enrollmentId: number): Promise<AttendanceRecord[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: AttendanceRecord[] }>
      >(`${ATTENDANCE_API.BASE}attendances/?enrollment=${enrollmentId}`);
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getBehaviorEvaluations(
    enrollmentId: number,
  ): Promise<BehaviorEvaluationRaw[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: BehaviorEvaluationRaw[] }>
      >(`${BEHAVIOR_API.BASE}behavior-evaluations/?enrollment=${enrollmentId}`);
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getPeriodGradeSummaries(
    enrollmentId: number,
    periodId: number,
  ): Promise<PeriodGradeSummaryRaw[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: PeriodGradeSummaryRaw[] }>
      >(
        `${GRADING_API.BASE}period-grade-summaries/?enrollment=${enrollmentId}&academic_period=${periodId}`,
      );
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getIncidents(enrollmentId: number): Promise<ConductIncidentRaw[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: ConductIncidentRaw[] }>
      >(`${BEHAVIOR_API.BASE}conduct-incidents/?enrollment=${enrollmentId}`);
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getStudentNotes(enrollmentId: number): Promise<StudentNoteRaw[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: StudentNoteRaw[] }>
      >(
        `${GRADING_API.BASE}student-notes/?enrollment=${enrollmentId}&page_size=100`,
      );
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
  async getSchedule(): Promise<ScheduleEntryT[]> {
    try {
      const { data } = await apiClient.get<ResponseApi<ScheduleEntryRaw[]>>(
        `${ACADEMIC_API.BASE}class-schedules/my-schedule/`,
      );
      const items = Array.isArray(data.data) ? data.data : [];
      return items
        .filter((entry) => entry.is_active)
        .map((entry) => ({
          id: entry.id,
          dayOfWeek: entry.day_of_week,
          dayName: entry.day_of_week_name,
          startTime: entry.start_time,
          endTime: entry.end_time,
          subjectOfferingName: entry.subject_offering_name,
        }));
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async getScheduleBySection(sectionId: number): Promise<ScheduleEntryT[]> {
    try {
      const { data } = await apiClient.get<ResponseApi<ScheduleEntryRaw[]>>(
        `${ACADEMIC_API.BASE}class-schedules/by-section/?section_id=${sectionId}`,
      );
      const items = Array.isArray(data.data) ? data.data : [];
      return items
        .filter((entry) => entry.is_active)
        .map((entry) => ({
          id: entry.id,
          dayOfWeek: entry.day_of_week,
          dayName: entry.day_of_week_name,
          startTime: entry.start_time,
          endTime: entry.end_time,
          subjectOfferingName: entry.subject_offering_name,
        }));
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }

  async getGrades(): Promise<PeriodGradeSummaryRaw[]> {
    try {
      const { data } = await apiClient.get<
        ResponseApi<{ results: PeriodGradeSummaryRaw[] }>
      >(`${GRADING_API.BASE}period-grade-summaries/`);
      return data.data.results ?? [];
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }
}
export const studentApiService = new StudentService();
