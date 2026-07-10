import { BookOpen, FileText, Percent, X } from "lucide-react";
import { useEffect, useReducer } from "react";

import { DetailRow } from "@shared/components/DetailRow";

import { evaluationBlockService } from "../evaluation-blocks.service";

import type { EvaluationBlockT } from "../evaluation-blocks.types";

interface State {
  data: EvaluationBlockT | null;
  loading: boolean;
  error: string | null;
}
type Action =
  | { type: "loading" }
  | { type: "success"; data: EvaluationBlockT }
  | { type: "error"; error: string };

function reducer(_state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { data: null, loading: true, error: null };
    case "success":
      return { data: action.data, loading: false, error: null };
    case "error":
      return { data: null, loading: false, error: action.error };
    default:
      return _state;
  }
}

interface EvaluationBlockViewModalProps {
  isOpen: boolean;
  evaluationBlockId: number | null;
  onClose: () => void;
}

export const EvaluationBlockViewModal: React.FC<
  EvaluationBlockViewModalProps
> = ({ isOpen, evaluationBlockId, onClose }) => {
  const [state, dispatch] = useReducer(reducer, {
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (isOpen && evaluationBlockId !== null) {
      dispatch({ type: "loading" });
      evaluationBlockService
        .get({ id: evaluationBlockId })
        .then((data) => dispatch({ type: "success", data }))
        .catch((err: Error) => dispatch({ type: "error", error: err.message }));
    }
  }, [isOpen, evaluationBlockId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-text">
              Detalle de Bloque
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Información del bloque de evaluación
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
          {state.data && (
            <div className="space-y-5">
              <DetailRow
                icon={<FileText className="size-4" />}
                label="Código"
                value={state.data.code}
              />
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Nombre"
                value={state.data.name}
              />
              <DetailRow
                icon={<Percent className="size-4" />}
                label="Porcentaje"
                value={`${state.data.weight_percentage}%`}
              />
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Período"
                value={state.data.academic_period_name}
              />
              <DetailRow
                icon={<BookOpen className="size-4" />}
                label="Oferta"
                value={state.data.subject_offering_name}
              />
              {state.data.block_type && (
                <DetailRow
                  icon={<FileText className="size-4" />}
                  label="Tipo"
                  value={state.data.block_type}
                />
              )}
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
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
