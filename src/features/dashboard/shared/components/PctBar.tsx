import type { PctBarProps } from "../dashboard.types";

export function PctBar({ label, pct, suffix }: PctBarProps) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-text-secondary truncate">{label}</span>
        <span className="font-medium shrink-0 ml-2">
          {pct.toFixed(1)}%{suffix ? ` ${suffix}` : ""}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-chart-1 transition-all"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}
