import { useState } from "react";

import { requiresConfirmation } from "@shared/types/soft-delete.types";

import type { TeacherT } from "../teachers.types";
import type { SoftDeleteResponseT } from "@shared/types/soft-delete.types";

interface Props {
  isOpen: boolean;
  entity: TeacherT | null;
  onClose: () => void;
  onSoftDelete: (params: {
    id: number;
    confirm?: boolean;
  }) => Promise<SoftDeleteResponseT>;
}

export const TeachersDeleteModal = ({
  isOpen,
  entity,
  onClose,
  onSoftDelete,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [confirmInfo, setConfirmInfo] = useState<SoftDeleteResponseT | null>(
    null,
  );

  if (!isOpen || !entity) return null;

  const handleFirstDelete = async () => {
    setLoading(true);
    try {
      const result = await onSoftDelete({ id: entity.id });
      if (!requiresConfirmation(result)) {
        onClose();
      } else {
        setConfirmInfo(result);
        setNeedsConfirm(true);
      }
    } catch {
      // error handled by controller
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    setLoading(true);
    try {
      await onSoftDelete({ id: entity.id, confirm: true });
      onClose();
    } catch {
      // error handled by controller
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up rounded-xl bg-surface p-6 shadow-xl">
        {!needsConfirm && (
          <>
            <h3 className="text-lg font-semibold text-text">
              Desactivar Docente
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              ¿Está seguro de desactivar al docente{" "}
              <strong>
                {entity.names} {entity.last_names}
              </strong>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleFirstDelete}
                disabled={loading}
                className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger disabled:opacity-60"
              >
                {loading ? "Desactivando..." : "Desactivar"}
              </button>
            </div>
          </>
        )}

        {needsConfirm && confirmInfo && (
          <>
            <h3 className="text-lg font-semibold text-text">
              Desactivación en Cascada
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Este docente tiene registros asociados. Se desactivarán también
              los registros relacionados.
            </p>
            {"affected_records" in confirmInfo && (
              <p className="mt-1 text-sm text-text-muted">
                {confirmInfo.affected_records} registro(s) serán afectados.
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={loading}
                className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-primary-fg hover:bg-danger disabled:opacity-60"
              >
                {loading ? "Desactivando..." : "Confirmar Desactivación"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
