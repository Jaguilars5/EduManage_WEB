import {
  BookOpen,
  Building2,
  Calendar,
  FileText,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import { useEffect, useReducer } from "react";

import { DetailRow } from "@shared/components/DetailRow";

import { studentService } from "../student.service";

import type { StudentT } from "../student.types";

interface StudentViewModalState {
  data: StudentT | null;
  loading: boolean;
  error: string | null;
}

type StudentViewModalAction =
  | { type: "loading" }
  | { type: "success"; data: StudentT }
  | { type: "error"; error: string };

function reducer(
  _s: StudentViewModalState,
  a: StudentViewModalAction,
): StudentViewModalState {
  switch (a.type) {
    case "loading":
      return { data: null, loading: true, error: null };
    case "success":
      return { data: a.data, loading: false, error: null };
    case "error":
      return { data: null, loading: false, error: a.error };
  }
}

interface StudentViewModalProps {
  isOpen: boolean;
  studentId: number | null;
  onClose: () => void;
}

export const StudentViewModal: React.FC<StudentViewModalProps> = ({
  isOpen,
  studentId,
  onClose,
}) => {
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (isOpen && studentId !== null) {
      dispatch({ type: "loading" });
      studentService
        .get(studentId)
        .then((data) => dispatch({ type: "success", data }))
        .catch((err: Error) => dispatch({ type: "error", error: err.message }));
    }
  }, [isOpen, studentId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-3xl animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Detalle de Estudiante
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Información completa del estudiante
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

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
          {state.loading && (
            <div className="grid grid-cols-2 gap-6">
              <div className="flex animate-pulse flex-col gap-4 py-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="size-9 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 rounded bg-muted" />
                      <div className="h-4 w-40 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex animate-pulse flex-col gap-4 py-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="size-9 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 rounded bg-muted" />
                      <div className="h-4 w-40 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {state.error && (
            <div className="flex items-center gap-2.5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
              <X className="size-4 shrink-0" />
              {state.error}
            </div>
          )}

          {state.data && (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Datos Personales
                </p>
                <DetailRow
                  icon={<FileText className="size-4" />}
                  label="Documento"
                  value={state.data.document_number ?? "—"}
                />
                <DetailRow
                  icon={<User className="size-4" />}
                  label="Nombres"
                  value={state.data.names ?? state.data.full_name}
                />
                <DetailRow
                  icon={<User className="size-4" />}
                  label="Apellidos"
                  value={state.data.last_names ?? "—"}
                />
                <DetailRow
                  icon={<Calendar className="size-4" />}
                  label="Fecha de Nacimiento"
                  value={
                    state.data.birth_date
                      ? state.data.birth_date
                      : "—"
                  }
                />
                <DetailRow
                  icon={<Mail className="size-4" />}
                  label="Correo Electrónico"
                  value={state.data.email || "—"}
                />
                <DetailRow
                  icon={<Phone className="size-4" />}
                  label="Teléfono"
                  value={state.data.phone || "—"}
                />
                <DetailRow
                  icon={<FileText className="size-4" />}
                  label="Tipo de Documento"
                  value={state.data.document_type_name ?? "—"}
                />
              </div>

              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Datos Demográficos
                </p>
                <DetailRow
                  icon={<Building2 className="size-4" />}
                  label="Ciudad"
                  value={state.data.city_name ?? "—"}
                />
                <DetailRow
                  icon={<MapPin className="size-4" />}
                  label="Parroquia"
                  value={state.data.parish_name ?? "—"}
                />

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Datos del Estudiante
                </p>
                <DetailRow
                  icon={<BookOpen className="size-4" />}
                  label="Nombre Completo"
                  value={state.data.full_name}
                />
                <DetailRow
                  icon={<Calendar className="size-4" />}
                  label="Edad"
                  value={state.data.age != null ? String(state.data.age) : "—"}
                />
                <DetailRow
                  icon={<BookOpen className="size-4" />}
                  label="Código"
                  value={state.data.student_code}
                />
                <DetailRow
                  icon={<BookOpen className="size-4" />}
                  label="Nec. Especiales"
                  value={state.data.has_special_needs ? "Sí" : "No"}
                />
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-text-secondary">
                    <span className="size-2 rounded-full bg-current" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Estado
                    </p>
                    <span
                      className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${state.data.is_active ? "bg-emerald-50 text-emerald-700" : "bg-muted text-text-secondary"}`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${state.data.is_active ? "bg-success" : "bg-text-muted"}`}
                      />
                      {state.data.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Representante Principal
                </p>
                {state.data.primary_representative ? (
                  <>
                    <DetailRow
                      icon={<User className="size-4" />}
                      label="Nombre"
                      value={state.data.primary_representative.user_names}
                    />
                    <DetailRow
                      icon={<User className="size-4" />}
                      label="Parentesco"
                      value={state.data.primary_representative.kinship_name}
                    />
                  </>
                ) : (
                  <p className="text-sm text-text-muted">
                    Sin representante asignado
                  </p>
                )}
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
