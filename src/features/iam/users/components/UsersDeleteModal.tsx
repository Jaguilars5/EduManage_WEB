import { AlertTriangle, Loader2, X } from "lucide-react";

import { useSoftDeleteFlow } from "@shared/hooks/useSoftDeleteFlow";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type { UserDeleteParamsT } from "../users.types";
import type { UserT } from "../users.types";

interface Props {
  isOpen: boolean;
  entity: UserT | null;
  onClose: () => void;
  onSoftDelete: (params: UserDeleteParamsT) => Promise<SoftDeleteResponseT>;
}

export const UsersDeleteModal: React.FC<Props> = ({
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
          <h3 className="text-lg font-semibold text-text">Eliminar Usuario</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-muted hover:text-text-secondary"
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
                    ¿Está seguro de eliminar el usuario{" "}
                    <span className="font-semibold text-text">
                      {entity.names} {entity.last_names}
                    </span>
                    ?
                  </p>
                  <p className="text-xs text-text-secondary">{entity.email}</p>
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
              <Loader2 className="size-8 animate-spin text-danger" />
              <p className="text-sm text-text-secondary">
                Eliminando usuario...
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
              <p className="text-sm font-medium text-text">
                Usuario eliminado exitosamente
              </p>
              {deactivatedRecords !== null && deactivatedRecords > 0 && (
                <p className="mt-1 text-xs text-text-secondary">
                  {deactivatedRecords} registro(s) afectado(s) en cascada
                </p>
              )}
            </div>
          )}

          {phase === "error" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                <AlertTriangle className="size-6" />
              </span>
              <p className="text-sm text-danger">
                {errorMsg ?? "Error al eliminar el usuario"}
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
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={isBusy}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition-colors hover:bg-danger disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isBusy && <Loader2 className="size-4 animate-spin" />}
                Confirmar Eliminación
              </button>
            </>
          )}
          {(phase === "done" || phase === "error") && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
