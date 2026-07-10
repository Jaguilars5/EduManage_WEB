import type { CumulativeEnrollmentPointT } from "@features/analytics/analytics.types";

interface CumulativeEnrollmentChartProps {
  data: CumulativeEnrollmentPointT[];
  schoolYearName: string;
}

export function CumulativeEnrollmentChart({
  data,
  schoolYearName,
}: CumulativeEnrollmentChartProps) {
  if (data.length === 0) {
    return (
      <p className="mt-4 text-sm text-text-secondary">
        Sin datos de evolución para este año lectivo.
      </p>
    );
  }

  const maxCount = Math.max(...data.map((d) => d.cumulative_count));

  const monthlyData = data.reduce(
    (acc, point) => {
      const existing = acc.find((m) => m.month === point.month);
      if (existing) {
        existing.maxCount = Math.max(existing.maxCount, point.cumulative_count);
      } else {
        acc.push({ month: point.month, maxCount: point.cumulative_count });
      }
      return acc;
    },
    [] as { month: string; maxCount: number }[],
  );

  const monthNames = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];

  return (
    <div>
      <p className="text-sm text-text-secondary mb-4">
        Evolución acumulada de matrículas en{" "}
        <span className="font-medium">{schoolYearName}</span>
      </p>
      <div className="flex items-end gap-1" style={{ height: 180 }}>
        {monthlyData.map((d) => {
          const h = maxCount > 0 ? (d.maxCount / maxCount) * 100 : 0;
          const [, month] = d.month.split("-");
          const monthName = monthNames[parseInt(month) - 1];

          return (
            <div
              key={d.month}
              className="flex flex-1 flex-col items-center gap-1"
              title={`${d.maxCount} matrículas acumuladas`}
            >
              <span className="text-xs text-text-secondary">{d.maxCount}</span>
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-chart-1 to-chart-1/60 transition-all"
                style={{ height: `${h}%` }}
              />
              <span className="text-xs text-text-secondary">{monthName}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
