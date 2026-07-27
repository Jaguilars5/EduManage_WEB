import type { SchoolYearEnrollmentT } from "@features/analytics/analytics.types";

const CHART_POINT_COLORS = [
  { fill: "fill-chart-1", bg: "bg-chart-1" },
  { fill: "fill-chart-2", bg: "bg-chart-2" },
  { fill: "fill-chart-3", bg: "bg-chart-3" },
  { fill: "fill-chart-4", bg: "bg-chart-4" },
  { fill: "fill-chart-5", bg: "bg-chart-5" },
  { fill: "fill-chart-6", bg: "bg-chart-6" },
];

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
  const minEnrollments = Math.min(
    ...schoolYears.map((sy) => sy.total_enrollments),
  );
  const valueRange = Math.max(1, maxEnrollments - minEnrollments);
  const chartWidth = 640;
  const chartHeight = 220;
  const padding = { top: 18, right: 28, bottom: 48, left: 44 };
  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;

  const points = schoolYears.map((sy, idx) => {
    const x =
      padding.left +
      (schoolYears.length === 1
        ? plotWidth / 2
        : (idx / (schoolYears.length - 1)) * plotWidth);
    const y =
      padding.top +
      plotHeight -
      ((sy.total_enrollments - minEnrollments) / valueRange) * plotHeight;

    return { ...sy, x, y };
  });

  const linePath =
    points.length === 1
      ? ""
      : points
          .map((point, idx) => `${idx === 0 ? "M" : "L"} ${point.x} ${point.y}`)
          .join(" ");
  const baselineY = padding.top + plotHeight;
  const areaPath =
    points.length === 1
      ? ""
      : `${linePath} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`;
  const gridValues = Array.from(
    new Set([
      maxEnrollments,
      Math.round((maxEnrollments + minEnrollments) / 2),
      minEnrollments,
    ]),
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

      <div className="rounded-md border border-border bg-surface-secondary/40 p-3">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Comparativa de matrículas por año lectivo"
          className="h-[220px] w-full overflow-visible"
        >
          {gridValues.map((value) => {
            const y =
              padding.top +
              plotHeight -
              ((value - minEnrollments) / valueRange) * plotHeight;

            return (
              <g key={value}>
                <line
                  x1={padding.left}
                  x2={padding.left + plotWidth}
                  y1={y}
                  y2={y}
                  className="stroke-border"
                  strokeDasharray="4 5"
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-text-secondary text-[11px]"
                >
                  {value}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} className="fill-primary/10" />}
          {linePath && (
            <path
              d={linePath}
              className="fill-none stroke-primary"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {points.map((point, idx) => {
            const isSelected =
              selectedSchoolYearId === point.school_year_id ||
              selectedSchoolYearId === "all";
            const pointColor =
              CHART_POINT_COLORS[idx % CHART_POINT_COLORS.length];

            return (
              <g
                key={point.school_year_id}
                className="cursor-pointer"
                onClick={() => onSelectSchoolYear(point.school_year_id)}
              >
                <line
                  x1={point.x}
                  x2={point.x}
                  y1={point.y}
                  y2={baselineY}
                  className={isSelected ? "stroke-primary/20" : "stroke-border"}
                  strokeDasharray="3 5"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isSelected ? 8 : 6}
                  className={`stroke-surface ${
                    isSelected ? pointColor.fill : "fill-text-muted"
                  }`}
                  strokeWidth="3"
                />
                <text
                  x={point.x}
                  y={point.y - 14}
                  textAnchor="middle"
                  className="fill-text text-[12px] font-bold"
                >
                  {point.total_enrollments}
                </text>
                <text
                  x={point.x}
                  y={baselineY + 24}
                  textAnchor="middle"
                  className="fill-text-secondary text-[12px]"
                >
                  {point.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
        {schoolYears.map((sy, idx) => (
          <div
            key={sy.school_year_id}
            className="flex items-center gap-2 text-xs"
          >
            <div
              className={`w-3 h-3 rounded-full ${
                CHART_POINT_COLORS[idx % CHART_POINT_COLORS.length].bg
              }`}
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
