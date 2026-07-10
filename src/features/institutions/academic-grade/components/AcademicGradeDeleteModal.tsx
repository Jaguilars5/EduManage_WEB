import { AlertTriangle, CheckCircle2, Loader2, X, XCircle } from "lucide-react";

import { useSoftDeleteFlow } from "@shared/hooks/useSoftDeleteFlow";

import type {
  AcademicGradeDeleteParamsT,
  AcademicGradeT,
} from "../academic-grade.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

interface AcademicGradeDeleteModalProps {
  isOpen: boolean;
  academicGrade: AcademicGradeT | null;
  onClose: () => void;
  onSoftDelete: (
    params: AcademicGradeDeleteParamsT,
  ) => Promise<SoftDeleteResponseT>;
}

export const AcademicGradeDeleteModal: React.FC<
  AcademicGradeDeleteModalProps
> = ({ isOpen, academicGrade, onClose, onSoftDelete }) => {
  const {
    phase,
    message,
    affectedRecords,
    deactivatedRecords,
    errorMsg,
    confirm,
  } = useSoftDeleteFlow({
    isOpen,
    id: academicGrade?.id ?? null,
    softDelete: onSoftDelete,
  });

  const handleClose = () => {
    onClose();
  };

  if (!isOpen || !academicGrade) return null;

  // Disable close during operations
  const isBusy = phase === "probing" || phase === "deactivating";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={!isBusy ? handleClose : undefined}
      />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="text-lg font-semibold text-text">
            {phase === "done"
              ? "Desactivado"
              : phase === "error"
                ? "Error"
                : "Desactivar Grado Académico"}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            disabled={isBusy}
            className="rounded-lg p-1.5 text-text-muted hover:bg-muted disabled:opacity-50 transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5">
          {/* Probing state */}
          {phase === "probing" && (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <Loader2 className="size-10 animate-spin text-primary" />
              <p className="text-sm text-text-secondary">
                Verificando registros relacionados...
              </p>
            </div>
          )}

          {/* Confirmation required state */}
          {phase === "confirm" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-warning-bg text-warning">
                <AlertTriangle className="size-6" />
              </span>
              <div className="space-y-2">
                <p className="text-sm text-text font-medium">
                  ¿Desactivar{" "}
                  <span className="font-semibold">{academicGrade.name}</span>?
                </p>
                {academicGrade.code && (
                  <p className="text-xs text-text-secondary">
                    {academicGrade.code}
                  </p>
                )}
                {message && (
                  <p className="text-sm text-text-secondary bg-surface-secondary p-3 rounded-lg">
                    {message}
                  </p>
                )}
                {affectedRecords !== null && affectedRecords > 0 && (
                  <p className="text-xs text-warning font-medium">
                    Registros afectados: {affectedRecords}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Deactivating state */}
          {phase === "deactivating" && (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <Loader2 className="size-10 animate-spin text-danger" />
              <p className="text-sm text-text-secondary">
                Desactivando registro y dependencias...
              </p>
            </div>
          )}

          {/* Done state */}
          {phase === "done" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success-bg text-success">
                <CheckCircle2 className="size-6" />
              </span>
              <div>
                <p className="text-sm text-text font-medium">
                  <span className="font-semibold">{academicGrade.name}</span>{" "}
                  desactivado
                </p>
                {deactivatedRecords !== null && deactivatedRecords > 0 && (
                  <p className="text-xs text-text-secondary mt-1">
                    Se desactivaron {deactivatedRecords} registros relacionados
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Error state */}
          {phase === "error" && (
            <div className="flex flex-col items-center gap-4 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                <XCircle className="size-6" />
              </span>
              <div>
                <p className="text-sm text-text font-medium">
                  No se pudo desactivar
                </p>
                {errorMsg && (
                  <p className="text-xs text-text-secondary mt-1">{errorMsg}</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          {/* Confirmation buttons */}
          {phase === "confirm" && (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirm}
                className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger transition-colors"
              >
                Confirmar
              </button>
            </>
          )}

          {/* Done or Error - just close button */}
          {(phase === "done" || phase === "error") && (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg hover:bg-primary-hover transition-colors"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
