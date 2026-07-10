import { BookOpen, Calendar, FileText, Mail, Phone, Repeat, X } from "lucide-react";
import { useEffect, useReducer } from "react";

import { Badge } from "@shared/components/Badge";
import { DetailRow } from "@shared/components/DetailRow";

import { enrollmentService } from "../enrollments.service";
import { formatDate, getStatusConfig } from "../enrollments.utils";

import type { EnrollmentT } from "../enrollments.types";

interface EnrollmentViewModalState {
  data: EnrollmentT | null;
  loading: boolean;
  error: string | null;
}

type EnrollmentViewModalAction =
  | { type: "loading" }
  | { type: "success"; data: EnrollmentT }
  | { type: "error"; error: string };

function reducer(
  _s: EnrollmentViewModalState,
  a: EnrollmentViewModalAction,
): EnrollmentViewModalState {
  switch (a.type) {
    case "loading":
      return { data: null, loading: true, error: null };
    case "success":
      return { data: a.data, loading: false, error: null };
    case "error":
      return { data: null, loading: false, error: a.error };
  }
}

interface EnrollmentViewModalProps {
  isOpen: boolean;
  enrollmentId: number | null;
  onClose: () => void;
}

export const EnrollmentViewModal: React.FC<EnrollmentViewModalProps> = ({
  isOpen,
  enrollmentId,
  onClose,
}) => {
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (isOpen && enrollmentId !== null) {
      dispatch({ type: "loading" });
      enrollmentService
        .get(enrollmentId)
        .then((data) => dispatch({ type: "success", data }))
        .catch((err: Error) => dispatch({ type: "error", error: err.message }));
    }
  }, [isOpen, enrollmentId]);

  if (!isOpen) return null;

  const s = state.data;
  const sc = s ? getStatusConfig(s.enrollment_status) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Detalle de Matrícula
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Información completa de la matrícula
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {state.loading && (
            <div className="flex animate-pulse flex-col gap-4 py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="size-9 rounded-lg bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-20 rounded bg-muted" />
                    <div className="h-4 w-48 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.error && (
            <div className="flex items-center gap-2.5 rounded-lg bg-danger-bg p-4 text-sm text-danger">
              <X className="size-4 shrink-0" />
              {state.error}
            </div>
          )}

          {s && (
            <div className="space-y-5">
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Estudiante"
                value={s.student_name}
              />
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Curso"
                value={s.section_name}
              />
              <DetailRow
                icon={<Calendar className="size-4" />}
                label="Fecha Matrícula"
                value={formatDate(s.enrollment_date)}
              />
              {s.withdrawal_date && (
                <DetailRow
                  icon={<Calendar className="size-4" />}
                  label="Fecha Retiro"
                  value={formatDate(s.withdrawal_date)}
                />
              )}
              <DetailRow
                icon={<Phone className="size-4" />}
                label="Teléfono"
                value={s.cellphone || "—"}
              />
              <DetailRow
                icon={<Mail className="size-4" />}
                label="Correo"
                value={s.email || "—"}
              />
              <DetailRow
                icon={<Repeat className="size-4" />}
                label="Repite"
                value={s.is_repeat ? "Sí" : "No"}
              />
              <DetailRow
                icon={<FileText className="size-4" />}
                label="Condición"
                value={s.student_condition || "—"}
              />
              <DetailRow
                icon={<FileText className="size-4" />}
                label="Observaciones"
                value={s.observations || "—"}
              />
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-text-secondary">
                  <span className="size-2 rounded-full bg-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Estado
                  </p>
                  {sc ? (
                    <Badge
                      variant={sc.badge as "default" | "secondary" | "outline"}
                      className="mt-1"
                    >
                      <span
                        className={`mr-1.5 inline-block size-2 rounded-full ${sc.dot}`}
                      />
                      {sc.label}
                    </Badge>
                  ) : (
                    <p className="mt-1 text-sm font-medium text-text">
                      {s.enrollment_status}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-text-secondary">
                  <span className="size-2 rounded-full bg-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Asistencia
                  </p>
                  <p className="mt-1 text-sm font-medium text-text">
                    {s.attendance_rate !== null ? `${s.attendance_rate}%` : "—"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
