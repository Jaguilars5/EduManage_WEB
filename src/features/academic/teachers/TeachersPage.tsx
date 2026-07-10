import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { selectUserPermissions } from "@features/auth/auth.slice";
import { useAppSelector } from "@shared/redux/hooks";
import { hasPermission } from "@shared/utils/permissions";

import { TeachersDeleteModal } from "./components/TeachersDeleteModal";
import { TeachersFormModal } from "./components/TeachersFormModal";
import { TeachersTable } from "./components/TeachersTable";
import { TeachersViewModal } from "./components/TeachersViewModal";
import { useTeachersController } from "./hooks/useTeachersController";
import { useTeachersForm } from "./hooks/useTeachersForm";
import { TEACHERS_PERMISSIONS } from "./teachers.constants";

import type { TeacherT } from "./teachers.types";

export default function TeachersPage() {
  const {
    teachers,
    isLoading,
    loadTeachers,
    createTeacher,
    updateTeacher,
    deleteTeacher,
  } = useTeachersController();

  const {
    isOpen,
    isEdit,
    editingItem,
    submitErrors,
    openModal,
    closeModal,
    handleCreate,
    handleUpdate,
  } = useTeachersForm({ create: createTeacher, update: updateTeacher });

  const [viewingId, setViewingId] = useState<number | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<TeacherT | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const userPermissions = useAppSelector(selectUserPermissions);
  const canCreate = hasPermission(userPermissions, TEACHERS_PERMISSIONS.CREATE);
  const canEdit = hasPermission(userPermissions, TEACHERS_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(userPermissions, TEACHERS_PERMISSIONS.DELETE);

  const openViewModal = useCallback((entity: TeacherT) => {
    setViewingId(entity.id);
    setIsViewOpen(true);
  }, []);

  const closeViewModal = useCallback(() => {
    setIsViewOpen(false);
    setViewingId(null);
  }, []);

  const openDeleteModal = useCallback((entity: TeacherT) => {
    setDeletingItem(entity);
    setIsDeleteOpen(true);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setIsDeleteOpen(false);
    setDeletingItem(null);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Docentes</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Gestiona los docentes del sistema
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="size-4" />
            Nuevo Docente
          </button>
        )}
      </div>

      <TeachersTable
        data={teachers}
        isLoading={isLoading}
        loadData={loadTeachers}
        onEdit={openModal}
        onView={openViewModal}
        onDelete={openDeleteModal}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      <TeachersFormModal
        key={editingItem?.id ?? "create"}
        isOpen={isOpen}
        onClose={closeModal}
        isEdit={isEdit}
        editingItem={editingItem}
        submitErrors={submitErrors}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <TeachersViewModal
        isOpen={isViewOpen}
        entityId={viewingId}
        onClose={closeViewModal}
      />

      <TeachersDeleteModal
        isOpen={isDeleteOpen}
        entity={deletingItem}
        onClose={closeDeleteModal}
        onSoftDelete={deleteTeacher}
      />
    </div>
  );
}
