import type { StatCardProps } from "../dashboard.types";

export function StatCard({
  label,
  value,
  icon: Icon,
  valueColor,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-secondary">{label}</p>
          <p className={`mt-2 text-2xl font-bold ${valueColor ?? "text-text"}`}>
            {value}
          </p>
        </div>
        <div className="rounded-lg bg-muted p-2">
          <Icon className="size-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
