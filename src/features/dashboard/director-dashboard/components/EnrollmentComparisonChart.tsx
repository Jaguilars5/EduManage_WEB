import type { SchoolYearEnrollmentT } from "@features/analytics/analytics.types";
import { CHART_BG_COLORS } from "../../shared/dashboard.constants";

interface EnrollmentComparisonChartProps {
  schoolYears: SchoolYearEnrollmentT[];
  selectedSchoolYearId: number | "all";
  onSelectSchoolYear: (id: number | "all") => void;
}

export function EnrollmentComparisonChart({
  schoolYears,
  selectedSchoolYearId,
  onSelectSchoolYear,
}: EnrollmentComparisonChartProps) {
  if (schoolYears.length === 0) {
    return (
      <p className="mt-6 text-sm text-text-secondary">
        Sin datos de años lectivos registrados.
      </p>
    );
  }

  const maxEnrollments = Math.max(
    ...schoolYears.map((sy) => sy.total_enrollments),
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => onSelectSchoolYear("all")}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            selectedSchoolYearId === "all"
              ? "bg-primary text-primary-fg"
              : "bg-muted text-text hover:bg-muted/80"
          }`}
        >
          Todos los años
        </button>
        {schoolYears.map((sy) => (
          <button
            key={sy.school_year_id}
            onClick={() => onSelectSchoolYear(sy.school_year_id)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              selectedSchoolYearId === sy.school_year_id
                ? "bg-primary text-primary-fg"
                : "bg-muted text-text hover:bg-muted/80"
            }`}
          >
            {sy.name}
          </button>
        ))}
      </div>

      <div className="flex items-end gap-4" style={{ height: 200 }}>
        {schoolYears.map((sy, idx) => {
          const h =
            maxEnrollments > 0
              ? (sy.total_enrollments / maxEnrollments) * 100
              : 0;
          const isSelected =
            selectedSchoolYearId === sy.school_year_id ||
            selectedSchoolYearId === "all";
          const colorIdx = idx % CHART_BG_COLORS.length;

          return (
            <div
              key={sy.school_year_id}
              className="flex flex-1 flex-col items-center gap-1 cursor-pointer"
              onClick={() => onSelectSchoolYear(sy.school_year_id)}
            >
              <span className="text-xs font-bold text-text">
                {sy.total_enrollments}
              </span>
              <div
                className={`w-full rounded-t-md transition-all ${CHART_BG_COLORS[colorIdx]} ${
                  isSelected ? "opacity-100" : "opacity-40"
                }`}
                style={{ height: `${h}%` }}
              />
              <span className="text-xs text-text-secondary">{sy.name}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
        {schoolYears.map((sy, idx) => (
          <div
            key={sy.school_year_id}
            className="flex items-center gap-2 text-xs"
          >
            <div
              className={`w-3 h-3 rounded-full ${CHART_BG_COLORS[idx % CHART_BG_COLORS.length]}`}
            />
            <span className="text-text-secondary">{sy.name}:</span>
            <span className="font-medium">
              {sy.total_enrollments} matrículas
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
