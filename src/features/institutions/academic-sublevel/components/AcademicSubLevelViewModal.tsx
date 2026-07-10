import { BookOpen, FileText, Layers, X } from "lucide-react";
import { useEffect, useReducer } from "react";

import { DetailRow } from "@shared/components/DetailRow";

import { academicSubLevelService } from "../academic-sublevel.service";

import type { AcademicSubLevelT } from "../academic-sublevel.types";

interface AcademicSubLevelViewModalState {
  data: AcademicSubLevelT | null;
  loading: boolean;
  error: string | null;
}

type AcademicSubLevelViewModalAction =
  | { type: "loading" }
  | { type: "success"; data: AcademicSubLevelT }
  | { type: "error"; error: string };

const reducer = (
  state: AcademicSubLevelViewModalState,
  action: AcademicSubLevelViewModalAction,
): AcademicSubLevelViewModalState => {
  switch (action.type) {
    case "loading":
      return { data: null, loading: true, error: null };
    case "success":
      return { data: action.data, loading: false, error: null };
    case "error":
      return { data: null, loading: false, error: action.error };
    default:
      return state;
  }
};

interface AcademicSubLevelViewModalProps {
  isOpen: boolean;
  academicSubLevelId: number | null;
  onClose: () => void;
}

export const AcademicSubLevelViewModal: React.FC<
  AcademicSubLevelViewModalProps
> = ({ isOpen, academicSubLevelId, onClose }) => {
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (isOpen && academicSubLevelId !== null) {
      dispatch({ type: "loading" });
      academicSubLevelService
        .get({ id: academicSubLevelId })
        .then((data) => dispatch({ type: "success", data }))
        .catch((err: Error) => dispatch({ type: "error", error: err.message }));
    }
  }, [isOpen, academicSubLevelId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Detalle de Subnivel
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Información del subnivel académico
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted transition-colors"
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
          {state.data && (
            <div className="space-y-5">
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Nombre"
                value={state.data.name}
              />
              <DetailRow
                icon={<FileText className="size-4" />}
                label="Código"
                value={state.data.code}
              />
              <DetailRow
                icon={<FileText className="size-4" />}
                label="Descripción"
                value={state.data.description || "—"}
              />
              <DetailRow
                icon={<Layers className="size-4" />}
                label="Nivel"
                value={state.data.academic_level_name}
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
                    className={`mt-1 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium ${state.data.is_active ? "bg-success-bg text-success" : "bg-muted text-text-secondary"}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${state.data.is_active ? "bg-success" : "bg-text-muted"}`}
                    />
                    {state.data.is_active ? "Activo" : "Inactivo"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-end border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
