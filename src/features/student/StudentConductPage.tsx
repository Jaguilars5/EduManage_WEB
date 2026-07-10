import { AlertTriangle, Info, Loader2 } from "lucide-react";

import { Badge } from "@shared/components/Badge";

import { severityBadge, severityDot } from "./student.utils";
import { useStudentConduct } from "./useStudentConduct";

interface StudentConductPageProps {
  studentId?: number | null;
  embedded?: boolean;
}

export default function StudentConductPage({
  studentId,
  embedded = false,
}: StudentConductPageProps = {}) {
  const { evaluations, incidents, loading, error } =
    useStudentConduct(studentId);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-text-secondary">Cargando...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!embedded && (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-text">Mi Conducta</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Consulta tu evaluación de conducta e incidentes
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-danger-bg p-4 text-sm text-danger">
          {error}
        </div>
      )}

      {!loading && evaluations.length === 0 && incidents.length === 0 && (
        <div className="rounded-xl border border-border bg-surface py-16 text-center text-sm text-text-secondary">
          No hay datos de conducta disponibles
        </div>
      )}

      {evaluations.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
            Evaluación de Conducta
          </h3>
          {evaluations.map((e) => (
            <div key={e.id} className="mt-4 space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-primary">
                  {e.final_scale ?? e.calculated_scale}
                </span>
                <span className="text-sm font-medium text-text-secondary">
                  {e.final_scale_name ?? e.calculated_scale_name}
                </span>
              </div>
              {e.general_observation && (
                <p className="text-sm text-text-secondary">
                  <span className="font-semibold">Observación:</span>{" "}
                  {e.general_observation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {incidents.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-text-secondary">
            <AlertTriangle className="size-4 text-danger" />
            Incidentes Registrados
          </h3>
          <div className="mt-4 space-y-3">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="flex items-start gap-3 rounded-lg border border-border p-3"
              >
                <span
                  className={`mt-1 size-2 shrink-0 rounded-full ${severityDot(inc.severity_name)}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">
                    {inc.incident_type_name}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {inc.incident_date}
                  </p>
                </div>
                <Badge className={severityBadge(inc.severity_name)}>
                  {inc.severity_name}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-lg bg-info-bg p-3 text-xs text-info">
        <Info className="mr-1 inline size-3" />
        Los incidentes y evaluaciones aquí mostrados corresponden a tu registro
        académico general.
      </div>
    </div>
  );
}
