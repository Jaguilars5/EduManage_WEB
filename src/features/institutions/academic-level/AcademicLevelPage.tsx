import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { selectUserPermissions } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { ACADEMIC_LEVEL_PERMISSIONS } from "./academic-level.constants";
import { AcademicLevelDeleteModal } from "./components/AcademicLevelDeleteModal";
import { AcademicLevelFormModal } from "./components/AcademicLevelFormModal";
import { AcademicLevelTable } from "./components/AcademicLevelTable";
import { AcademicLevelViewModal } from "./components/AcademicLevelViewModal";
import { useAcademicLevelController } from "./hooks/useAcademicLevelController";
import { useAcademicLevelForm } from "./hooks/useAcademicLevelForm";

import type { AcademicLevelT } from "./academic-level.types";

export default function AcademicLevelsPage() {
  const {
    academicLevels,
    isLoading,
    loadAcademicLevels,
    createAcademicLevel,
    updateAcademicLevel,
    deleteAcademicLevel,
  } = useAcademicLevelController();
  const {
    isOpen,
    isEdit,
    editingAcademicLevel,
    submitErrors,
    openModal,
    closeModal,
    handleSubmit,
  } = useAcademicLevelForm({
    create: createAcademicLevel,
    update: updateAcademicLevel,
  });
  const permissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(
    permissions,
    ACADEMIC_LEVEL_PERMISSIONS.CREATE,
  );
  const canEdit = hasPermission(permissions, ACADEMIC_LEVEL_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(
    permissions,
    ACADEMIC_LEVEL_PERMISSIONS.DELETE,
  );
  const [viewing, setViewing] = useState<AcademicLevelT | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleting, setDeleting] = useState<AcademicLevelT | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const openViewModal = useCallback((l: AcademicLevelT) => {
    setViewing(l);
    setIsViewOpen(true);
  }, []);
  const closeViewModal = useCallback(() => {
    setViewing(null);
    setIsViewOpen(false);
  }, []);
  const openDeleteModal = useCallback((l: AcademicLevelT) => {
    setDeleting(l);
    setIsDeleteOpen(true);
  }, []);
  const closeDeleteModal = useCallback(() => {
    setDeleting(null);
    setIsDeleteOpen(false);
  }, []);
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">
            Niveles Académicos
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los niveles académicos
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:bg-primary-hover transition-colors"
          >
            <Plus className="size-4" />
            Nuevo Nivel
          </button>
        )}
      </div>
      <AcademicLevelTable
        academicLevels={academicLevels}
        isLoading={isLoading}
        loadAcademicLevels={loadAcademicLevels}
        onEdit={openModal}
        onView={openViewModal}
        onDelete={openDeleteModal}
        canEdit={canEdit}
        canDelete={canDelete}
      />
      <AcademicLevelFormModal
        key={editingAcademicLevel?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingAcademicLevel={editingAcademicLevel}
        onSubmit={handleSubmit}
        submitErrors={submitErrors}
      />
      <AcademicLevelViewModal
        isOpen={isViewOpen}
        academicLevelId={viewing?.id ?? null}
        onClose={closeViewModal}
      />
      <AcademicLevelDeleteModal
        isOpen={isDeleteOpen}
        academicLevel={deleting}
        onClose={closeDeleteModal}
        onSoftDelete={deleteAcademicLevel}
      />
    </div>
  );
}
