import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";

import { useSoftDeleteFlow } from "@shared/hooks/useSoftDeleteFlow";

import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";
import type { SoftDeleteParamsT } from "@shared/types/soft-delete.types";

import type { TeacherSubjectSectionT } from "../teacher-subject-section.types";

interface TeacherSubjectSectionDeleteModalProps {
  isOpen: boolean;
  entity: TeacherSubjectSectionT | null;
  onClose: () => void;
  onSoftDelete: (params: SoftDeleteParamsT) => Promise<SoftDeleteResponseT>;
}

export const TeacherSubjectSectionDeleteModal: React.FC<
  TeacherSubjectSectionDeleteModalProps
> = ({ isOpen, entity, onClose, onSoftDelete }) => {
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
            Desactivar Asignacion
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-muted hover:text-text"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5">
          {phase === "probing" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm text-text-secondary">
                Verificando registros relacionados...
              </p>
            </div>
          )}

          {phase === "confirm" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-warning-bg text-warning">
                <AlertTriangle className="size-6" />
              </span>
              <div>
                <p className="text-sm font-medium text-text">
                  {message ?? "¿Está seguro de desactivar esta asignacion?"}
                </p>
                <p className="mt-2 text-sm text-text-secondary">
                  {entity.user_name} — {entity.subject_offering_name}
                </p>
                {affectedRecords !== null && affectedRecords > 0 && (
                  <p className="mt-3 text-sm text-warning bg-warning-bg rounded-lg px-3 py-2">
                    Se desactivarán {affectedRecords} registro
                    {affectedRecords === 1 ? "" : "s"} relacionado
                    {affectedRecords === 1 ? "" : "s"}.
                  </p>
                )}
              </div>
            </div>
          )}

          {phase === "deactivating" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <Loader2 className="size-8 animate-spin text-danger" />
              <p className="text-sm text-text-secondary">
                Desactivando asignacion...
              </p>
            </div>
          )}

          {phase === "done" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success-bg text-success">
                <CheckCircle2 className="size-6" />
              </span>
              <div>
                <p className="text-sm font-medium text-text">
                  Asignacion desactivada exitosamente
                </p>
                {deactivatedRecords !== null && deactivatedRecords > 0 && (
                  <p className="mt-1 text-sm text-text-secondary">
                    {deactivatedRecords} registro
                    {deactivatedRecords === 1 ? "" : "s"} desactivado
                    {deactivatedRecords === 1 ? "" : "s"}.
                  </p>
                )}
              </div>
            </div>
          )}

          {phase === "error" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                <X className="size-6" />
              </span>
              <div>
                <p className="text-sm font-medium text-danger">
                  {errorMsg ?? "Error al desactivar la asignacion"}
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  {entity.user_name} — {entity.subject_offering_name}
                </p>
              </div>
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
                {isBusy ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Desactivando...
                  </>
                ) : (
                  "Confirmar"
                )}
              </button>
            </>
          )}
          {(phase === "done" || phase === "error") && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg shadow-sm transition-colors hover:bg-primary-hover"
            >
              Cerrar
            </button>
          )}
          {phase === "probing" && (
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
