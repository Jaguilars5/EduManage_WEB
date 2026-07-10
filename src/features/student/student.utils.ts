import type { PeriodGradeSummaryRaw } from "./student.types";

export const averageBadge = (avg: number): string =>
  avg >= 7
    ? "bg-grade-high-bg text-grade-high"
    : avg >= 5
      ? "bg-grade-medium-bg text-grade-medium"
      : "bg-grade-low-bg text-grade-low";

export const scoreBadge = (score: number | null): string =>
  score !== null
    ? score >= 70
      ? "bg-grade-high-bg text-grade-high"
      : score >= 50
        ? "bg-grade-medium-bg text-grade-medium"
        : "bg-grade-low-bg text-grade-low"
    : "bg-muted text-text-secondary";

export const statusBadge = (status: string): string => {
  const m: Record<string, string> = {
    Presente: "bg-attendance-present-bg text-attendance-present",
    Ausente: "bg-attendance-absent-bg text-attendance-absent",
    Tardanza: "bg-attendance-late-bg text-attendance-late",
    "Falta Justificada": "bg-attendance-justified-bg text-attendance-justified",
  };
  return m[status] ?? "bg-muted text-text-secondary";
};

export const severityBadge = (severity: string): string =>
  severity?.toLowerCase().includes("alto")
    ? "bg-risk-high-bg text-risk-high"
    : severity?.toLowerCase().includes("medio")
      ? "bg-risk-moderate-bg text-risk-moderate"
      : "bg-muted text-text-secondary";

export const severityDot = (severity: string): string =>
  severity?.toLowerCase().includes("alto")
    ? "bg-risk-high"
    : severity?.toLowerCase().includes("medio")
      ? "bg-risk-moderate"
      : "bg-text-muted";

export function mapGradeActivities(summaries: PeriodGradeSummaryRaw[]): {
  subjects: {
    name: string;
    average: number | null;
    qualitativeScale: string | null;
    isFailing: boolean;
  }[];
  overallAverage: number | null;
  recoveryCount: number;
} {
  const subjects = summaries.map((s) => ({
    name: s.subject_offering_name,
    average:
      s.final_avg_truncated != null ? Number(s.final_avg_truncated) : null,
    qualitativeScale: s.qualitative_scale_name,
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
  return {
    subjects,
    overallAverage,
    recoveryCount: subjects.filter((s) => s.isFailing).length,
  };
}
