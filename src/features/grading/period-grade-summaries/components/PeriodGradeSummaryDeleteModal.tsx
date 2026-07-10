import { AlertTriangle, Loader2, X } from "lucide-react";

import { useSoftDeleteFlow } from "@shared/hooks/useSoftDeleteFlow";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type { PeriodGradeSummaryDeleteParamsT } from "../period-grade-summaries.types";
import type { PeriodGradeSummaryT } from "../period-grade-summaries.types";

interface Props {
  isOpen: boolean;
  entity: PeriodGradeSummaryT | null;
  onClose: () => void;
  onSoftDelete: (
    params: PeriodGradeSummaryDeleteParamsT,
  ) => Promise<SoftDeleteResponseT>;
}

export const PeriodGradeSummaryDeleteModal: React.FC<Props> = ({
  isOpen,
  entity,
  onClose,
  onSoftDelete,
}) => {
  const {
    phase,
    message,
    affectedRecords,
    deactivatedRecords,
    errorMsg,
    confirm,
  } = useSoftDeleteFlow({
    isOpen,
    id: entity?.id ?? null,
    softDelete: onSoftDelete,
  });

  if (!isOpen || !entity) return null;

  const isBusy = phase === "probing" || phase === "deactivating";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-sm animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="text-lg font-semibold text-text">
            Desactivar Resumen
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5">
          {phase === "probing" && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="size-8 animate-spin text-text-muted" />
              <p className="text-sm text-text-secondary">
                Verificando registros relacionados...
              </p>
            </div>
          )}

          {phase === "confirm" && (
            <>
              <div className="flex flex-col items-center gap-4 py-2 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                  <AlertTriangle className="size-6" />
                </span>
                <div>
                  <p className="text-sm text-text-secondary">
                    ¿Desactivar resumen de{" "}
                    <span className="font-semibold text-text">
                      {entity.enrollment_name}
                    </span>
                    ?
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {entity.subject_offering_name}
                  </p>
                </div>
              </div>
              {message && (
                <div className="mt-3 rounded-lg bg-warning-bg p-3 text-sm text-warning">
                  <p className="font-medium">{message}</p>
                  {affectedRecords !== null && (
                    <p className="mt-1 text-xs">
                      Registros afectados: <strong>{affectedRecords}</strong>
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {phase === "deactivating" && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Loader2 className="size-8 animate-spin text-danger/50" />
              <p className="text-sm text-text-secondary">
                Desactivando resumen...
              </p>
            </div>
          )}

          {phase === "done" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success-bg text-success">
                <svg
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium text-text">
                  Resumen desactivado exitosamente
                </p>
                {deactivatedRecords !== null && deactivatedRecords > 0 && (
                  <p className="mt-1 text-xs text-text-secondary">
                    {deactivatedRecords} registro(s) desactivado(s) en cascada
                  </p>
                )}
              </div>
            </div>
          )}

          {phase === "error" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                <AlertTriangle className="size-6" />
              </span>
              <p className="text-sm text-danger">
                {errorMsg ?? "Error al desactivar el resumen"}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          {phase === "confirm" && (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={isBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger"
              >
                {isBusy && <Loader2 className="size-4 animate-spin" />}
                Confirmar Desactivación
              </button>
            </>
          )}
          {(phase === "done" || phase === "error") && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-muted"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
