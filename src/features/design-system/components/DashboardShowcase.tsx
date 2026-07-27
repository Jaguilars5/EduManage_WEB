import { memo } from "react";

const RISK_BARS = [
  { label: "Alto", value: 35, color: "bg-risk-high" },
  { label: "Moderado", value: 25, color: "bg-risk-moderate" },
  { label: "Bajo", value: 40, color: "bg-risk-low" },
];

const TOTAL_RISK = RISK_BARS.reduce((a, b) => a + b.value, 0);

function RiskBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const pct = TOTAL_RISK > 0 ? (value / TOTAL_RISK) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-text-secondary">{label}</span>
        <span className="font-medium text-text">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function PctBar({ label, pct }: { label: string; pct: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-text-secondary truncate">{label}</span>
        <span className="font-medium text-text shrink-0 ml-2">
          {pct.toFixed(1)}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-chart-1"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-2 text-2xl font-bold text-text">{value}</p>
    </div>
  );
}

function BadgeSemantic({
  variant,
  children,
}: {
  variant: string;
  children: string;
}) {
  const styles: Record<string, string> = {
    "risk-high": "bg-risk-high text-primary-fg",
    "risk-moderate": "bg-risk-moderate text-primary-fg",
    "risk-low": "bg-risk-low text-primary-fg",
    "urgency-critical": "bg-urgency-critical text-primary-fg",
    "urgency-high": "bg-urgency-high text-primary-fg",
    "urgency-medium": "bg-urgency-medium text-primary-fg",
    "urgency-low": "bg-urgency-low text-text",
    "attendance-present": "bg-attendance-present-bg text-attendance-present",
    "attendance-absent": "bg-attendance-absent-bg text-attendance-absent",
    "attendance-late": "bg-attendance-late-bg text-attendance-late",
    "attendance-justified":
      "bg-attendance-justified-bg text-attendance-justified",
    "grade-high": "bg-grade-high-bg text-grade-high",
    "grade-medium": "bg-grade-medium-bg text-grade-medium",
    "grade-low": "bg-grade-low-bg text-grade-low",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${styles[variant] || ""}`}
    >
      {children}
    </span>
  );
}

function ChartSwatch({ className }: { className: string }) {
  return <div className={`w-6 h-6 rounded ${className}`} />;
}

export const DashboardShowcase = memo(function DashboardShowcase() {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-text mb-1">
        Componentes de Dashboard
      </h2>
      <p className="text-sm text-text-secondary mb-6">
        RiskBar, PctBar, StatCard y badges semanticos
      </p>

      <div className="space-y-8">
        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            StatCard
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Estudiantes" value="1,234" />
            <StatCard label="Asistencia Global" value="92.5%" />
            <StatCard label="Promedio General" value="7.8" />
            <StatCard label="Alertas sin Atender" value="12" />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            RiskBar (Distribucion de Riesgo)
          </h3>
          <div className="max-w-md space-y-3">
            {RISK_BARS.map((r) => (
              <RiskBar
                key={r.label}
                label={r.label}
                value={r.value}
                color={r.color}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            PctBar (Barras de Porcentaje)
          </h3>
          <div className="max-w-md space-y-3">
            <PctBar label="Matematicas" pct={78.5} />
            <PctBar label="Lengua" pct={65.2} />
            <PctBar label="Ciencias" pct={45.8} />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Badges de Riesgo
          </h3>
          <div className="flex flex-wrap gap-2">
            <BadgeSemantic variant="risk-high">Alto</BadgeSemantic>
            <BadgeSemantic variant="risk-moderate">Moderado</BadgeSemantic>
            <BadgeSemantic variant="risk-low">Bajo</BadgeSemantic>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Badges de Urgencia
          </h3>
          <div className="flex flex-wrap gap-2">
            <BadgeSemantic variant="urgency-critical">Critico</BadgeSemantic>
            <BadgeSemantic variant="urgency-high">Alto</BadgeSemantic>
            <BadgeSemantic variant="urgency-medium">Medio</BadgeSemantic>
            <BadgeSemantic variant="urgency-low">Bajo</BadgeSemantic>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Badges de Asistencia
          </h3>
          <div className="flex flex-wrap gap-2">
            <BadgeSemantic variant="attendance-present">Presente</BadgeSemantic>
            <BadgeSemantic variant="attendance-absent">Ausente</BadgeSemantic>
            <BadgeSemantic variant="attendance-late">Tardanza</BadgeSemantic>
            <BadgeSemantic variant="attendance-justified">
              Justificado
            </BadgeSemantic>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Badges de Calificacion
          </h3>
          <div className="flex flex-wrap gap-2">
            <BadgeSemantic variant="grade-high">Alto 7+</BadgeSemantic>
            <BadgeSemantic variant="grade-medium">Medio 5+</BadgeSemantic>
            <BadgeSemantic variant="grade-low">Bajo (&lt;5)</BadgeSemantic>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Paleta de Graficos
          </h3>
          <div className="flex flex-wrap gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <ChartSwatch className={`bg-chart-${i}`} />
                <span className="text-xs font-mono text-text-secondary">
                  chart-{i}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
